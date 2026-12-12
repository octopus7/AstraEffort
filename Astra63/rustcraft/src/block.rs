//! Stable, byte-sized material IDs. Append new entries so saved worlds stay readable.
macro_rules! blocks {
    ($($id:ident),* $(,)?) => {
        #[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
        #[repr(u8)]
        pub enum Block { $($id),* }
        impl Block {
            pub const ALL: &'static [Self] = &[$(Self::$id),*];
            pub fn from_u8(id: u8) -> Option<Self> { Self::ALL.get(id as usize).copied() }
        }
    };
}

blocks! {
    Air, Grass, Dirt, Stone, Sand, Sandstone, Slate, Gravel, Snow,
    Log, Planks, DarkWood, Leaves, Pine, Blossom, Moss, Clay, Brick,
    Limestone, Coral, Roof, Copper, Brass, Lantern, Crystal, Basalt,
    Fern, Tuft, Flower, Poppy, Reed, Kelp,
    Water, Flow1, Flow2, Flow3, Flow4, Flow5, Flow6, Flow7, Falling,
}

impl Block {
    pub const PALETTE: &'static [Self] = &[
        Self::Grass,
        Self::Dirt,
        Self::Stone,
        Self::Sand,
        Self::Sandstone,
        Self::Slate,
        Self::Gravel,
        Self::Snow,
        Self::Basalt,
        Self::Moss,
        Self::Log,
        Self::Planks,
        Self::DarkWood,
        Self::Leaves,
        Self::Pine,
        Self::Blossom,
        Self::Clay,
        Self::Brick,
        Self::Limestone,
        Self::Coral,
        Self::Roof,
        Self::Copper,
        Self::Brass,
        Self::Lantern,
        Self::Crystal,
        Self::Fern,
        Self::Tuft,
        Self::Flower,
        Self::Poppy,
        Self::Reed,
        Self::Kelp,
        Self::Water,
    ];

    #[inline]
    pub const fn is_water(self) -> bool {
        matches!(
            self,
            Self::Water
                | Self::Flow1
                | Self::Flow2
                | Self::Flow3
                | Self::Flow4
                | Self::Flow5
                | Self::Flow6
                | Self::Flow7
                | Self::Falling
        )
    }
    #[inline]
    pub const fn is_plant(self) -> bool {
        matches!(
            self,
            Self::Fern | Self::Tuft | Self::Flower | Self::Poppy | Self::Reed | Self::Kelp
        )
    }
    #[inline]
    pub const fn is_solid(self) -> bool {
        !matches!(self, Self::Air) && !self.is_water() && !self.is_plant()
    }
    #[inline]
    pub const fn is_leaf(self) -> bool {
        matches!(self, Self::Leaves | Self::Pine | Self::Blossom)
    }
    #[inline]
    pub const fn is_light(self) -> bool {
        matches!(self, Self::Lantern | Self::Crystal)
    }
    #[inline]
    pub fn water_height(self) -> f32 {
        match self {
            Self::Water => 0.90,
            Self::Falling => 1.0,
            flow if flow.is_water() => 0.90 - (flow as u8 - Self::Water as u8) as f32 * 0.11,
            _ => 0.0,
        }
    }
}
