//! Independent world snapshots, little-endian with run-length encoded cells.
//! A checksum covers the player, palette, pending fluids and terrain together.

use super::{
    Game, movement,
    water::{Fluids, SIDE, VOLUME},
};
use crate::{
    block::Block,
    world::{HEIGHT, World},
};
use glam::Vec3;
use std::{
    env, fs,
    io::{self, ErrorKind, Read, Write},
    path::{Path, PathBuf},
    sync::atomic::{AtomicU64, Ordering},
    thread::{self, JoinHandle},
};

const MAGIC: &[u8; 8] = b"TIDEGLS1";
// A run is three bytes and at most one pending u32 can exist per cell.
const MAX_BYTES: usize = 128 + (3 + 4) * VOLUME;

pub fn save_path() -> PathBuf {
    let base = ["LOCALAPPDATA", "APPDATA", "XDG_DATA_HOME"]
        .into_iter()
        .filter_map(env::var_os)
        .find(|value| !value.is_empty())
        .map(PathBuf::from)
        .or_else(|| env::var_os("HOME").map(|h| PathBuf::from(h).join(".local/share")))
        .unwrap_or_else(|| PathBuf::from("."));
    base.join("rustcraft").join("tideglass.rct")
}

pub fn backup_path(path: &Path) -> PathBuf {
    let mut name = path.as_os_str().to_owned();
    name.push(".bak");
    name.into()
}

fn damaged(reason: &'static str) -> io::Error {
    io::Error::new(ErrorKind::InvalidData, reason)
}

const CRC_TABLE: [u32; 256] = {
    let mut table = [0; 256];
    let mut i = 0;
    while i < table.len() {
        let mut word = i as u32;
        let mut bit = 0;
        while bit < 8 {
            word = if word & 1 != 0 {
                0xedb88320 ^ (word >> 1)
            } else {
                word >> 1
            };
            bit += 1;
        }
        table[i] = word;
        i += 1;
    }
    table
};

fn crc32(bytes: &[u8]) -> u32 {
    let mut crc = u32::MAX;
    for &byte in bytes {
        crc = CRC_TABLE[(crc as u8 ^ byte) as usize] ^ (crc >> 8);
    }
    !crc
}

fn read_file(path: &Path) -> io::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    fs::File::open(path)?
        .take(MAX_BYTES as u64 + 1)
        .read_to_end(&mut bytes)?;
    if bytes.len() > MAX_BYTES {
        return Err(damaged("World file exceeds map capacity"));
    }
    Ok(bytes)
}

/// Write to a unique sibling, flush it, then replace the destination in one
/// rename. A failure before publication leaves the previous file untouched.
fn replace(path: &Path, bytes: &[u8]) -> io::Result<()> {
    static NEXT: AtomicU64 = AtomicU64::new(0);
    let (tmp, mut file) = loop {
        let mut name = path.as_os_str().to_owned();
        let id = NEXT.fetch_add(1, Ordering::Relaxed);
        name.push(format!(".{}.{id}.tmp", std::process::id()));
        let tmp = PathBuf::from(name);
        match fs::File::create_new(&tmp) {
            Ok(file) => break (tmp, file),
            Err(err) if err.kind() == ErrorKind::AlreadyExists => continue,
            Err(err) => return Err(err),
        }
    };
    let result = (|| {
        file.write_all(bytes)?;
        file.sync_all()?;
        drop(file);
        fs::rename(&tmp, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

impl Game {
    pub fn save(&self, path: &Path) -> io::Result<()> {
        let current = self.encode()?;
        Self::publish(path, &current)
    }

    /// Freeze the player, pending water cells and terrain at the call site.
    /// The caller owns the worker and must join it before loading, writing
    /// another snapshot to the same path, or exiting the application.
    pub fn save_in_background(&self, path: &Path) -> io::Result<JoinHandle<io::Result<()>>> {
        let header = self.snapshot_header()?;
        let mut terrain = Vec::new();
        terrain
            .try_reserve_exact(self.world.blocks().len())
            .map_err(io::Error::other)?;
        terrain.extend_from_slice(self.world.blocks());
        let path = path.to_owned();
        thread::Builder::new()
            .name("Tideglass autosave".into())
            .spawn(move || {
                let current = Self::encode_terrain(header, &terrain);
                // Release the raw copy before validating the previous world.
                drop(terrain);
                Self::publish(&path, &current)
            })
    }

    fn publish(path: &Path, current: &[u8]) -> io::Result<()> {
        if let Some(folder) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
            fs::create_dir_all(folder)?;
        }
        match read_file(path) {
            Ok(previous) if current == previous => return Ok(()),
            Ok(previous) => {
                // A damaged primary must never displace a usable backup.
                if Self::decode(&previous).is_ok() {
                    replace(&backup_path(path), &previous)?;
                }
            }
            Err(err) if matches!(err.kind(), ErrorKind::NotFound | ErrorKind::InvalidData) => {}
            Err(err) => return Err(err),
        }
        replace(path, current)
    }

    pub fn load(path: &Path) -> io::Result<Self> {
        Self::decode(&read_file(path)?)
    }

    fn valid_player(&self) -> bool {
        self.selected < self.slots.len()
            && self
                .slots
                .iter()
                .all(|block| Block::PALETTE.contains(block))
            && self.yaw.is_finite()
            && self.pitch.abs() <= std::f32::consts::FRAC_PI_2 + 1e-5
            && (0.0..=1.0).contains(&self.time)
            && movement::valid_feet(&self.world, self.feet)
    }

    fn encode(&self) -> io::Result<Vec<u8>> {
        Ok(Self::encode_terrain(
            self.snapshot_header()?,
            self.world.blocks(),
        ))
    }

    fn snapshot_header(&self) -> io::Result<Vec<u8>> {
        if !self.valid_player() {
            return Err(damaged("Invalid player state"));
        }
        let mut bytes = Vec::with_capacity(256 * 1024);
        bytes.extend(MAGIC);
        bytes.extend((SIDE as u16).to_le_bytes());
        bytes.extend((HEIGHT as u16).to_le_bytes());
        bytes.extend(self.seed.to_le_bytes());
        for value in [
            self.feet.x,
            self.feet.y,
            self.feet.z,
            self.yaw,
            self.pitch,
            self.time,
        ] {
            bytes.extend(value.to_le_bytes());
        }
        bytes.push(self.flying as u8);
        bytes.push(self.selected as u8);
        bytes.extend(self.slots.iter().map(|&b| b as u8));
        bytes.extend(self.discoveries.to_le_bytes());
        bytes.extend((self.fluids.pending() as u32).to_le_bytes());
        for id in self.fluids.indices() {
            bytes.extend(id.to_le_bytes());
        }
        Ok(bytes)
    }

    fn encode_terrain(mut bytes: Vec<u8>, mut blocks: &[Block]) -> Vec<u8> {
        while let Some(&block) = blocks.first() {
            let bound = blocks.len().min(u16::MAX as usize);
            let mut run = 1;
            while run < bound && blocks[run] == block {
                run += 1;
            }
            bytes.extend((run as u16).to_le_bytes());
            bytes.push(block as u8);
            blocks = &blocks[run..];
        }
        bytes.extend(crc32(&bytes).to_le_bytes());
        bytes
    }

    fn decode(bytes: &[u8]) -> io::Result<Self> {
        if bytes.len() < MAGIC.len() + 4 || !bytes.starts_with(MAGIC) || bytes.len() > MAX_BYTES {
            return Err(damaged("Unrecognized world file or version"));
        }
        let (body, stored_crc) = bytes.split_at(bytes.len() - 4);
        if stored_crc != crc32(body).to_le_bytes() {
            return Err(damaged("World checksum mismatch"));
        }
        let mut reader = Reader(&body[MAGIC.len()..]);
        let side = u16::from_le_bytes(reader.take()?);
        let height = u16::from_le_bytes(reader.take()?);
        if side as usize != SIDE || height as i32 != HEIGHT {
            return Err(damaged("Incompatible map dimensions"));
        }
        let seed = u64::from_le_bytes(reader.take()?);
        let feet = Vec3::new(reader.float()?, reader.float()?, reader.float()?);
        let yaw = reader.float()?;
        let pitch = reader.float()?;
        let time = reader.float()?;
        let flying = match reader.byte()? {
            0 => false,
            1 => true,
            _ => return Err(damaged("Invalid flight mode")),
        };
        let selected = reader.byte()? as usize;
        let mut slots = [Block::Air; 9];
        for block in &mut slots {
            *block = reader.block()?;
        }
        let discoveries = u32::from_le_bytes(reader.take()?);
        let pending = u32::from_le_bytes(reader.take()?) as usize;
        if pending > VOLUME || pending > reader.0.len() / 4 {
            return Err(damaged("Invalid fluid queue size"));
        }
        let mut fluids = Fluids::default();
        for _ in 0..pending {
            if !fluids.push_index(u32::from_le_bytes(reader.take()?)) {
                return Err(damaged("Duplicate or out-of-bounds water cell"));
            }
        }
        let mut blocks = Vec::with_capacity(VOLUME);
        while blocks.len() < VOLUME {
            let count = u16::from_le_bytes(reader.take()?) as usize;
            let block = reader.block()?;
            if count == 0 || count > VOLUME - blocks.len() {
                return Err(damaged("Invalid block run"));
            }
            blocks.resize(blocks.len() + count, block);
        }
        if !reader.0.is_empty() {
            return Err(damaged("Unexpected data after terrain"));
        }
        let world =
            World::from_blocks(seed, blocks).ok_or_else(|| damaged("Incomplete terrain"))?;
        let mut game = Game::from_world(seed, world);
        game.feet = feet;
        game.yaw = yaw;
        game.pitch = pitch;
        game.time = time;
        game.flying = flying;
        game.selected = selected;
        game.slots = slots;
        game.discoveries = discoveries;
        game.fluids = fluids;
        if !game.valid_player() {
            return Err(damaged("Invalid player state"));
        }
        game.motion.grounded = !flying && movement::supported(&game.world, feet);
        Ok(game)
    }
}

struct Reader<'a>(&'a [u8]);

impl Reader<'_> {
    fn take<const N: usize>(&mut self) -> io::Result<[u8; N]> {
        let mut bytes = [0; N];
        self.0.read_exact(&mut bytes)?;
        Ok(bytes)
    }

    fn byte(&mut self) -> io::Result<u8> {
        Ok(self.take::<1>()?[0])
    }

    fn float(&mut self) -> io::Result<f32> {
        Ok(f32::from_le_bytes(self.take()?))
    }

    fn block(&mut self) -> io::Result<Block> {
        Block::from_u8(self.byte()?).ok_or_else(|| damaged("Unknown material ID"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::game::{Input, flat_game};

    fn test_path(kind: &str) -> PathBuf {
        std::env::current_exe().unwrap().with_file_name(format!(
            "{kind}-{}-{}.rct",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ))
    }

    #[test]
    fn round_trip_preserves_edits_quickbar_sun_and_unfinished_water() {
        let mut game = Game::new(618);
        game.select(3);
        game.assign(Block::Crystal);
        game.toggle_flight();
        game.yaw = -2.25;
        game.pitch = 0.35;
        game.time = 0.17;
        game.discoveries = 0x8100_000b;
        let spring = game.feet.floor().as_ivec3() + glam::IVec3::Y * 7;
        assert!(game.set_block(spring, Block::Water));
        game.update(0.1, &Input::default());
        assert!(game.fluid_stats().1 > 0);
        let bytes = game.encode().unwrap();
        let mut copy = Game::decode(&bytes).unwrap();
        assert_eq!(copy.feet, game.feet);
        assert_eq!(copy.world.blocks(), game.world.blocks());
        assert_eq!(copy.slots, game.slots);
        assert_eq!(copy.selected, game.selected);
        assert_eq!(copy.time, game.time);
        assert_eq!(copy.flying, game.flying);
        assert_eq!(copy.yaw, game.yaw);
        assert_eq!(copy.pitch, game.pitch);
        assert_eq!(copy.seed, game.seed);
        assert_eq!(copy.discoveries, game.discoveries);
        assert_eq!(copy.encode().unwrap(), bytes);
        for _ in 0..40 {
            copy.update(0.1, &Input::default());
        }
        assert!(copy.world.get(spring - glam::IVec3::Y * 2).is_water());
    }

    #[test]
    fn checksum_short_input_and_invalid_values_are_rejected() {
        assert_eq!(crc32(b"123456789"), 0xcbf43926);
        let mut game = flat_game();
        let mut bytes = game.encode().unwrap();
        for n in 0..bytes.len() {
            assert!(Game::decode(&bytes[..n]).is_err());
        }
        bytes[15] ^= 0b100;
        assert!(Game::decode(&bytes).is_err());
        game.pitch = f32::NAN;
        assert!(game.encode().is_err());
        game.pitch = 0.0;
        game.selected = 9;
        assert!(game.encode().is_err());
    }

    #[test]
    fn bad_runs_and_queue_lengths_with_valid_checksums_fail_closed() {
        let original = flat_game().encode().unwrap();
        let body_length = original.len() - 4;
        // Header offsets in TIDEGLS1. These mutations exercise validation even
        // if a damaged or hand-edited file has an otherwise valid checksum.
        for (offset, changes) in [
            (44, &[9u8][..]), // unknown flight mode
            (45, &[255][..]), // slot outside the quickbar
            (46, &[Block::Air as u8][..]),
            (59, &[255, 255, 255, 255][..]),
            (63, &[0, 0][..]), // zero-length run
            (65, &[255][..]),  // unknown block
        ] {
            let mut bytes = original[..body_length].to_vec();
            bytes[offset..][..changes.len()].copy_from_slice(changes);
            bytes.extend(crc32(&bytes).to_le_bytes());
            assert!(Game::decode(&bytes).is_err(), "offset {offset}");
        }
    }

    #[test]
    fn disk_backup_survives_corruption_and_repeated_saves() {
        let mut game = flat_game();
        let path = test_path("roundtrip");
        let backup = backup_path(&path);
        let p = glam::IVec3::new(14, 4, 16);
        assert!(game.set_block(p, Block::Log));
        assert!(game.set_block(p, Block::Planks));
        assert!(game.undo());
        game.time = 0.2;
        game.save(&path).unwrap();
        // Saving keeps both branches in memory. A loaded game starts a fresh
        // session at the saved state with no stale commands in either branch.
        assert!(game.redo());
        assert!(game.undo());
        let mut restored = Game::load(&path).unwrap();
        assert_eq!(restored.world.get(p), Block::Log);
        assert!(!restored.undo() && !restored.redo());
        assert!(restored.set_block(p, Block::Copper));
        assert!(restored.undo());
        assert_eq!(restored.world.get(p), Block::Log);
        assert!(!restored.undo());
        game.time = 0.6;
        game.save(&path).unwrap();
        game.save(&path).unwrap();
        assert_eq!(Game::load(&path).unwrap().time, 0.6);
        assert_eq!(Game::load(&backup).unwrap().time, 0.2);
        fs::write(&path, b"invalid").unwrap();
        assert!(Game::load(&path).is_err());
        game.time = 0.7;
        game.save(&path).unwrap();
        assert_eq!(Game::load(&backup).unwrap().time, 0.2);
        assert_eq!(Game::load(&path).unwrap().time, 0.7);
        fs::remove_file(path).unwrap();
        fs::remove_file(backup).unwrap();
    }

    #[test]
    fn background_save_freezes_the_exact_manual_snapshot_and_pending_flows() {
        let path = test_path("autosave");
        let backup = backup_path(&path);
        let mut game = Game::new(618);
        game.save(&path).unwrap();
        let original = fs::read(&path).unwrap();
        let spring = game.feet.floor().as_ivec3() + glam::IVec3::Y * 8;
        assert!(game.set_block(spring, Block::Water));
        game.toggle_flight();
        game.select(5);
        game.assign(Block::Lantern);
        game.time = 0.312;
        game.discoveries = 19;
        game.update(0.1, &Input::default());
        assert!(game.fluid_stats().1 > 0);
        let expected = game.encode().unwrap();
        let writer = game.save_in_background(&path).unwrap();

        // Continuing to play and then dropping the entire session cannot
        // change any byte already handed over to the writer.
        assert!(game.undo());
        game.respawn();
        game.assign(Block::Log);
        game.time = 0.81;
        game.discoveries = 0;
        game.update(0.18, &Input::default());
        drop(game);
        writer.join().unwrap().unwrap();
        assert!(fs::read(&path).unwrap() == expected);
        let mut restored = Game::load(&path).unwrap();
        assert!(restored.encode().unwrap() == expected);
        assert!(!restored.undo() && !restored.redo());

        // Repeating an identical save and recovering over a damaged primary
        // both leave the last valid backup untouched.
        restored
            .save_in_background(&path)
            .unwrap()
            .join()
            .unwrap()
            .unwrap();
        assert!(fs::read(&backup).unwrap() == original);
        fs::write(&path, b"broken").unwrap();
        restored
            .save_in_background(&path)
            .unwrap()
            .join()
            .unwrap()
            .unwrap();
        assert!(fs::read(&backup).unwrap() == original);
        assert!(fs::read(&path).unwrap() == expected);
        fs::remove_file(path).unwrap();
        fs::remove_file(backup).unwrap();
    }

    #[test]
    fn background_errors_preserve_primary_and_clean_up_staged_files() {
        let scratch = test_path("autosave-failure");
        let path = scratch.join("world.rct");
        let mut game = flat_game();
        game.time = f32::NAN;
        let err = game.save_in_background(&path).unwrap_err();
        assert_eq!(err.kind(), ErrorKind::InvalidData);
        assert!(!scratch.exists());

        game.time = 0.1;
        game.save(&path).unwrap();
        // An existing directory at the backup destination forces publication
        // to fail after writing the temporary file, independent of permissions.
        let backup = backup_path(&path);
        fs::create_dir(&backup).unwrap();
        game.time = 0.7;
        let writer = game.save_in_background(&path).unwrap();
        assert!(writer.join().unwrap().is_err());
        assert_eq!(Game::load(&path).unwrap().time, 0.1);
        fs::remove_dir(backup).unwrap();
        fs::remove_file(path).unwrap();
        fs::remove_dir(scratch).unwrap(); // Fails if a temporary sibling leaked.
    }
}
