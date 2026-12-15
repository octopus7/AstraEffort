// Optional single-file builds provide object URLs for the same authored assets.
// The regular static site keeps ordinary relative links and prebuilt GLB files.
export const standalone = typeof globalThis.warfareAsset === 'function';
export const asset = standalone ? globalThis.warfareAsset : path => path;
