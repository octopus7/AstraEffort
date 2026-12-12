//! Tideglass' pixel materials. The same painted pixels feed the world atlas
//! and the inventory miniatures. All layers are deterministic and share UVs.
use crate::block::Block;

mod build;
mod foliage;
mod ground;
mod icon;
mod paint;

pub use icon::icon;

pub const TILE: u32 = 32;

/// RGBA8 in sRGB. Row zero is the upper edge of a vertical face.
pub fn tile(block: Block, face: usize) -> Vec<u8> {
    use Block::*;
    let pixels = match block {
        Air => paint::Canvas::blank(),
        Grass | Dirt | Stone | Sand | Sandstone | Slate | Gravel | Snow | Moss | Clay | Basalt => {
            ground::tile(block, face)
        }
        Log | Planks | DarkWood | Brick | Limestone | Coral | Roof | Copper | Brass | Lantern
        | Crystal => build::tile(block, face),
        Leaves | Pine | Blossom | Fern | Tuft | Flower | Poppy | Reed | Kelp => {
            foliage::tile(block)
        }
        Water | Flow1 | Flow2 | Flow3 | Flow4 | Flow5 | Flow6 | Flow7 | Falling => ground::water(),
    };
    pixels.rgba()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn material_coverage() {
        for &block in Block::ALL {
            for face in 0..6 {
                let rgba = tile(block, face);
                let area = (TILE * TILE) as usize;
                assert_eq!(rgba.len(), area * 4);
                let pixels = rgba.as_chunks::<4>().0;
                assert!(pixels.iter().all(|p| matches!(p[3], 0 | 255)));
                let count = pixels.iter().filter(|p| p[3] != 0).count();
                if block == Block::Air {
                    assert_eq!(count, 0);
                } else if block.is_plant() {
                    assert!(
                        (area / 12..area * 2 / 3).contains(&count),
                        "{block:?}: {count}"
                    );
                } else if block.is_leaf() {
                    assert!((area * 3 / 4..area).contains(&count), "{block:?}: {count}");
                } else {
                    assert_eq!(count, area, "{block:?}");
                }
            }
        }
    }
}
