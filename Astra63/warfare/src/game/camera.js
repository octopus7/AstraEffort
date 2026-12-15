import { OrthographicCamera } from 'three';

const AZIMUTH = .33;
const ELEVATION = 47 * Math.PI / 180;
const C = Math.cos(AZIMUTH), S = Math.sin(AZIMUTH);
const RISE = Math.sin(ELEVATION), RUN = Math.cos(ELEVATION);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

/**
 * Viewport coordinates use CSS pixels from the top left. The live center and
 * frustum height always describe the camera used for the current frame.
 */
export class CameraRig {
  constructor(map, width, height) {
    this.camera = new OrthographicCamera();
    this.camera.rotation.set(-ELEVATION, AZIMUTH, 0, 'YXZ');
    this._w = map.w;
    this._h = map.h;
    const start = map.camera ?? map.home ?? { x: map.w / 2, z: map.h / 2 };
    const offset = map.id>0 && map.id<4 && width/height<1.28 ? 2.6 : 0;
    this.x = start.x - C * offset;
    this.z = start.z + S * offset;
    this.height = this._base = 28;
    this._goal = { x: this.x, z: this.z, height: this.height };
    this._zooming = false;
    this.resize(width, height);
    if (!this._pxH) this.resize(1, 1);
  }

  resize(width, height) {
    // A canvas can momentarily have zero size while its panel is hidden.
    if (!(width > 0 && height > 0 && Number.isFinite(width + height))) return;
    this._pxW = width;
    this._pxH = height;
    const aspect = this._aspect = width / height;
    const oldBase = this._base;
    this._base = Math.max(28, 34 / aspect);
    this._min = Math.max(18, 20 / aspect);
    this._max = Math.max(56, 48 / aspect);
    this._distance = Math.max(96, this._max * .6 + 40);

    // Scale the rotated ground footprint so even the least favorable corner
    // is reachable inside the middle 66% of both screen axes.
    const ratio = aspect * RISE;
    const fraction = .33 / (1 + 2 * S * C * Math.max(ratio, 1 / ratio));
    this._marginX = fraction * (C * aspect + S / RISE);
    this._marginZ = fraction * (S * aspect + C / RISE);
    for (const view of [this, this._goal]) {
      view.height *= this._base / oldBase;
      this._bound(view);
    }
    this._sync();
  }

  _bound(view) {
    view.height = clamp(view.height, this._min, this._max);
    const x = Math.min(this._w * .4, this._marginX * view.height);
    const z = Math.min(this._h * .4, this._marginZ * view.height);
    view.x = clamp(view.x, x, this._w - x);
    view.z = clamp(view.z, z, this._h - z);
  }

  _sync() {
    const cam = this.camera;
    const top = this.height * .5;
    const right = this._aspect * top;
    if (cam.top !== top || cam.right !== right || cam.far !== this._distance * 2) {
      cam.left = -right;
      cam.right = right;
      cam.bottom = -top;
      cam.top = top;
      cam.far = this._distance * 2;
      cam.updateProjectionMatrix();
    }
    const d = this._distance;
    cam.position.set(this.x + S * RUN * d, RISE * d, this.z + C * RUN * d);
    cam.updateMatrixWorld();
  }

  project(x, z, y = 0) {
    const dx = x - this.x, dz = z - this.z;
    const scale = this._pxH / this.height;
    return {
      x: this._pxW / 2 + (C * dx - S * dz) * scale,
      y: this._pxH / 2 + (RISE * (S * dx + C * dz) - RUN * y) * scale
    };
  }

  ground(pixelX, pixelY) {
    const scale = this.height / this._pxH;
    const right = (pixelX - this._pxW / 2) * scale;
    const down = (pixelY - this._pxH / 2) * scale / RISE;
    return { x: this.x + C * right + S * down, z: this.z - S * right + C * down };
  }

  pan(dx, dy) {
    if ((!dx && !dy) || !Number.isFinite(dx + dy)) return;
    const x = this.x, z = this.z;
    const next = this.ground(this._pxW / 2 + dx, this._pxH / 2 + dy);
    this.x = next.x;
    this.z = next.z;
    this._bound(this);
    // Drag directly, interrupting a focus flight. If the lens is still
    // zooming, shift its endpoint by the same number of screen pixels.
    const goal = this._goal;
    if (this._zooming) {
      goal.x += (this.x - x) * goal.height / this.height;
      goal.z += (this.z - z) * goal.height / this.height;
    } else {
      goal.x = this.x;
      goal.z = this.z;
    }
    this._bound(goal);
    this._sync();
  }

  focus(x, z, instant = false) {
    if (!Number.isFinite(x + z)) return;
    this._zooming = false;
    this._goal.x = x;
    this._goal.z = z;
    this._bound(this._goal);
    if (instant) {
      this.x = x;
      this.z = z;
      this._bound(this);
      this._sync();
    }
  }

  zoom(factor, x = this._pxW / 2, y = this._pxH / 2) {
    if (!(factor > 0 && Number.isFinite(factor + x + y))) return;
    const goal = this._goal;
    const height = clamp(goal.height * factor, this._min, this._max);
    if (height === goal.height) return;
    // Compound successive wheel ticks, but sample a moved cursor against the
    // visible frame. The ground offset of a pixel is linear in frustum height.
    const anchor = this.ground(x, y);
    const shift = 1 - height / this.height;
    goal.x = this.x + (anchor.x - this.x) * shift;
    goal.z = this.z + (anchor.z - this.z) * shift;
    goal.height = height;
    this._bound(goal);
    this._zooming = true;
  }

  update(dt) {
    if (!(dt > 0 && Number.isFinite(dt))) return;
    const goal = this._goal;
    const dx = goal.x - this.x, dz = goal.z - this.z, dh = goal.height - this.height;
    if (!dx && !dz && !dh) return;
    // A shared exponential step for all three axes preserves cursor anchoring
    // throughout the transition, independently of the display refresh rate.
    const decay = Math.exp(-(this._zooming ? 19 : 14) * dt);
    if (Math.max(Math.abs(dx), Math.abs(dz), Math.abs(dh)) * decay < .00001) {
      this.restore(goal);
      return;
    }
    this.x = goal.x - dx * decay;
    this.z = goal.z - dz * decay;
    this.height = goal.height - dh * decay;
    this._bound(this);
    this._sync();
  }

  restore({ x, z, height }) {
    if (!Number.isFinite(x + z + height)) return;
    this.x = x;
    this.z = z;
    this.height = height;
    this._bound(this);
    Object.assign(this._goal, { x: this.x, z: this.z, height: this.height });
    this._zooming = false;
    this._sync();
  }
}
