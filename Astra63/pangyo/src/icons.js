const lines={
 jump:'M12 17V3M6 9l6-6 6 6M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
 thread:'M12 2 3 8l2 11 7 3 7-3 2-11-9-6Zm0 5L7 10l1 6 4 1.5 4-1.5 1-6-5-3Zm0-5v20M3 8l9 4 9-4M5 19l7-7 7 7',
 can:'M7 2h10m-9 0v2l-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6l-2-2V2M6 7h12M6 18h12m-5-9-3 4h4l-3 3',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
 up:'M6 15l6-6 6 6',right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',down:'M6 9l6 6 6-6',
 x:'M6 6l12 12M6 18L18 6',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 map:'M2.5 5l6-2 7 2 6-2v16l-6 2-7-2-6 2zM8.5 3v16M15.5 5v16',
 full:'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
 expand:'M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 volume:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 tune:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hide:'M3 3l18 18M9 5.5Q16 4 22 12l-3 3.6M15 18Q8 21 2 12l3.8-4.5M10 10a3 3 0 0 0 4 4',
 clear:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4.3 4.3l1.4 1.4m12.6 12.6 1.4 1.4M4.3 19.7l1.4-1.4M18.3 5.7l1.4-1.4',
 sunset:'M2 16h20M6 20h12M6 16a6 6 0 1 1 12 0M12 3v3m-8 1 2 2M18 9l2-2M1 12l2 .5M21 12.5l2-.5',
 cloudy:'M17.8 18H7a5 5 0 1 1 .2-10 6.6 6.6 0 0 1 12.2 2A4.1 4.1 0 0 1 17.8 18Z',
 rain:'M5 15a5 5 0 0 1 2-9 6.5 6.5 0 0 1 12 2q5 2 1 7M9 13l-2 5m7-5-3 8m7-6-2 5',
 hand:'M8 12V4a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v4-3a1.5 1.5 0 0 1 3 0v4-2a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1c-3 0-5-3-9-8a1.65 1.65 0 0 1 2.3-2.3L8 14Z'
}
export const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+lines[name]+'"/></svg>'
