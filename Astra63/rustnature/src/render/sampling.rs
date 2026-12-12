//! Keep a separate raster budget for interactive frames and offline exports.
//! The UI stays at the output resolution. Supersampling only affects 3D.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default)]
pub enum Sampling {
    Adaptive,
    One,
    #[default]
    Four,
    Sixteen,
}

impl Sampling {
    pub fn parse(s: &str) -> Result<Self, String> {
        match s {
            "1" => Ok(Self::One),
            "4" => Ok(Self::Four),
            "16" => Ok(Self::Sixteen),
            _ => Err("Choose 1, 4 or 16 samples per output pixel".into()),
        }
    }
    pub fn scale(self, (w, h): (u32, u32)) -> u32 {
        match self {
            Self::One => 1,
            Self::Four => 2,
            Self::Sixteen => 4,
            Self::Adaptive if w.max(h) <= 4096 && w * h <= 2_600_000 => 2,
            Self::Adaptive => 1,
        }
    }
    /// Both supported backends use the 8192-texel 2D limit requested
    /// by this renderer. Fail before creating a device or writing output.
    pub fn validate(self, size: (u32, u32)) -> Result<(), String> {
        let scale = self.scale(size);
        if size.0.max(size.1) > 8192 / scale {
            return Err(format!(
                "With {} samples the longest side must be <= {} pixels. Reduce --size or --samples",
                scale * scale,
                8192 / scale
            ));
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::Sampling::*;
    #[test]
    fn offline_uhd_keeps_four_samples() {
        let uhd = (3840, 2160);
        assert_eq!(Adaptive.scale(uhd), 1);
        assert_eq!(Adaptive.scale((1920, 1080)), 2);
        assert_eq!(Four.scale(uhd), 2);
        assert!(Four.validate((4096, 4096)).is_ok());
        assert!(Sixteen.validate((1920, 1080)).is_ok());
        assert!(Sixteen.validate(uhd).is_err());
        assert!(Sixteen.validate((320, 2049)).is_err());
        assert_eq!(One.scale((512, 512)), 1);
    }
}
