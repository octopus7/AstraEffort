use super::*;

fn state(mode: Mode) -> HudState<'static> {
    HudState {
        hotbar: &Block::PALETTE[..9],
        selected: 0,
        clock: 6.25,
        mode,
        flying: true,
        palette: Block::PALETTE,
        focus: None,
        cursor: None,
        notice: "WORLD SAVED",
    }
}

#[test]
fn menus_route_only_live_controls() {
    let mut frame = state(Mode::Palette);
    for i in 0..frame.palette.len() {
        let x = 220. + 40. * (i % PALETTE_COLS) as f32;
        let y = 148. + 40. * (i / PALETTE_COLS) as f32;
        frame.cursor = Some([x, y]);
        assert_eq!(hit_test(&frame), Some(Action::Pick(i)));
    }
    frame.cursor = Some([480., 99.]);
    assert_eq!(hit_test(&frame), Some(Action::Back));
    frame.cursor = Some([240., 148.]);
    assert_eq!(hit_test(&frame), None);
    frame.mode = Mode::Help;
    frame.cursor = Some([531., 70.]);
    assert_eq!(hit_test(&frame), Some(Action::Back));
    frame.mode = Mode::Chart;
    frame.cursor = Some([580., 58.]);
    assert_eq!(hit_test(&frame), Some(Action::Back));
    frame.mode = Mode::Pause;
    for (i, action) in [
        Action::Resume,
        Action::Save,
        Action::ReturnToStart,
        Action::Help,
        Action::SaveAndQuit,
    ]
    .iter()
    .enumerate()
    {
        frame.cursor = Some([360., 161. + i as f32 * 31.]);
        assert_eq!(hit_test(&frame), Some(*action));
    }
    frame.mode = Mode::Play;
    assert_eq!(hit_test(&frame), None);
}

#[test]
fn localized_redo_notice_clears_play_shortcuts() {
    let mut hud = Hud::new();
    hud.set_korean(true);
    let mut frame = state(Mode::Play);
    frame.notice = "MOVE CLEAR TO REDO";
    let mut s = Surface::new();
    s.korean = true;
    let left = status(&mut s, &frame) as usize;
    let row = &hud.draw(&frame).as_chunks::<{ WIDTH as usize * 4 }>().0[20];
    assert!(row[(left - 6) * 4..left * 4].iter().all(|&b| b == 0));
}

#[test]
fn studio_preserves_the_left_view_even_with_long_notices() {
    let mut hud = Hud::new();
    hud.set_studio(Studio::default());
    let mut frame = state(Mode::Studio);
    frame.cursor = Some([663., 37.]);
    assert_eq!(hit_test(&frame), Some(Action::Back));
    for korean in [false, true] {
        hud.set_korean(korean);
        for notice in ["", "SAVE FAILED - CLOSE AGAIN TO QUIT WITHOUT SAVING"] {
            frame.notice = notice;
            let rgba = hud.draw(&frame);
            assert!(rgba.iter().any(|&v| v != 0));
            let clear = (WIDTH * 65 / 100 * 4) as usize;
            for line in rgba.as_chunks::<{ WIDTH as usize * 4 }>().0 {
                assert!(line[..clear].iter().all(|&v| v == 0));
            }
        }
    }
}

#[test]
fn landmark_visits_have_distinct_bits_and_respect_height() {
    for (index, mark) in LANDMARKS.iter().enumerate() {
        let feet = Vec3::new(mark.x as f32 + 0.5, mark.y as f32, mark.z as f32 + 0.5);
        assert_eq!(discoveries(feet), 1 << index, "{}", mark.name);
        assert_eq!(discoveries(feet + Vec3::Y * 36.), 0);
        if mark.y < crate::world::SEA {
            assert_eq!(discoveries(feet.with_y(crate::world::SEA as f32)), 0);
        }
    }
}

#[test]
fn hidden_clears_all_layers_including_messages() {
    let mut hud = Hud::new();
    let rgba = hud.draw(&state(Mode::Play));
    assert_eq!(rgba.len(), (WIDTH * HEIGHT * 4) as usize);
    assert!(rgba.iter().any(|&v| v != 0));
    assert!(hud.draw(&state(Mode::Hidden)).iter().all(|&v| v == 0));
}

#[test]
fn tall_window_expansion_rows_are_transparent() {
    let mut hud = Hud::new();
    for korean in [false, true] {
        hud.set_korean(korean);
        let rows = hud
            .draw(&state(Mode::Play))
            .as_chunks::<{ WIDTH as usize * 4 }>()
            .0;
        for row in [128, 276] {
            assert!(rows[row].iter().all(|&byte| byte == 0));
        }
    }
}

#[test]
fn layers_composite_in_linear_light() {
    let mut s = Surface::new();
    s.dot(0, 0, rgb(0xff0000).alpha(128));
    assert_eq!(&s.bytes()[..4], [188, 0, 0, 128]);
    s.dot(0, 0, rgb(0x0000ff).alpha(128));
    assert_eq!(&s.bytes()[..4], [137, 0, 188, 192]);
}

#[test]
fn localized_items_and_syllables_fit_the_pixel_grid() {
    let mut s = Surface::new();
    s.korean = true;
    for &block in Block::PALETTE {
        let localized = s.tr(label(block));
        assert_ne!(localized, label(block), "{block:?}");
        assert!(measure(localized) < 120);
    }
    // Full modern Hangul syllable range, including double consonants and
    // compound finals. All glyphs must leave at least a one-pixel gutter.
    for ch in '가'..='힣' {
        let glyph = hangul::draw(ch);
        assert!(glyph.iter().any(|&v| v != 0), "{ch}");
        assert!(
            glyph.iter().all(|&v| v < 1 << (hangul::ADVANCE - 1)),
            "{ch}"
        );
    }
    for ch in include_str!("locale.rs")
        .chars()
        .filter(|&c| hangul::syllable(c))
    {
        assert!(hangul::draw(ch)[13..].iter().all(|&v| v == 0), "{ch}");
    }
}
