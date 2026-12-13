//! A detected language is a suggestion. Only an explicit confirmation persists.
use std::{
    fs, io,
    path::{Path, PathBuf},
};

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq)]
pub enum Language {
    #[default]
    English,
    Korean,
    Japanese,
}

impl Language {
    pub const ALL: [Self; 3] = [Self::English, Self::Korean, Self::Japanese];

    pub fn code(self) -> &'static str {
        match self {
            Self::English => "en",
            Self::Korean => "ko",
            Self::Japanese => "ja",
        }
    }

    pub fn native(self) -> &'static str {
        match self {
            Self::English => "English",
            Self::Korean => "한국어",
            Self::Japanese => "日本語",
        }
    }

    fn parse(code: &str) -> Option<Self> {
        Self::ALL.into_iter().find(|l| l.code() == code.trim())
    }

    #[cfg(any(windows, test))]
    fn from_langid(id: u16) -> Self {
        // PRIMARYLANGID ignores the sublanguage/region bits.
        match id & 0x3ff {
            0x12 => Self::Korean,
            0x11 => Self::Japanese,
            _ => Self::English,
        }
    }

    #[cfg(windows)]
    pub fn system() -> Self {
        // SAFETY: no pointers, memory ownership or initialization requirements.
        Self::from_langid(unsafe { windows_sys::Win32::Globalization::GetUserDefaultUILanguage() })
    }

    #[cfg(not(windows))]
    pub fn system() -> Self {
        ["LC_ALL", "LC_MESSAGES", "LANG"]
            .into_iter()
            .filter_map(|k| std::env::var(k).ok())
            .find(|s| !s.is_empty())
            .and_then(|s| Self::parse(s.split(['-', '_', '.']).next()?))
            .unwrap_or_default()
    }

    pub fn step(self, delta: i32) -> Self {
        Self::ALL[(self as i32 + delta).rem_euclid(Self::ALL.len() as i32) as usize]
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Picker {
    pub focus: Language,
    pub first_run: bool,
    pub save_failed: bool,
}
impl Picker {
    pub fn new(focus: Language, first_run: bool) -> Self {
        Self {
            focus,
            first_run,
            save_failed: false,
        }
    }

    pub fn select(&mut self, focus: Language) {
        self.focus = focus;
        self.save_failed = false;
    }
}

pub struct Preferences {
    pub current: Language,
    pub picker: Option<Picker>,
    path: Option<PathBuf>,
}

fn user_path() -> Option<PathBuf> {
    ["LOCALAPPDATA", "APPDATA"]
        .into_iter()
        .filter_map(std::env::var_os)
        .map(PathBuf::from)
        .find(|p| p.is_absolute())
        .map(|p| p.join("Azureleaf").join("language.txt"))
}

fn save(path: &Path, choice: Language) -> io::Result<()> {
    let parent = path.parent().ok_or(io::ErrorKind::InvalidInput)?;
    fs::create_dir_all(parent)?;
    let tmp = path.with_extension(format!("{}.tmp", std::process::id()));
    fs::write(&tmp, choice.code())?;
    if let Err(e) = fs::rename(&tmp, path) {
        let _ = fs::remove_file(tmp);
        return Err(e);
    }
    Ok(())
}

impl Preferences {
    pub fn load(smoke: bool) -> Self {
        // Smoke tests never read or modify the player's profile.
        let path = if smoke {
            Some(
                std::env::temp_dir()
                    .join(format!("Azureleaf-smoke-{}", std::process::id()))
                    .join("language.txt"),
            )
        } else {
            user_path()
        };
        let mut result = Self::open(path, Language::system());
        if smoke {
            result.picker = Some(Picker::new(Language::system(), true));
        }
        result
    }

    fn open(path: Option<PathBuf>, detected: Language) -> Self {
        let saved = path
            .as_ref()
            .and_then(|p| fs::read_to_string(p).ok())
            .and_then(|code| Language::parse(&code));
        Self {
            current: saved.unwrap_or_default(),
            picker: saved.is_none().then(|| Picker::new(detected, true)),
            path,
        }
    }

    pub fn confirm(&mut self) {
        let Some(menu) = &mut self.picker else { return };
        if !menu.save_failed
            && !self
                .path
                .as_deref()
                .is_some_and(|p| save(p, menu.focus).is_ok())
        {
            menu.save_failed = true;
            return;
        }
        self.current = menu.focus;
        self.picker = None;
    }

    pub fn verify_smoke(&self) {
        let loaded = Self::open(self.path.clone(), Language::English);
        assert!(loaded.picker.is_none());
        assert_eq!(loaded.current, self.current);
        let path = self.path.as_ref().unwrap();
        fs::remove_file(path).unwrap();
        let _ = fs::remove_dir(path.parent().unwrap());
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use Language::*;

    #[test]
    fn primary_ui_language_and_unrecognized_windows_locales() {
        for (id, expected) in [
            (0x0412, Korean),
            (0x0812, Korean),
            (0x0411, Japanese),
            (0x0809, English),
            (0x040c, English),
            (0, English),
        ] {
            assert_eq!(Language::from_langid(id), expected);
        }
        assert_eq!(English.step(-1), Japanese);
        assert_eq!(Japanese.step(1), English);
    }

    #[test]
    fn changing_focus_is_not_confirmation_and_saved_choice_wins() {
        let dir = std::env::temp_dir().join(format!("Azureleaf-lang-test-{}", std::process::id()));
        let path = dir.join("language.txt");
        let read = || Preferences::open(Some(path.clone()), Korean);
        let mut prefs = read();
        assert_eq!(prefs.current, English);
        assert_eq!(prefs.picker.unwrap().focus, Korean);
        prefs.picker.as_mut().unwrap().select(Japanese);
        assert!(!path.exists());
        prefs.confirm();
        assert!(read().picker.is_none());
        assert_eq!(read().current, Japanese);
        prefs.picker = Some(Picker::new(English, false));
        prefs.confirm();
        assert_eq!(read().current, English);
        for data in [b"xx".as_slice(), &[0xff], b""] {
            fs::write(&path, data).unwrap();
            assert_eq!(read().picker.unwrap().focus, Korean);
        }
        fs::remove_file(&path).unwrap();
        fs::remove_dir(&dir).unwrap();
    }

    #[test]
    fn failed_save_requires_acknowledgement_and_allows_play() {
        let mut p = Preferences::open(None, Korean);
        p.confirm();
        assert!(p.picker.unwrap().save_failed);
        assert_eq!(p.current, English);
        p.confirm();
        assert!(p.picker.is_none());
        assert_eq!(p.current, Korean);
    }
}
