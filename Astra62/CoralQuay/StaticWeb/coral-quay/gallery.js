(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const stage = byId("stage");
  const canvas = byId("world");
  const poster = byId("render-image");
  const modeButton = byId("mode-button");
  const feedback = byId("feedback");
  const cards = Array.from(document.querySelectorAll("[data-view]"));
  const viewIds = cards.map((card) => card.dataset.view);
  const imageDescriptions = {
    overview: "청록빛 수로와 시계탑, 파스텔 건물이 한눈에 보이는 코럴 키의 전경",
    market: "줄무늬 차양을 단 가게와 부채꼴 장식 건물이 들어선 시장 거리",
    harbor: "시계탑 앞 산책로와 작은 배, 아치형 다리가 보이는 항구"
  };

  let selectedView = "overview";
  let phase = "render";
  let intent = 0;
  let viewer;
  let pendingViewer;
  let pendingLibrary;
  let localFiles;
  let contextLost = false;
  let backgroundColor = 0xdce6df;

  function setPhase(next) {
    phase = next;
    const live = next === "live";
    const loading = next === "loading";
    stage.classList.toggle("is-live", live);
    poster.hidden = live;
    canvas.hidden = !live;
    byId("stage-tools").hidden = !live;
    byId("loading-note").hidden = !loading;
    byId("caption-medium").textContent = live ? "3D 탐색" : "Blender 렌더";
    byId("mode-icon").setAttribute("href", next === "render" ? "#i-cube" : "#i-image");
    byId("mode-label").textContent = live ? "렌더로 보기" : loading ? "불러오기 취소" : "3D로 둘러보기";
    modeButton.setAttribute("aria-pressed", String(live));
    stage.setAttribute("aria-busy", String(loading));
    viewer?.setActive(live);
  }

  function selectView(id) {
    const card = cards.find((entry) => entry.dataset.view === id);
    if (!card) return;
    selectedView = id;
    for (const entry of cards) {
      if (entry === card) entry.setAttribute("aria-current", "true");
      else entry.removeAttribute("aria-current");
    }
    const destination = card.getAttribute("href");
    if (poster.getAttribute("src") !== destination) poster.src = destination;
    poster.alt = imageDescriptions[id];
    byId("caption-title").textContent = card.querySelector(".view-label").textContent;
    viewer?.applyPreset(id);
  }

  for (const card of cards) {
    card.addEventListener("click", (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      selectView(card.dataset.view);
    });
  }

  // The overview plate shows the studio backdrop. Close-ups may fill a corner with buildings.
  const overviewImage = cards.find((card) => card.dataset.view === "overview").querySelector("img");
  function sampleBackdrop() {
    if (!overviewImage.naturalWidth) return;
    try {
      const swatch = document.createElement("canvas");
      swatch.width = swatch.height = 1;
      const ctx = swatch.getContext("2d");
      ctx.drawImage(overviewImage, 0, 0, 1, 1, 0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      if (a < 200) return;
      backgroundColor = (r << 16) | (g << 8) | b;
      stage.style.setProperty("--stage-color", "rgb(" + [r, g, b].join(",") + ")");
      viewer?.setBackdrop(backgroundColor);
    } catch {
      // Some browsers isolate the pixels of local file:// images.
    }
  }
  overviewImage.addEventListener("load", sampleBackdrop);
  if (overviewImage.complete) sampleBackdrop();

  function loadLibrary() {
    if (window.QuayThree) return Promise.resolve(window.QuayThree);
    if (pendingLibrary) return pendingLibrary;
    pendingLibrary = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const failed = () => {
        script.remove();
        pendingLibrary = undefined;
        reject(new Error("3D 라이브러리를 열 수 없습니다. assets 폴더를 확인하세요."));
      };
      script.src = "./assets/three-r180.min.js";
      script.onload = () => window.QuayThree ? resolve(window.QuayThree) : failed();
      script.onerror = failed;
      document.head.appendChild(script);
    });
    return pendingLibrary;
  }

  async function readPresets(files) {
    try {
      let data;
      if (files) {
        data = JSON.parse(await files.cameras.text());
      } else {
        const response = await fetch("./assets/cameras.json");
        if (!response.ok) throw new Error("Camera manifest " + response.status);
        data = await response.json();
      }
      const isVector = (value) => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
      for (const id of viewIds) {
        const preset = data[id];
        if (!preset || !isVector(preset.target) || !isVector(preset.offset) ||
            !preset.offset.some((component) => component !== 0) ||
            !Number.isFinite(preset.width) || preset.width <= 0) throw new Error("Invalid camera " + id);
      }
      return data;
    } catch {
      throw new Error("시점 파일을 읽을 수 없습니다. assets/cameras.json을 확인하세요.");
    }
  }

  function showProgress(event) {
    if (phase !== "loading" || !event.lengthComputable || !event.total) return;
    const percent = Math.min(100, Math.round(100 * event.loaded / event.total));
    byId("loading-label").textContent = percent < 100 ? "3D 모형을 여는 중 " + percent + "%" : "3D 장면을 준비하는 중";
  }

  async function buildViewer(files) {
    const [T, presets] = await Promise.all([loadLibrary(), readPresets(files)]);
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    } catch {
      throw new Error("이 브라우저에서 WebGL 2를 시작할 수 없습니다. 아래 시점에서 렌더를 둘러볼 수 있습니다.");
    }
    const loader = new T.GLTFLoader();
    let gltf;
    try {
      gltf = files
        ? await loader.parseAsync(await files.model.arrayBuffer(), "")
        : await loader.loadAsync("./assets/coral-quay.glb", showProgress);
    } catch {
      renderer.dispose();
      throw new Error("3D 모형을 열 수 없습니다. assets/coral-quay.glb를 확인하세요.");
    }

    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1600);
    const controls = new T.OrbitControls(camera, canvas);
    controls.enabled = false;
    controls.enableDamping = false;
    controls.rotateSpeed = 0.78;
    controls.panSpeed = 0.9;
    controls.zoomSpeed = 0.95;
    controls.minZoom = 0.45;
    controls.maxZoom = 8;
    controls.minPolarAngle = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.cursor.set(1, 5, 0);
    controls.maxTargetRadius = 120;

    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(backgroundColor, 1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;

    const sky = new T.HemisphereLight(0xfff9eb, 0xd2e0d2, 1.75);
    const sun = new T.DirectionalLight(0xffe6c3, 2.35);
    sun.position.set(-62, 99, 55);
    sun.target.position.set(1, 2, 0);
    sun.castShadow = true;
    const shadowSize = Math.min(renderer.capabilities.maxTextureSize, 2048);
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    Object.assign(sun.shadow.camera, { left: -82, right: 82, top: 75, bottom: -75, near: 1, far: 280 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = 0.035;
    sun.shadow.bias = -0.00012;
    scene.add(sky, sun, sun.target, gltf.scene);
    gltf.scene.traverse((object) => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.castShadow = materials.some((material) => !material.transparent || material.alphaTest > 0);
      object.receiveShadow = true;
    });

    let currentPreset = presets.overview;
    let active = false;
    let frame = 0;
    let previousWidth = 0;
    let previousHeight = 0;
    let previousRatio = 0;

    function drawSoon() {
      if (!active || frame || document.hidden || contextLost) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (active && !document.hidden && !contextLost) renderer.render(scene, camera);
      });
    }

    function sizeProjection() {
      const width = Math.max(1, stage.clientWidth);
      const height = Math.max(1, stage.clientHeight);
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2600000 / (width * height)));
      if (width !== previousWidth || height !== previousHeight || ratio !== previousRatio) {
        renderer.setDrawingBufferSize(width, height, ratio);
        previousWidth = width;
        previousHeight = height;
        previousRatio = ratio;
      }
      const aspect = width / height;
      // The exported width is the full horizontal field at the Blender plate's 16:10 aspect.
      // Preserve the entire plate on taller and wider screens, including an immersive phone view.
      const halfWidth = currentPreset.width * Math.max(1, aspect / 1.6) / 2;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfWidth / aspect;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      drawSoon();
    }

    function applyPreset(id) {
      currentPreset = presets[id];
      controls.target.fromArray(currentPreset.target);
      camera.position.fromArray(currentPreset.offset).add(controls.target);
      camera.zoom = 1;
      sizeProjection();
      controls.update();
      drawSoon();
    }

    function zoom(factor) {
      camera.zoom = Math.max(controls.minZoom, Math.min(controls.maxZoom, camera.zoom * factor));
      camera.updateProjectionMatrix();
      controls.update();
      drawSoon();
    }

    function moveByKey(key, pan) {
      const horizontal = key === "ArrowLeft" || key === "ArrowRight";
      const sign = key === "ArrowRight" || key === "ArrowUp" ? 1 : -1;
      if (pan) {
        const span = horizontal ? camera.right - camera.left : camera.top - camera.bottom;
        const delta = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, horizontal ? 0 : 1);
        delta.multiplyScalar(sign * span * 0.055 / camera.zoom);
        controls.target.add(delta);
        camera.position.add(delta);
      } else {
        const offset = camera.position.clone().sub(controls.target);
        const spherical = new T.Spherical().setFromVector3(offset);
        if (horizontal) spherical.theta += sign * Math.PI / 24;
        else spherical.phi = Math.max(controls.minPolarAngle, Math.min(controls.maxPolarAngle, spherical.phi - sign * Math.PI / 32));
        camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
      }
      controls.update();
      drawSoon();
    }

    controls.addEventListener("change", drawSoon);
    const resizeObserver = new ResizeObserver(() => {
      if (active) sizeProjection();
    });
    resizeObserver.observe(stage);
    document.addEventListener("visibilitychange", drawSoon);

    return {
      applyPreset, zoom, moveByKey,
      setActive(value) {
        active = value;
        controls.enabled = value;
        if (value) sizeProjection();
        else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      setBackdrop(color) {
        renderer.setClearColor(color, 1);
        drawSoon();
      },
      restoreContext() {
        renderer.shadowMap.needsUpdate = true;
        drawSoon();
      }
    };
  }

  function showRender(message = "") {
    intent++;
    setPhase("render");
    feedback.textContent = message;
  }

  async function enter3D() {
    if (contextLost) {
      showRender("그래픽 연결이 끊겼습니다. 잠시 후 다시 열어 주세요.");
      return;
    }
    const request = ++intent;
    feedback.textContent = "";
    byId("loading-label").textContent = "3D 모형을 여는 중";
    setPhase("loading");
    try {
      if (!viewer) {
        if (!pendingViewer) {
          pendingViewer = buildViewer(localFiles).then((ready) => {
            viewer = ready;
          }).finally(() => { pendingViewer = undefined; });
        }
        await pendingViewer;
      }
      if (request !== intent) return;
      setPhase("live");
      viewer.applyPreset(selectedView);
      canvas.focus({ preventScroll: true });
    } catch (error) {
      if (request !== intent) return;
      if (location.protocol === "file:") localFiles = undefined;
      showRender(error.message || "3D 모형을 열 수 없습니다. 렌더를 계속 볼 수 있습니다.");
    }
  }

  modeButton.addEventListener("click", () => {
    if (phase !== "render") {
      showRender();
    } else if (location.protocol === "file:" && !localFiles && !viewer) {
      byId("file-dialog").showModal();
    } else {
      enter3D();
    }
  });
  byId("file-form").addEventListener("submit", (event) => {
    event.preventDefault();
    localFiles = { model: byId("model-file").files[0], cameras: byId("camera-file").files[0] };
    byId("file-dialog").close();
    enter3D();
  });
  byId("zoom-in").addEventListener("click", () => viewer?.zoom(1.25));
  byId("zoom-out").addEventListener("click", () => viewer?.zoom(0.8));
  byId("reset").addEventListener("click", () => viewer?.applyPreset(selectedView));
  byId("help").addEventListener("click", () => byId("help-dialog").showModal());
  for (const button of document.querySelectorAll("[data-close]")) {
    button.addEventListener("click", () => button.closest("dialog").close());
  }

  canvas.addEventListener("keydown", (event) => {
    if (!viewer || phase !== "live" || event.altKey || event.metaKey || event.ctrlKey) return;
    const key = event.key;
    if (key.startsWith("Arrow")) viewer.moveByKey(key, event.shiftKey);
    else if (key === "+" || key === "=") viewer.zoom(1.15);
    else if (key === "-" || key === "_") viewer.zoom(1 / 1.15);
    else if (key.toLowerCase() === "r") viewer.applyPreset(selectedView);
    else if (["1", "2", "3"].includes(key)) selectView(viewIds[Number(key) - 1]);
    else return;
    event.preventDefault();
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    showRender("그래픽 연결이 끊겨 렌더를 표시합니다.");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    viewer?.restoreContext();
    feedback.textContent = "그래픽 연결이 복원되었습니다. 3D를 다시 열 수 있습니다.";
  });

  function updateExpandedButton() {
    const expanded = document.fullscreenElement === stage || stage.classList.contains("is-expanded");
    const label = expanded ? "원래 화면으로" : "화면 크게 보기";
    byId("expand-icon").setAttribute("href", expanded ? "#i-collapse" : "#i-expand");
    byId("expand").title = label;
    byId("expand").setAttribute("aria-label", label);
  }
  function fallbackExpanded(value) {
    stage.classList.toggle("is-expanded", value);
    document.body.classList.toggle("has-expanded", value);
    for (const outside of document.querySelectorAll(".masthead, .views, .plate-caption")) outside.inert = value;
    updateExpandedButton();
  }
  byId("expand").addEventListener("click", async () => {
    if (document.fullscreenElement === stage) {
      await document.exitFullscreen();
      return;
    }
    if (stage.classList.contains("is-expanded")) {
      fallbackExpanded(false);
      return;
    }
    if (stage.requestFullscreen && document.fullscreenEnabled) {
      try {
        await stage.requestFullscreen();
        return;
      } catch {
        // Embedded viewers and some mobile browsers restrict native full-screen requests.
      }
    }
    fallbackExpanded(true);
  });
  document.addEventListener("fullscreenchange", updateExpandedButton);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && stage.classList.contains("is-expanded") && !document.querySelector("dialog[open]")) {
      fallbackExpanded(false);
      byId("expand").focus();
    }
  });
  modeButton.hidden = false;
  byId("expand").hidden = false;
})();
