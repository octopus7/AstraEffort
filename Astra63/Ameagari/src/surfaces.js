import * as THREE from 'three';

// Width and height of a repeat in metres. Normal relief is baked at these scales.
const scale = {
  concrete: [2.15, 2.15],
  stone: [1.42, 1.42],
  stucco: [3.72, 3.72],
  wood: [1.13, 2.26],
  bark: [1.02, 2.04],
  roof: [1.28, 1.28],
  metal: [1.04, 1.04],
};

const cache = new Map();
const loader = new THREE.TextureLoader();

export function surface(type) {
  if (!Object.hasOwn(scale, type)) return {};
  if (cache.has(type)) return cache.get(type);
  const [width, height] = scale[type];
  function tile(suffix) {
    const texture = loader.load(`${import.meta.env?.BASE_URL ?? './'}surfaces/${type}${suffix}.jpg`);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1 / width, 1 / height);
    texture.anisotropy = 8;
    return texture;
  }
  const map = tile('');
  map.colorSpace = THREE.SRGBColorSpace;
  const params = { map, normalMap: tile('-n'), roughnessMap: tile('-r') };
  cache.set(type, params);
  return params;
}
