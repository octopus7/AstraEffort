const paths = {
 cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10',
 base:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 image:'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M17 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 picker:'m16 3 5 5-3 3-5-5zm-5 3 7 7M13 8 4 17v3h3l9-9',
 fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M8 12h8m-4-4v8',
 rotate:'M4 9c3-4 16-4 18 2 1 4-4 6-8 6s-10-1-11-4M4 4v5h5',
 top:'M3 3h18v18H3zM8 12l4-4 4 4m-4-4v9',
 grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
 wire:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M12 2v10m-9 5 9-5 9 5',
 pause:'M7 5h3v14H7zM14 5h3v14h-3z',
 play:'M7 4v16l13-8z',
 rewind:'M20 5v14l-9-7zM10 5v14l-8-7z',
 replay:'M4 10a8 8 0 1 1 .5 6M4 4v6h6',
 mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0zm7-3v4',
 building:'M3 21h18M5 21V8h5V3h9v18M9 21v-5h5v5M14 7h1m-1 4h1M5 12h3',
 unit:'M4 13h16l2 5H2zM6 13l2-6h8l2 6M15 9l6-3M6 18v2m12-2v2M9 10h5',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 close:'M6 6l12 12M18 6 6 18',check:'m5 12 5 5L20 7'
};
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"'+
  (['pause','play','rewind'].includes(name)?' fill="currentColor" stroke="none"':'')+'/></svg>';
