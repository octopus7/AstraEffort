const art={
  car:'<path d="M2 5h20l-1 10H3L2 5Zm6 0v10m8-10v10M2 16h20M4 9h16"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',
  depot:'<path d="M2 10 12 3l10 7-2 1v10H4V11Zm5 11V11h10v10M7 14h10M7 17h10M11 8h2"/>',
  office:'<path d="M2 9 12 3l10 6H2ZM3 20h18M2 22h20M5 11v6m4.5-6v6m5-6v6m4.5-6v6"/>',
  vista:'<circle cx="16.5" cy="6" r="3"/><path d="M2 19 9 6l7 13H2Zm12-4 3-4 5 8h-6M6 12l2 1 2-2 2 1"/>',
  engine:'<path fill="currentColor" stroke="none" d="M2 6h9v2h-1v3h4V9h2v2h1V7h-1V5h5v2h-1v4l2 2v3H2v-2h1V8H2zm3 2v4h3V8z" fill-rule="evenodd"/><circle cx="6" cy="17.5" r="2.5"/><circle cx="13" cy="17.5" r="2.5"/><circle cx="19" cy="18" r="1.7"/><path d="M2 22h20M17 3h-3l-2-1H9"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6"/>',
  farm:'<path d="M4 21 17 8m-4 3c0-4-3-6-3-6-2 4-1 6 1 8m-3 3C4 15 4 10 4 10q5 1 5 5m3-2q4-2 8 1-5 3-8-1m-5 5q4-2 8 1-5 3-8-1m9-9q-1-6 5-6-1 6-5 6Z"/>',
  town:'<path d="M3 20h18M4 20V9h16v11M2 9l2-6h16l2 6M3 9q2 4 5 0 4 4 8 0 3 4 5 0M9 20v-6h6v6"/>',
  mine:'<path d="M3 21 18 6m-8-4q10 1 12 12L10 2Z" stroke-width="2.5"/>',
  works:'<path d="M2 20V9l7 4V9l7 4 1-10h3l2 17zm4-3h1m4 0h1m4 0h1"/>',
  package:'<path d="M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4"/>',
  arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
  map:'<path d="M2 5l6-2 8 2 6-2v16l-6 2-8-2-6 2zm6-2v16m8-14v16"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  whistle:'<path d="M15 12H9a5 5 0 1 0 5 5h8v-5h-4m-8 5h.1M6 8 3 5m7 1V2m4 6 3-3"/>',
  moon:'<path d="M20 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12Z" fill="currentColor"/><path d="M17 3v6m-3-3h6"/>',
  caboose:'<path d="M1 16h22M4 16V8h16v8M2 8h20M8 8V4h8v4M6 4h12M8 11v2m4-2v2m4-2v2"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',
  sun:'<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m2 6 10 8L22 6"/>',
  coal:'<path d="m2 19 1-7 5-3 3-4 7 2 4 8-3 4zm6-10 7 2 4 8m-4-8 3-4M7 19l3-5 5-3"/>',
  tools:'<path d="M14 4a6 6 0 0 0-4 7l-7 7 3 3 7-7q8 1 8-7l-4 3-4-3 2-4z"/>',
  unload:'<path d="M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5"/>'
}
art.grain=art.farm
export function icon(id){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+art[id]+'</svg>'}
export function fillIcons(){
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
}
