import test from 'node:test';
import assert from 'node:assert/strict';
import { Plane, Raycaster, Vector2, Vector3 } from 'three';
import { CameraRig } from '../../src/game/camera.js';
import { createMap } from '../../src/game/maps.js';

const map = { w: 128, h: 96, camera: { x: 64, z: 48 } };
const viewports = [[1600, 900], [390, 844], [1024, 768], [2560, 1080], [320, 930]];
const plane = new Plane(new Vector3(0, 1, 0), 0);

function near(value, expected, eps = 1e-8) {
  assert.ok(Math.abs(value - expected) < eps, value + ' should be close to ' + expected);
}

function sameGround(actual, expected) {
  near(actual.x, expected.x);
  near(actual.z, expected.z);
}

function checkProjection(rig, width, height) {
  const ray = new Raycaster();
  assert.equal(rig.camera.isOrthographicCamera, true);
  sameGround(rig.ground(width / 2, height / 2), rig);
  for (const [x, y] of [[0,0], [width,height], [0,height], [width,0], [width * .37,height * .63]]) {
    const world = rig.ground(x, y);
    const pixel = rig.project(world.x, world.z);
    near(pixel.x, x);
    near(pixel.y, y);
    ray.setFromCamera(new Vector2(2*x/width - 1, 1 - 2*y/height), rig.camera);
    sameGround(world, ray.ray.intersectPlane(plane, new Vector3()));
    for (const lift of [0, 1.75, 6]) {
      const raised = rig.project(world.x, world.z, lift);
      const ndc = new Vector3(world.x, lift, world.z).project(rig.camera);
      near(raised.x, width * (ndc.x + 1) / 2);
      near(raised.y, height * (1 - ndc.y) / 2);
      assert.ok(Math.abs(ndc.z) < 1);
    }
  }
}

test('focus, restore and resize immediately keep Three, cursor picking and overlays aligned', () => {
  const rig = new CameraRig(map, 1600, 900);
  sameGround(rig, map.camera);
  near(rig.height, 28);
  for (const [w, h] of viewports) {
    rig.resize(w, h);
    assert.ok(rig.height * (w/h) >= 34 - 1e-9);
    checkProjection(rig, w, h);
    rig.focus(48, 56, true);
    sameGround(rig, { x:48, z:56 });
    checkProjection(rig, w, h);
    const saved = { x: rig.x, z: rig.z, height: rig.height };
    rig.zoom(1.12, w * .4, h * .3);
    rig.update(.03);
    rig.restore(saved);
    rig.update(1);
    sameGround(rig, saved);
    near(rig.height, saved.height);
    checkProjection(rig, w, h);
  }
});

test('pan follows screen pixels and interrupts a focus flight without drift', () => {
  const rig = new CameraRig(map, 1200, 800);
  rig.focus(90, 36);
  rig.update(.04);
  assert.ok(rig.x > 64 && rig.x < 90);
  const dest = rig.ground(600 + 170, 400 - 38);
  rig.pan(170, -38);
  sameGround(rig, dest);
  checkProjection(rig, 1200, 800);
  rig.update(3);
  sameGround(rig, dest);
});

test('moving the cursor between wheel ticks or dragging mid-zoom preserves the anchor', () => {
  const rig = new CameraRig(map, 1440, 880);
  const first = rig.ground(121, 689);
  rig.zoom(.86, 121, 689);
  rig.update(.018);
  sameGround(rig.ground(121, 689), first);
  const second = rig.ground(1096, 258);
  rig.zoom(.91, 1096, 258);
  rig.update(.021);
  sameGround(rig.ground(1096, 258), second);
  rig.pan(30, 46);
  for (let i = 0; i < 120; i++) {
    rig.update(1/90);
    sameGround(rig.ground(1066, 212), second);
  }
  near(rig.height, 28 * .86 * .91);
});

test('focus and cursor zoom use elapsed seconds independently of frame rate', () => {
  function sample(frames) {
    const rig = new CameraRig(map, 1600, 900);
    rig.focus(104, 25);
    for (let i=0; i<frames; i++) rig.update(.15/frames);
    rig.zoom(1.12, 593, 108);
    for (let i=0; i<frames; i++) rig.update(.12/frames);
    return rig;
  }
  const a = sample(1), b = sample(24);
  sameGround(a, b);
  near(a.height, b.height);
  a.update(2);
  near(a.height, 28 * 1.12);
});

test('every corner remains reachable at either zoom stop, including on narrow screens', () => {
  for (const [w,h] of viewports) {
    const rig = new CameraRig(map, w, h);
    for (const factor of [1e-4,1e4]) {
      rig.zoom(factor);
      rig.update(2);
      if (w / h > 1.2) near(rig.height, factor > 1 ? 56 : 18);
      for (const x of [0,map.w]) for (const z of [0,map.h]) {
        rig.focus(x ? 10000 : -10000, z ? 10000 : -10000, true);
        const px = rig.project(x,z);
        assert.ok(px.x > .16*w && px.x < .84*w && px.y > .16*h && px.y < .84*h);
        assert.ok(rig.x > 0 && rig.x < map.w && rig.z > 0 && rig.z < map.h);
        checkProjection(rig, w, h);
      }
    }
  }
});

test('hidden and invalid transient canvas dimensions do not poison a saved view', () => {
  const rig = new CameraRig(map, 0, 0);
  rig.resize(1440, 900);
  const saved = {x: 56, z: 34, height: 32};
  rig.restore(saved);
  rig.resize(0, 0);
  rig.focus(Infinity, NaN);
  rig.zoom(-1);
  rig.pan(0, NaN);
  rig.update(.016);
  sameGround(rig, saved);
  near(rig.height, saved.height);
  checkProjection(rig, 1440, 900);
});

test('mission starts show the HQ and construction site, and every objective is reachable', () => {
  for (let id = 1; id <= 4; id++) {
    const mission = createMap(id);
    for (const [width, height] of viewports) {
      const rig = new CameraRig(mission, width, height);
      const assertVisible = point => {
        const px = rig.project(point.x, point.z);
        assert.ok(px.x >= 0 && px.x <= width && px.y >= 0 && px.y <= height,
          'Mission ' + id + ', ' + width + 'px, ' + JSON.stringify(point));
        sameGround(rig.ground(px.x, px.y), point);
      };
      assertVisible(mission.home);
      assertVisible(mission.suggested);
      rig.zoom(10);
      rig.update(2);
      for (const point of [...mission.spawns, ...mission.veins, ...mission.sites]) {
        rig.focus(point.x, point.z, true);
        assertVisible(point);
      }
    }
  }
});
