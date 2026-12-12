//! WinMM lifetime boundary. No callbacks run application code. A successful
//! unprepare hands a completed buffer back to the mixer before any Rust access.
use super::{
    Bus, Scene,
    mixer::{FRAMES, Mixer, RATE},
};
use std::{
    cell::UnsafeCell,
    sync::{Arc, Mutex},
    thread,
    time::Duration,
};
use windows_sys::Win32::Media::Audio::*;

const HEADER: u32 = size_of::<WAVEHDR>() as u32;

#[repr(C, align(8))]
struct Packet {
    header: WAVEHDR,
    pcm: [i16; FRAMES * 2],
}

struct Buffer {
    packet: Box<UnsafeCell<Packet>>,
    prepared: bool,
}

impl Buffer {
    fn release(&mut self, device: HWAVEOUT) -> Result<bool, ()> {
        if !self.prepared {
            return Ok(true);
        }
        // SAFETY: The packet is boxed and remains at the address passed to
        // prepare. Only the driver accesses it while an async write is pending.
        let result =
            unsafe { waveOutUnprepareHeader(device, &raw mut (*self.packet.get()).header, HEADER) };
        match result {
            0 => {
                self.prepared = false;
                Ok(true)
            }
            WAVERR_STILLPLAYING => Ok(false),
            _ => Err(()),
        }
    }
}

struct Output {
    device: HWAVEOUT,
    queue: Vec<Buffer>,
    cursor: usize,
}

impl Output {
    fn open() -> Option<Self> {
        let format = WAVEFORMATEX {
            wFormatTag: WAVE_FORMAT_PCM as u16,
            nChannels: 2,
            nSamplesPerSec: RATE,
            nAvgBytesPerSec: RATE * 4,
            nBlockAlign: 4,
            wBitsPerSample: 16,
            cbSize: 0,
        };
        let mut device = std::ptr::null_mut();
        // SAFETY: Valid output pointer and complete PCM format, no callback.
        if unsafe { waveOutOpen(&mut device, WAVE_MAPPER, &format, 0, 0, CALLBACK_NULL) } != 0 {
            return None;
        }
        let queue = (0..3)
            .map(|_| Buffer {
                packet: Box::new(UnsafeCell::new(Packet {
                    header: WAVEHDR::default(),
                    pcm: [0; FRAMES * 2],
                })),
                prepared: false,
            })
            .collect();
        Some(Self {
            device,
            queue,
            cursor: 0,
        })
    }

    fn submit(&mut self, mixer: &mut Mixer, scene: Scene) -> Result<bool, ()> {
        let slot = &mut self.queue[self.cursor];
        if !slot.release(self.device)? {
            return Ok(false);
        }
        let packet = slot.packet.get_mut();
        mixer.render(scene, &mut packet.pcm);
        packet.header = WAVEHDR {
            lpData: packet.pcm.as_mut_ptr().cast(),
            dwBufferLength: size_of_val(&packet.pcm) as u32,
            ..WAVEHDR::default()
        };
        // SAFETY: The buffer is initialized and not in flight. The heap allocation
        // outlives both calls and is reused only after release succeeds.
        unsafe {
            let header = &raw mut packet.header;
            if waveOutPrepareHeader(self.device, header, HEADER) != 0 {
                return Err(());
            }
            slot.prepared = true;
            if waveOutWrite(self.device, header, HEADER) != 0 {
                return Err(());
            }
        }
        self.cursor = (self.cursor + 1) % self.queue.len();
        Ok(true)
    }
}

impl Drop for Output {
    fn drop(&mut self) {
        // SAFETY: The same worker owns this open handle and all submitted
        // packets. Reset returns queued audio before headers are unprepared.
        unsafe {
            waveOutReset(self.device);
        }
        for mut buffer in self.queue.drain(..) {
            if buffer.release(self.device) != Ok(true) {
                // A faulty driver that still owns memory must not see it freed.
                std::mem::forget(buffer.packet);
            }
        }
        // SAFETY: Last use of this worker's device handle.
        unsafe {
            waveOutClose(self.device);
        }
    }
}

pub(super) fn run(shared: Arc<Mutex<Bus>>) {
    let Some(mut output) = Output::open() else {
        return;
    };
    let mut mixer = Mixer::new();
    let mut effects = Vec::with_capacity(16);
    loop {
        let scene = {
            let Ok(mut bus) = shared.lock() else { break };
            if bus.stop {
                break;
            }
            bus.online = true;
            std::mem::swap(&mut bus.effects, &mut effects);
            bus.scene
        };
        for (event, pan, volume) in effects.drain(..) {
            mixer.play(event, pan, volume);
        }
        match output.submit(&mut mixer, scene) {
            Ok(true) => {}
            Ok(false) => thread::park_timeout(Duration::from_millis(3)),
            Err(()) => break,
        }
    }
}
