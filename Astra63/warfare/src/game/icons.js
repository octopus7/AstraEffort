// 24-unit tactical marks. A single filled contour with knockout details
// keeps thin parts in proportion when the HUD is scaled down to 16 px.
const disc = 'M12 1.5a10.5 10.5 0 1 1 0 21 10.5 10.5 0 1 1 0-21Z';
const speaker = 'M2 8h4l5-4h1v16h-1l-5-4H2Z';
const spanner = 'M18 2 13.5 6.5l1 3 3 1L22 6l.5 5-4.5 4.5h-5L6.5 22h-3L2 20.5v-3L8.5 11V6L13 1.5ZM5.7 16.9a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6Z';

const paths = {
  // Navigation and playback.
  book: 'M1.5 3H6Q9 3 11 5V21Q9 19 6 19H1.5ZM22.5 3H18Q15 3 13 5V21Q15 19 18 19H22.5ZM4 7V9H8.5V7ZM4 11V13H8.5V11ZM15.5 7V9H20V7ZM15.5 11V13H20V11Z',
  brand: 'M1 20 8 4h6L7 20Zm9 0 7-16h6l-7 16Z',
  play: 'M5 3.5 7 2.5 21 11v2L7 21.5l-2-1Z',
  next: 'M5.5 3h5l9 9-9 9h-5l9-9Z',
  prev: 'M18.5 3h-5l-9 9 9 9h5l-9-9Z',
  pause: 'M5 3h5v18H5l-1-1V4Zm9 0h5l1 1v16l-1 1h-5Z',
  menu: 'M2 4h20v3H2Zm0 6.5h20v3H2ZM2 17h20v3H2Z',
  close: 'M5.25 3 12 9.75 18.75 3 21 5.25 14.25 12 21 18.75 18.75 21 12 14.25 5.25 21 3 18.75 9.75 12 3 5.25Z',
  check: 'M1.5 12.5 4 10l5 5L20 4l2.5 2.5L9 20Z',
  settings: 'M2 4h4V2h3v2h13v3H9v2H6V7H2Zm0 6.5h13v-2h3v2h4v3h-4v2h-3v-2H2ZM2 17h6v-2h3v2h11v3H11v2H8v-2H2Z',
  gear: 'M10 1.5h4l.6 2.8 1.3.6 2.5-1.5 2.2 2.2-1.5 2.5.6 1.3 2.8.6v4l-2.8.6-.6 1.3 1.5 2.5-2.2 2.2-2.5-1.5-1.3.6-.6 2.8h-4l-.6-2.8-1.3-.6-2.5 1.5-2.2-2.2 1.5-2.5-.6-1.3L1.5 14v-4l2.8-.6.6-1.3-1.5-2.5 2.2-2.2 2.5 1.5 1.3-.6ZM12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8Z',
  restart: 'M4.7 6A10 10 0 1 1 2 14h3.3a6.8 6.8 0 1 0 1.7-5.7L10 11H2V3Z',
  home: 'M1 11 11 2h2l10 9-2 2.4-2-1.8V21h-5v-7h-4v7H5v-9.4l-2 1.8Z',
  map: 'M1.5 5 7 2.5V19l-5.5 2.5ZM9 2.5l6 2.5v16.5L9 19Zm8 2.5 5.5-2.5V19L17 21.5Z',
  gallery: 'M12 1.5 22 7l-10 5.4L2 7Zm-10 8 9 5v8l-9-5Zm20 0-9 5v8l9-5Z',
  sound: speaker + 'M13.8 8l2-2a8 8 0 0 1 0 12l-2-2a5.3 5.3 0 0 0 0-8ZM17 4.5l1.9-1.9a12.9 12.9 0 0 1 0 18.8L17 19.5a10.3 10.3 0 0 0 0-15Z',
  mute: speaker + 'M14 9l1.8-1.8 2.7 2.9 2.7-2.9L23 9l-2.8 3 2.8 3-1.8 1.8-2.7-2.9-2.7 2.9L14 15l2.8-3Z',
  clock: disc + 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 1 0 0-15ZM10.5 6h3v5.2l4 2.4-1.5 2.5-5.5-3.3Z',
  speed: 'M1 5h5l7 7-7 7H1l7-7Zm10 0h5l7 7-7 7h-5l7-7Z',

  // Economy, unit classes and mission symbols. The ore shard inherits
  // amber from its counter so it also works on disabled/selected buttons.
  coin: 'M13 1 17 3 12.5 8.5 4.5 8.5ZM4 10.5h8l-2.6 12L2 16Zm10.5-.7 4.6-5.6 2.9 5.6-5 9.7-5.4 3Z',
  power: 'M11 1h8l-5.5 8.5H21L9.5 23H7l3.3-9.5H3Z',
  units: 'M5 3h6l2 2v4l-2 3H5L3 9V5ZM1 21v-4l3-3h8l3 3v4ZM15 5h4l2 2v3l-2 2.5h-4Zm0 9.5h5l3 3V21h-6v-4.5Z',
  infantry: 'M7 2h10l4 5v4h1v4h-2v3l-5 4H9l-5-4v-3H2v-4h1V7Zm-1 8v3l3 2h6l3-2v-3Zm4 7v2h4v-2Z',
  vehicle: 'M5 4h14l3 7v8l-2 2h-3v-2H7v2H4l-2-2v-8Zm2 3-1.5 4h13L17 7Zm-2 7v2.5h4V14Zm10 0v2.5h4V14Z',
  air: 'M11 1h2l1.5 3v5l8 5v3l-8-2.5v4l3 2V23L12 21l-5.5 2v-2.5l3-2v-4l-8 2.5v-3l8-5V4Z',
  drone: 'M6 1.5a4.5 4.5 0 0 1 4.2 6.2L12 9.5l1.8-1.8a4.5 4.5 0 1 1 2.5 2.5L14.5 12l1.8 1.8a4.5 4.5 0 1 1-2.5 2.5L12 14.5l-1.8 1.8a4.5 4.5 0 1 1-2.5-2.5L9.5 12l-1.8-1.8A4.5 4.5 0 1 1 6 1.5ZM6 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 1 0 0-4ZM6 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4Zm12 0a2 2 0 1 0 0 4 2 2 0 1 0 0-4Z',
  building: 'M2 21v-7l4-3V6h5V2h3v4h4v5l4 3v7h-7v-5H9v5ZM8.5 8.5v3h7v-3Z',
  shield: 'M12 1.5 21 5v7c0 4.6-3.2 8.3-9 10.8C6.2 20.3 3 16.6 3 12V5Zm0 3.3v14.6c3.8-2 6-4.6 6-7.4V7Z',
  flag: 'M3 2h3v1h8l2 2h6l-3 5 3 5h-8l-2-2H6v9H3Z',
  pin: 'M12 1.5a8.5 8.5 0 0 1 8.5 8.5c0 4.1-4.7 9.6-8.5 13C8.2 19.6 3.5 14.1 3.5 10A8.5 8.5 0 0 1 12 1.5Zm0 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7Z',
  location: 'M12 1 22 22l-10-4-10 4Z',
  target: 'M10.5 1h3v2.6a8.5 8.5 0 0 1 6.9 6.9H23v3h-2.6a8.5 8.5 0 0 1-6.9 6.9V23h-3v-2.6a8.5 8.5 0 0 1-6.9-6.9H1v-3h2.6a8.5 8.5 0 0 1 6.9-6.9ZM12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12Zm0 3.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Z',
  radar: 'M12 2a10 10 0 1 0 10 10h-3a7 7 0 1 1-7-7ZM22 3 14 13.5A2.5 2.5 0 1 1 10.5 10L21 2Z',
  star: 'M12 1 15.4 8l7.6 1-5.5 5.4 1.3 7.6-6.8-3.6L5.2 22l1.3-7.6L1 9l7.6-1Z',

  // Commands. Distinct outlines matter more than internal detail at 16 px.
  select: 'M2 2h7v2.5H4.5V9H2Zm13 0h7v7h-2.5V4.5H15ZM2 15h2.5v4.5H9V22H2Zm6-7 14 5-5.4 2.1 5 5-2.5 2.5-5-5L12 23Z',
  pointer: 'M3 1.5 21 11l-7.5 2.5 5.5 7-3.5 2.5-5.4-7.2L5 21Z',
  move: 'M12 1l5 5h-3.5v4.5H18V7l5 5-5 5v-3.5h-4.5V18H17l-5 5-5-5h3.5v-4.5H6V17l-5-5 5-5v3.5h4.5V6H7Z',
  attack: 'M2 9V4L4 2H9V5H5V9ZM15 2H20L22 4V9H19V5H15ZM2 15H5V19H9V22H4L2 20ZM22 15V20L20 22H15V19H19V15ZM12 6L18 12 12 18 6 12Z',
  patrol: 'M2 12V9l5-5h8V1l6 4.5-6 4.5V7H8.5L5 10.5V12Zm20 0v3l-5 5H9v3l-6-4.5L9 14v3h6.5l3.5-3.5V12Z',
  hold: 'M2 13l2-2 3.5 3.5V5l1-1h1.5v7.5h1.5V2H14v9.5h1.5v-8H18v9h1.5v-6H22V16l-4 6H9Z',
  stop: 'M5 3h14l2 2v14l-2 2H5l-2-2V5Z',
  rally: 'M5 2h3L22 8 8 14v3H5ZM1 18l6 2 6-2v3l-6 2-6-2Z',
  wrench: spanner,
  repair: spanner + 'M3 2h2.5v2h2v2.5h-2v2H3v-2H1V4h2Z',
  sell: 'M2 12 12 2h9l1 1v9L12 22h-2l-8-8ZM17 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8 11l-1.5 1.5 5 5L13 16Z',
  build: 'M1 19 11 9 9 7 2 8 8 2h4l7 7h1.5l2.5 2.5-5.5 5.5-2.5-2.5V13l-1-1L4 22Z',
  cancel: disc + 'M5.7 7.8a7.55 7.55 0 0 0 10.5 10.5Zm12.6 8.4A7.55 7.55 0 0 0 7.8 5.7Z',
  plus: 'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z',
  minus: 'M3 10.5h18v3H3Z',

  // Utility and input hints.
  lock: 'M4 10h2V8a6 6 0 0 1 12 0v2h2l1 1v9l-2 2H5l-2-2v-9Zm5 0h6V8a3 3 0 0 0-6 0Zm3 3a2 2 0 0 0-1.2 3.6V19h2.4v-2.4A2 2 0 0 0 12 13Z',
  eye: 'M1 12C4 6.5 7.5 4.5 12 4.5S20 6.5 23 12C20 17.5 16.5 19.5 12 19.5S4 17.5 1 12Zm11-5a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm0 2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 1 0 0-5Z',
  expand: 'M13 2h9v9l-3.5-3.5-4.5 4.5-2-2 4.5-4.5ZM2 13l3.5 3.5L10 12l2 2-4.5 4.5L11 22H2Z',
  collapse: 'M13 11V2l3.5 3.5 4-4 2 2-4 4L22 11ZM11 13v9l-3.5-3.5-4 4-2-2 4-4L2 13Z',
  fullscreen: 'M2 2h8v3H5v5H2Zm12 0h8v8h-3V5h-5ZM2 14h3v5h5v3H2Zm17 0h3v8h-8v-3h5Z',
  info: disc + 'M10.5 5.5h3v3h-3Zm0 5h3v8h-3Z',
  warning: 'M11 2h2l10 17-1 2H2l-1-2Zm-.5 6 .5 6h2l.5-6Zm0 8v3h3v-3Z',
  help: disc + 'M7.5 9a4.5 4.5 0 0 1 9 0c0 3-3 3.4-3 5.4h-3c0-3.2 3-3.9 3-5.4a1.5 1.5 0 0 0-3 0ZM10.5 16h3v3h-3Z',
  keyboard: 'M3 4h18l2 2v12l-2 2H3l-2-2V6Zm1 3v2h2V7Zm4 0v2h2V7Zm4 0v2h2V7Zm4 0v2h4V7ZM4 11v2h4v-2Zm6 0v2h2v-2Zm4 0v2h2v-2Zm4 0v2h2v-2ZM6 15v2h12v-2Z',
  mouse: 'M11 1.5V6a2 2 0 0 0-1 1.75V10H4V9a7.5 7.5 0 0 1 7-7.5Zm2 0A7.5 7.5 0 0 1 20 9v1h-6V7.75A2 2 0 0 0 13 6ZM4 12h16v3a8 8 0 0 1-16 0Z',
  download: 'M10 2h4v9h4.75L12 18l-6.75-7H10ZM2 16h3v3h14v-3h3v6H2Z',
  upload: 'M10 16V9H5l7-7 7 7h-5v7ZM2 16h3v3h14v-3h3v6H2Z',
  save: 'M3 2h14l5 5v14l-1 1H3l-1-1V3Zm4 2v5h9V4h-3v3h-2V4ZM6 13v7h12v-7Z',
  trash: 'M9 2h6v2h6v3H3V4h6ZM5 9h14l-1 11-2 2H8l-2-2Zm4 2v8h2v-8Zm4 0v8h2v-8Z',
};

// Keep HUD refreshes allocation-free. Names never enter the SVG markup.
const icons = new Map(Object.entries(paths).map(([name,d]) => [name,
  `<svg xmlns="http://www.w3.org/2000/svg" class="ico" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" stroke="none"><path d="${d}"/></svg>`,
]));

export function icon(name) {
  return icons.get(name) ?? '';
}
