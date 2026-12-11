/* Port Azure. Classic scripts and embedded glTF resources keep file:// opening offline. */
(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const canvas = byId("scene");
  const poster = byId("poster");
  const guide = byId("guide");
  const playback = byId("playback");
  const fullscreen = byId("fullscreen");
  const pan = byId("pan");
  const views = Array.from(document.querySelectorAll("[data-view]"));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = matchMedia("(pointer: coarse)").matches;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  let active = "market";
  let playing = !reduceMotion.matches;
  let panning = false;
  let tour;
  let lost = false;

  function choose(view) {
    active = view.dataset.view;
    for (const button of views) button.setAttribute("aria-pressed", button === view);
    if (document.body.dataset.state !== "ready") {
      poster.classList.toggle("overview", active === "overview");
      poster.alt = "포트 아주르 " + view.textContent.trim();
      poster.src = "assets/" + active + ".webp";
    }
    tour?.travel(active);
  }

  function setPlaying(state) {
    playing = state;
    const label = state ? "일시 정지" : "재생";
    byId("pause-icon").style.display = state ? "" : "none";
    byId("play-icon").style.display = state ? "none" : "";
    playback.querySelector("span").textContent = label;
    playback.setAttribute("aria-label", label);
    tour?.wake();
  }

  function togglePan() {
    panning = !panning;
    pan.setAttribute("aria-pressed", panning);
    pan.dataset.tip = (panning ? "드래그로 회전" : "드래그로 이동") + " (M)";
    canvas.classList.toggle("pan", panning);
    tour?.mode();
  }

  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function updateFullscreen() {
    const full = isFull();
    const label = full ? "전체 화면 종료" : "전체 화면";
    byId("expand").style.display = full ? "none" : "";
    byId("shrink").style.display = full ? "" : "none";
    fullscreen.setAttribute("aria-label", label);
    fullscreen.dataset.tip = label + " (F)";
  }
  function showFullscreen(enabled) {
    fullscreen.hidden = byId("fs-guide").hidden = !enabled;
  }
  async function toggleFullscreen() {
    if (fullscreen.hidden) return;
    try {
      if (isFull()) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        const root = document.documentElement;
        await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      }
    } catch (error) {
      console.warn("Fullscreen is unavailable", error);
      showFullscreen(false);
    }
  }

  for (const button of views) button.onclick = () => choose(button);
  byId("viewer").addEventListener("click", event => {
    // After a mouse/touch action, Space controls the animation again. A button
    // reached with Tab keeps its native activation and focus behavior.
    const button = event.target.closest("button");
    if (button && event.detail && !guide.open) button.blur();
  });
  const hashView = views.find(view => view.dataset.view === location.hash.slice(1));
  if (hashView) choose(hashView);
  setPlaying(playing);
  showFullscreen(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  document.addEventListener("fullscreenchange", updateFullscreen);
  document.addEventListener("webkitfullscreenchange", updateFullscreen);
  fullscreen.onclick = toggleFullscreen;
  playback.onclick = () => setPlaying(!playing);
  byId("plus").onclick = () => tour?.zoom(1.25);
  byId("minus").onclick = () => tour?.zoom(0.8);
  byId("reset").onclick = () => tour?.travel(active);
  pan.onclick = togglePan;
  byId("retry").onclick = () => location.reload();
  byId("help").onclick = () => guide.showModal();
  guide.onclose = () => tour?.wake();
  guide.onclick = event => {
    const rect = guide.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) guide.close();
  };
  reduceMotion.addEventListener("change", event => {
    if (event.matches) setPlaying(false);
    tour?.mode();
  });
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === "h" || key === "?") {
      if (!event.repeat) guide.open ? guide.close() : guide.showModal();
    } else if (guide.open) {
      return;
    } else if (/^[1-4]$/.test(key)) {
      if (!event.repeat) choose(views[Number(key) - 1]);
    } else if (key === "f") {
      if (!event.repeat) toggleFullscreen();
    } else if (document.body.dataset.state === "fallback") {
      return;
    } else if (event.code === "Space" || key === " ") {
      // Preserve native Space activation when keyboard-tabbing through the toolbar.
      if (event.target.matches("button:focus-visible")) return;
      if (!event.repeat) setPlaying(!playing);
    } else if (key === "=" || key === "+") {
      tour?.zoom(1.25);
    } else if (key === "-" || key === "_") {
      tour?.zoom(0.8);
    } else if (key === "r") {
      if (!event.repeat) tour?.travel(active);
    } else if (key === "m") {
      if (!event.repeat) togglePan();
    } else if (key.startsWith("arrow")) {
      tour?.rotate(key);
    } else return;
    event.preventDefault();
  });

  function fallback(error) {
    console.warn("Port Azure is displaying the four rendered views.", error);
    tour?.stop();
    tour = undefined;
    document.body.dataset.state = "fallback";
    byId("message").textContent = "3D를 열 수 없어 렌더 이미지로 표시합니다.";
    byId("retry").hidden = false;
    choose(views.find(view => view.dataset.view === active));
  }
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    lost = true;
    fallback("WebGL context lost");
  });

  async function request(path, kind) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(path + " / HTTP " + response.status);
    return response[kind]();
  }
  async function assets() {
    if (location.protocol !== "file:") {
      return Promise.all([
        request("assets/views.json", "json"),
        request("assets/port-azure.glb", "arrayBuffer")
      ]);
    }
    // Browsers block local file fetches. Only this path loads the compressed mirror.
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "assets/offline.js";
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => reject(new Error("Cannot open assets/offline.js"));
      document.head.append(script);
    });
    const {views: stops, gzip} = window.PortAzureLocal;
    window.PortAzureLocal = undefined;
    let bytes;
    if (Uint8Array.fromBase64) {
      bytes = Uint8Array.fromBase64(gzip);
    } else {
      const binary = atob(gzip);
      bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; ++i) bytes[i] = binary.charCodeAt(i);
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return [stops, await new Response(stream).arrayBuffer()];
  }

  // A faint sky reflection on the blue glass and the pools approximates
  // indirect daylight. The small wave offsets use the animation clock so
  // stopping the city also freezes the surface at exactly the same instant.
  function finishSurface(material, clock) {
    if (material.name === "glazing") {
      material.emissive.setRGB(.013, .064, .119);
    }
    if (material.name === "pool" || material.name === "water") {
      material.color.setRGB(.98, .96, .97);
      material.emissive.setRGB(.044, .035, .03);
      material.onBeforeCompile = shader => {
        shader.uniforms.tide = clock;
        shader.fragmentShader = "uniform float tide;\n" + shader.fragmentShader.replace(
          "#include <map_fragment>",
          `vec2 wave = vec2(
            sin(vMapUv.x * 11. + vMapUv.y * 39. + tide * 1.4),
            sin(vMapUv.x * 26. - vMapUv.y * 15. - tide * 1.7)
          );
          diffuseColor *= texture2D(map, vMapUv + wave * vec2(.005, .003));`
        );
      };
    }
  }

  function lightModel(T, renderer, scene, model, bounds, clock) {
    const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), coarse ? 4 : 8);
    model.traverse(node => {
      if (node.isLight) node.visible = false;
      if (!node.isMesh) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        if (material.map) {
          material.map.anisotropy = aniso;
          finishSurface(material, clock);
        }
      }
      node.castShadow = materials.some(m => !m.transparent || m.alphaTest > 0);
      node.receiveShadow = true;
      // Rigid parts carried on moving bones can travel far outside the rest-pose box.
      if (node.isSkinnedMesh || node.morphTargetInfluences) node.frustumCulled = false;
    });

    const center = bounds.getCenter(new T.Vector3());
    const span = bounds.getSize(new T.Vector3()).length();
    const sky = new T.HemisphereLight(0xe3efff, 0xffe3d5, 1.92);
    const bounce = new T.DirectionalLight(0xdaebff, .56);
    bounce.position.set(80, 30, -16);
    const sun = new T.DirectionalLight(0xfff3df, 2.29);
    sun.target.position.copy(center);
    sun.position.set(-46, 96, 65).setLength(span).add(center);
    sun.castShadow = true;
    scene.add(sky, sun, sun.target, bounce);

    const shadow = sun.shadow;
    const cam = shadow.camera;
    cam.position.copy(sun.position);
    cam.lookAt(center);
    cam.updateMatrixWorld();
    const box = bounds.clone().applyMatrix4(cam.matrixWorldInverse).expandByScalar(span * 0.025);
    Object.assign(cam, {
      left: box.min.x, right: box.max.x, bottom: box.min.y, top: box.max.y,
      near: -box.max.z, far: -box.min.z
    });
    cam.updateProjectionMatrix();
    const pixels = Math.min(renderer.capabilities.maxTextureSize, coarse ? 2048 : 4096);
    shadow.mapSize.set(pixels, pixels);
    shadow.normalBias = 0.78 * span / pixels;
    shadow.bias = -0.000032;
    shadow.radius = coarse ? 1.4 : 2;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }

  // A translucent, analytic shadow follows the rounded footprint of the lowest
  // enamel layer, including its half-metre offset after Blender's Y-up export.
  function groundShadow(T, scene) {
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `
        varying vec2 local;
        void main() {
          local = vec2(position.x, -position.y);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
      fragmentShader: `
        varying vec2 local;
        float distanceToBase(vec2 pt) {
          vec2 outside = abs(pt) - vec2(60.8, 47.3);
          return max(0., length(max(outside, 0.)) - 3.3);
        }
        void main() {
          float contact = distanceToBase(local);
          float spread = distanceToBase(local - vec2(1.7, -2.35));
          float opacity = 0.22 * exp(-contact * 0.7) + 0.17 * exp(-spread * spread * 0.011);
          gl_FragColor = vec4(0.023, 0.077, 0.16, opacity);
        }`
    });
    const shadow = new T.Mesh(new T.PlaneGeometry(194, 168), material);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -2.57, -.5);
    shadow.renderOrder = -1;
    scene.add(shadow);
  }

  // A single screen pass gives the small architectural details contact shadows.
  // Orthographic depth is linear, so opposite taps cancel out on flat surfaces.
  function compositor(T, renderer, camera, span) {
    const target = new T.WebGLRenderTarget(1, 1, {
      samples: Math.min(renderer.capabilities.maxSamples, 4),
      depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
      colorSpace: T.SRGBColorSpace
    });
    const uniforms = {
      colour: { value: target.texture },
      zBuffer: { value: target.depthTexture },
      stepUV: { value: new T.Vector2() },
      zScale: { value: 1 }
    };
    const material = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms,
      vertexShader: `
        varying vec2 st;
        void main() {
          st = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }`,
      fragmentShader: `
        uniform sampler2D colour, zBuffer;
        uniform vec2 stepUV;
        uniform float zScale;
        varying vec2 st;
        float contact(float z, vec2 delta) {
          float a = (z - texture2D(zBuffer, st + delta).x) * zScale;
          float b = (z - texture2D(zBuffer, st - delta).x) * zScale;
          float slope = smoothstep(0.015, 0.16, a + b);
          float edge = smoothstep(0.02, 0.15, max(a, b));
          return slope * edge * (1.0 - smoothstep(0.5, 1.5, max(a, b)));
        }
        void main() {
          vec4 sampleCol = texture2D(colour, st);
          vec3 sky = mix(vec3(0.831, 0.843, 0.947), vec3(0.552, 0.739, 0.852), st.y);
          float z = texture2D(zBuffer, st).x;
          float ao = 0.0;
          if (z < 1.0) {
            float angle = 3.14159 * fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
            vec2 axis = vec2(cos(angle), sin(angle));
            mat2 taps = mat2(axis * stepUV, vec2(-axis.y, axis.x) * stepUV);
            ao += contact(z, taps * vec2(0.12,  0.08));
            ao += contact(z, taps * vec2(0.11, -0.20));
            ao += contact(z, taps * vec2(0.36, -0.05));
            ao += contact(z, taps * vec2(0.01,  0.44));
            ao += contact(z, taps * vec2(0.42,  0.37));
            ao += contact(z, taps * vec2(0.52, -0.42));
            ao += contact(z, taps * vec2(0.76,  0.15));
            ao += contact(z, taps * vec2(0.25,  0.93));
          }
          vec3 rgb = sampleCol.rgb * (1.0 - 0.042 * ao);
          gl_FragColor = vec4(rgb + sky * (1.0 - sampleCol.a), 1.);
          #include <colorspace_fragment>
        }`
    });
    const pass = new T.Scene();
    const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
    plane.frustumCulled = false;
    pass.add(plane);
    renderer.setClearColor(0x000000, 0);
    return {
      resize() {
        target.setSize(canvas.width, canvas.height);
      },
      render(scene) {
        const unitsPerPixel = (camera.right - camera.left) / camera.zoom / canvas.width;
        const radius = clamp(0.008 * span / unitsPerPixel, 3, 22);
        uniforms.stepUV.value.set(radius / canvas.width, radius / canvas.height);
        uniforms.zScale.value = (camera.far - camera.near) / (radius * unitsPerPixel);
        renderer.setRenderTarget(target);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(pass, camera);
      }
    };
  }

  function createTour(T, renderer, model, stops) {
    const scene = new T.Scene();
    scene.add(model.scene);
    const mixer = new T.AnimationMixer(model.scene);
    for (const clip of model.animations) mixer.clipAction(clip).play();
    mixer.update(0);
    model.scene.updateMatrixWorld(true);

    const bounds = new T.Box3().setFromObject(model.scene);
    const span = bounds.getSize(new T.Vector3()).length();
    const basis = stops.overview.width;
    if (!(span > 0 && basis > 0)) throw new Error("Invalid bounds or camera width");
    const clock = {value: 0};
    lightModel(T, renderer, scene, model.scene, bounds, clock);
    groundShadow(T, scene);
    const position = view => new T.Vector3().fromArray(view.offset);
    const distance = Math.max(...Object.values(stops).map(view => position(view).length()));
    const camera = new T.OrthographicCamera(-basis / 2, basis / 2, 1, -1, .001, distance + span * 2);
    const controls = new T.OrbitControls(camera, canvas);
    const pipeline = compositor(T, renderer, camera, span);
    controls.cursor.copy(bounds.getCenter(new T.Vector3()));
    controls.maxTargetRadius = span * .54;
    controls.minPolarAngle = .025;
    controls.maxPolarAngle = 1.39;
    controls.rotateSpeed = .53;
    controls.panSpeed = 1;
    controls.dampingFactor = .17;
    controls.zoomSpeed = .88;
    controls.zoomToCursor = true;

    let preset = active;
    let aspect = 0;
    let overviewScale = 1;
    let overviewLift = 0;
    let tween = null;
    let visible = true;
    let stopped = false;
    let nextFrame = 0;
    let last = 0;
    let lastShadow = 0;
    let quality = 1;
    let sampleStart = 0;
    let sampleFrames = 0;
    let dirty = true;

    function mode() {
      controls.enableDamping = !reduceMotion.matches;
      controls.mouseButtons.LEFT = panning ? T.MOUSE.PAN : T.MOUSE.ROTATE;
      controls.touches.ONE = panning ? T.TOUCH.PAN : T.TOUCH.ROTATE;
      controls.touches.TWO = T.TOUCH.DOLLY_PAN;
    }
    function presetZoom(key) {
      // Fit the full diorama, but let a portrait screen crop the sides of a detail view.
      const ratio = aspect / 1.6;
      const scale = key === "overview" ? overviewScale : clamp(Math.pow(ratio, .72), .34, 1.55);
      return basis / (stops[key].width * scale);
    }
    function presetTarget(key) {
      const target = new T.Vector3().fromArray(stops[key].target);
      if (key === "overview" && overviewLift > 0) {
        const axis = position(stops.overview).normalize();
        const up = new T.Vector3(0, 1, 0).projectOnPlane(axis).normalize();
        target.addScaledVector(up, -overviewLift);
      }
      return target;
    }
    function configurePixels() {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const budget = coarse ? 1650000 : 3600000;
      const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h))) * quality;
      renderer.setSize(Math.max(1, Math.round(w * ratio)), Math.max(1, Math.round(h * ratio)), false);
      pipeline.resize();
    }
    function resize() {
      const zoomRatio = aspect ? camera.zoom / presetZoom(preset) : 1;
      const oldTarget = presetTarget(preset);
      aspect = Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight);
      // The reference overview spans 86% of the 16:10 image, with the front
      // corner 40% below its centre. Preserve a clear gap above the view rail.
      const height = Math.max(1, canvas.clientHeight);
      const floor = (document.querySelector(".views").getBoundingClientRect().top - 12) / height;
      overviewScale = Math.max(1, aspect / 1.6 * .865 / Math.max(.55, floor - .03));
      const lift = clamp(.5 + .4 * aspect / 1.6 / overviewScale - floor, 0, .13);
      overviewLift = lift * basis * overviewScale / aspect;
      camera.top = basis / (2 * aspect);
      camera.bottom = -camera.top;
      controls.minZoom = presetZoom("overview") * .7;
      controls.maxZoom = Math.max(...Object.keys(stops).map(presetZoom)) * 3.5;
      camera.zoom = clamp(presetZoom(preset) * zoomRatio, controls.minZoom, controls.maxZoom);
      if (tween?.toPreset) {
        tween.zoom = presetZoom(preset);
        tween.target = presetTarget(preset);
      } else if (preset === "overview") {
        const shift = presetTarget(preset).sub(oldTarget);
        controls.target.add(shift);
        camera.position.add(shift);
      }
      camera.updateProjectionMatrix();
      configurePixels();
      wake();
    }
    function wake() {
      dirty = true;
      if (eligible() && !nextFrame) nextFrame = requestAnimationFrame(draw);
    }
    function eligible() {
      return !stopped && !lost && visible && !document.hidden && !guide.open;
    }
    function canPlay() {
      return playing && model.animations.length > 0 && document.hasFocus();
    }
    function changeVisibility() {
      last = 0;
      sampleStart = 0;
      wake();
    }
    function setPose(target, sphere, zoom) {
      controls.target.copy(target);
      camera.position.setFromSpherical(sphere).add(target);
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
      controls.update();
      wake();
    }
    function getOffset() {
      return new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    }
    function fly(target, to, zoom, duration, toPreset = false) {
      // Finish any previous drag before applying an absolute, shortest-arc camera move.
      controls.enableDamping = false;
      controls.update();
      mode();
      const from = getOffset();
      to.theta = from.theta + Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
      tween = null;
      if (reduceMotion.matches || duration === 0) {
        setPose(target, to, zoom);
        return;
      }
      tween = {
        start: performance.now(), duration, from, to, fromTarget: controls.target.clone(),
        target, fromZoom: camera.zoom, zoom, toPreset
      };
      wake();
    }
    function travel(key, duration = 830) {
      preset = key;
      const view = stops[key];
      fly(presetTarget(key), new T.Spherical().setFromVector3(position(view)),
          presetZoom(key), duration, true);
    }
    function zoom(scale) {
      const next = clamp((tween?.zoom || camera.zoom) * scale, controls.minZoom, controls.maxZoom);
      fly(controls.target.clone(), getOffset(), next, 180);
    }
    function rotate(key) {
      const offset = tween?.to.clone() || getOffset();
      if (key === "arrowleft") offset.theta -= .12;
      if (key === "arrowright") offset.theta += .12;
      if (key === "arrowup") offset.phi -= .1;
      if (key === "arrowdown") offset.phi += .1;
      offset.phi = clamp(offset.phi, controls.minPolarAngle, controls.maxPolarAngle);
      fly(controls.target.clone(), offset, camera.zoom, 150);
    }
    function advanceCamera(time) {
      const move = tween;
      if (!move) return controls.update();
      const progress = reduceMotion.matches ? 1 : clamp((time - move.start) / move.duration, 0, 1);
      const t = progress * progress * (3 - 2 * progress);
      const sphere = new T.Spherical();
      for (const prop of ["radius", "phi", "theta"]) {
        sphere[prop] = move.from[prop] + (move.to[prop] - move.from[prop]) * t;
      }
      const zoom = move.fromZoom * Math.pow(move.zoom / move.fromZoom, t);
      if (progress >= 1) tween = null;
      setPose(move.fromTarget.clone().lerp(move.target, t), sphere, zoom);
      return true;
    }

    function draw(time) {
      nextFrame = 0;
      if (!eligible()) return;
      const running = canPlay();
      if (!dirty && !tween && running && time - last < 15) {
        nextFrame = requestAnimationFrame(draw);
        return;
      }
      const dt = last ? clamp((time - last) / 1000, 0, .15) : 0;
      last = time;
      const moved = advanceCamera(time);
      if (running) {
        mixer.update(dt);
        clock.value = mixer.time % (20 * Math.PI);
        if (time - lastShadow > 38) {
          renderer.shadowMap.needsUpdate = true;
          lastShadow = time;
        }
        if (!sampleStart) {
          sampleStart = time;
          sampleFrames = 0;
        }
        ++sampleFrames;
        // Keep animation responsive on integrated GPUs or unusually large displays.
        if (time - sampleStart > 2800) {
          const fps = 1000 * sampleFrames / (time - sampleStart);
          if (fps < 22 && quality > .76) {
            quality = Math.max(.76, quality * .87);
            configurePixels();
          } else if (fps > 47 && quality < 1) {
            quality = Math.min(1, quality + .08);
            configurePixels();
          }
          sampleStart = 0;
        }
      } else {
        sampleStart = 0;
        if (quality < 1 && !playing) {
          quality = 1;
          configurePixels();
        }
      }
      if (dirty || running || moved) {
        dirty = false;
        pipeline.render(scene);
        if (document.body.dataset.state === "loading" && !lost) {
          document.body.dataset.state = "ready";
          byId("message").textContent = "도시 준비 완료";
        }
      }
      if (!nextFrame && (running || tween || moved)) nextFrame = requestAnimationFrame(draw);
      if (!nextFrame) last = 0;
    }

    mode();
    resize();
    travel(active, 0);
    controls.addEventListener("start", () => { tween = null; wake(); });
    controls.addEventListener("change", wake);
    window.addEventListener("resize", resize);
    window.addEventListener("focus", changeVisibility);
    window.addEventListener("blur", changeVisibility);
    document.addEventListener("visibilitychange", changeVisibility);
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      changeVisibility();
    });
    observer.observe(canvas);
    return {
      travel, zoom, rotate, mode, wake,
      stop() {
        stopped = true;
        cancelAnimationFrame(nextFrame);
        observer.disconnect();
        controls.dispose();
        window.removeEventListener("resize", resize);
        window.removeEventListener("focus", changeVisibility);
        window.removeEventListener("blur", changeVisibility);
        document.removeEventListener("visibilitychange", changeVisibility);
      }
    };
  }

  async function boot() {
    const T = window.Atlas3D;
    const renderer = new T.WebGLRenderer({canvas, powerPreference: "high-performance"});
    const [stops, data] = await assets();
    for (const view of views) {
      if (!stops[view.dataset.view]) throw new Error("Missing view " + view.dataset.view);
    }
    const model = await new T.GLTFLoader().parseAsync(data, "");
    if (!lost) tour = createTour(T, renderer, model, stops);
  }
  boot().catch(fallback);
})();
