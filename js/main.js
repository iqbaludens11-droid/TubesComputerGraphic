(function (app) {
  const DEFAULT_PHOTO_URL = './assets/FotoAnggota.png';

  function showError(message) {
    const banner = document.getElementById('error-banner');
    const msgEl = document.getElementById('error-message');
    if (banner && msgEl) {
      msgEl.textContent = message;
      banner.classList.remove('hidden');
    }
  }

  function hslToHex(h, s = 85, l = 78) {
    const color = new THREE.Color();
    color.setHSL(h / 360, s / 100, l / 100);
    return '#' + color.getHexString();
  }

  function hexToHue(hex) {
    const color = new THREE.Color(hex);
    const hsl = { h: 0, s: 0, l: 0 };
    color.getHSL(hsl);
    return Math.round(hsl.h * 360);
  }

  function radToDeg(rad) {
    return Math.round((rad * 180) / Math.PI);
  }

  function degToRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function initApp() {
    if (typeof window.THREE === 'undefined') {
      showError(
        'Pustaka Three.js gagal dimuat dari CDN. Pastikan koneksi internet aktif lalu muat ulang (Refresh) halaman ini.'
      );
      return;
    }
    if (typeof THREE.OrbitControls !== 'function' || typeof THREE.TransformControls !== 'function') {
      showError(
        'Kontrol OrbitControls/TransformControls gagal dimuat dari CDN. Muat ulang halaman atau periksa koneksi internet.'
      );
      return;
    }

    const { buildRoomArchitecture, buildInteractiveObjects } = app.objects;
    const { createControlsManager, CAMERA_PRESETS } = app.controls;
    const { createLightingManager } = app.lighting;
    const { createDefaultGroupPhotoTexture, loadPhotoTexture } = app.textures;

    const viewportEl = document.getElementById('viewport-container');
    const canvasWrapper = document.getElementById('canvas-wrapper');

    const initWidth = Math.max(1, canvasWrapper.clientWidth || window.innerWidth);
    const initHeight = Math.max(1, canvasWrapper.clientHeight || window.innerHeight);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, initWidth / initHeight, 0.1, 100);
    camera.position.copy(CAMERA_PRESETS.iso.position);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(initWidth, initHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    if ('outputEncoding' in renderer && THREE.sRGBEncoding) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    canvasWrapper.appendChild(renderer.domElement);

    // Bangun dunia 3D
    const { roomGroup, windowSkyMat } = buildRoomArchitecture(scene);
    const { objects, photoMat, lampRefs } = buildInteractiveObjects(scene);

    // Pencahayaan & Shading
    const lighting = createLightingManager(scene, {
      windowSkyMat,
      lampRefs,
      shadingTargets: [roomGroup, ...objects],
    });

    // Referensi UI
    const ui = {
      sidebar: document.getElementById('control-panel'),
      btnTogglePanel: document.getElementById('btn-toggle-panel'),
      modeBadge: document.getElementById('mode-badge'),
      toastName: document.getElementById('toast-selected-name'),
      selectObject: document.getElementById('select-object'),
      btnResetTransform: document.getElementById('btn-reset-transform'),

      btnCamFront: document.getElementById('btn-cam-front'),
      btnCamTop: document.getElementById('btn-cam-top'),
      btnCamIso: document.getElementById('btn-cam-iso'),

      btnGizmoTranslate: document.getElementById('btn-gizmo-translate'),
      btnGizmoRotate: document.getElementById('btn-gizmo-rotate'),
      btnGizmoScale: document.getElementById('btn-gizmo-scale'),
      btnGizmoOff: document.getElementById('btn-gizmo-off'),

      posX: document.getElementById('pos-x'),
      posY: document.getElementById('pos-y'),
      posZ: document.getElementById('pos-z'),
      posXVal: document.getElementById('pos-x-val'),
      posYVal: document.getElementById('pos-y-val'),
      posZVal: document.getElementById('pos-z-val'),

      rotX: document.getElementById('rot-x'),
      rotY: document.getElementById('rot-y'),
      rotZ: document.getElementById('rot-z'),
      rotXVal: document.getElementById('rot-x-val'),
      rotYVal: document.getElementById('rot-y-val'),
      rotZVal: document.getElementById('rot-z-val'),

      scaleX: document.getElementById('scale-x'),
      scaleY: document.getElementById('scale-y'),
      scaleZ: document.getElementById('scale-z'),
      scaleXVal: document.getElementById('scale-x-val'),
      scaleYVal: document.getElementById('scale-y-val'),
      scaleZVal: document.getElementById('scale-z-val'),
      btnScaleDown: document.getElementById('btn-scale-down'),
      btnScaleUp: document.getElementById('btn-scale-up'),

      btnDayMode: document.getElementById('btn-day-mode'),
      btnNightMode: document.getElementById('btn-night-mode'),
      lightIntensity: document.getElementById('light-intensity'),
      lightIntensityVal: document.getElementById('light-intensity-val'),
      ambientIntensity: document.getElementById('ambient-intensity'),
      ambientIntensityVal: document.getElementById('ambient-intensity-val'),
      lightColor: document.getElementById('light-color'),
      lightHue: document.getElementById('light-hue'),
      lightColorHex: document.getElementById('light-color-hex'),
      selectShading: document.getElementById('select-shading'),

      inputGroupPhoto: document.getElementById('input-group-photo'),
      btnResetPhoto: document.getElementById('btn-reset-photo'),
    };

    function syncTransformUI(obj) {
      if (!obj) return;
      ui.selectObject.value = obj.userData.id;
      ui.toastName.textContent = obj.userData.name;

      ui.posX.value = obj.position.x.toFixed(2);
      ui.posY.value = obj.position.y.toFixed(2);
      ui.posZ.value = obj.position.z.toFixed(2);
      ui.posXVal.textContent = obj.position.x.toFixed(2);
      ui.posYVal.textContent = obj.position.y.toFixed(2);
      ui.posZVal.textContent = obj.position.z.toFixed(2);

      const rx = radToDeg(obj.rotation.x);
      const ry = radToDeg(obj.rotation.y);
      const rz = radToDeg(obj.rotation.z);
      ui.rotX.value = rx;
      ui.rotY.value = ry;
      ui.rotZ.value = rz;
      ui.rotXVal.textContent = `${rx}°`;
      ui.rotYVal.textContent = `${ry}°`;
      ui.rotZVal.textContent = `${rz}°`;

      ui.scaleX.value = obj.scale.x.toFixed(2);
      ui.scaleY.value = obj.scale.y.toFixed(2);
      ui.scaleZ.value = obj.scale.z.toFixed(2);
      ui.scaleXVal.textContent = obj.scale.x.toFixed(2);
      ui.scaleYVal.textContent = obj.scale.y.toFixed(2);
      ui.scaleZVal.textContent = obj.scale.z.toFixed(2);
    }

    // Kontrol Kamera & Transformasi
    const controls = createControlsManager({
      camera,
      domElement: renderer.domElement,
      scene,
      selectableObjects: objects,
      onSelectObject: syncTransformUI,
      onTransformChange: syncTransformUI,
    });

    objects.forEach((obj) => {
      const opt = document.createElement('option');
      opt.value = obj.userData.id;
      opt.textContent = obj.userData.name;
      ui.selectObject.appendChild(opt);
    });

    controls.selectObject(objects[0]);

    // Event Listeners: Objek & Transformasi
    ui.selectObject.addEventListener('change', () => {
      const found = objects.find((o) => o.userData.id === ui.selectObject.value);
      if (found) controls.selectObject(found);
    });

    function applyTransformFromSliders() {
      const obj = controls.getSelectedObject();
      if (!obj) return;

      obj.position.set(
        parseFloat(ui.posX.value),
        parseFloat(ui.posY.value),
        parseFloat(ui.posZ.value)
      );
      obj.rotation.set(
        degToRad(parseFloat(ui.rotX.value)),
        degToRad(parseFloat(ui.rotY.value)),
        degToRad(parseFloat(ui.rotZ.value))
      );
      obj.scale.set(
        parseFloat(ui.scaleX.value),
        parseFloat(ui.scaleY.value),
        parseFloat(ui.scaleZ.value)
      );

      controls.updateSelectionBox();
      syncTransformUI(obj);
    }

    [
      ui.posX,
      ui.posY,
      ui.posZ,
      ui.rotX,
      ui.rotY,
      ui.rotZ,
      ui.scaleX,
      ui.scaleY,
      ui.scaleZ,
    ].forEach((input) => input.addEventListener('input', applyTransformFromSliders));

    function adjustUniformScale(deltaScale) {
      const obj = controls.getSelectedObject();
      if (!obj) return;
      const clamp = (v) => Math.min(2.2, Math.max(0.4, v));
      obj.scale.set(
        clamp(obj.scale.x + deltaScale),
        clamp(obj.scale.y + deltaScale),
        clamp(obj.scale.z + deltaScale)
      );
      controls.updateSelectionBox();
      syncTransformUI(obj);
    }

    ui.btnScaleDown.addEventListener('click', () => adjustUniformScale(-0.1));
    ui.btnScaleUp.addEventListener('click', () => adjustUniformScale(0.1));

    ui.btnResetTransform.addEventListener('click', () => {
      const obj = controls.getSelectedObject();
      if (!obj) return;
      const def = obj.userData.defaultTransform;
      obj.position.copy(def.position);
      obj.rotation.copy(def.rotation);
      obj.scale.copy(def.scale);
      controls.updateSelectionBox();
      syncTransformUI(obj);
    });

    // Event Listeners: Kamera
    const cameraButtons = [ui.btnCamFront, ui.btnCamTop, ui.btnCamIso];
    function activateCamButton(activeBtn) {
      cameraButtons.forEach((b) => b.classList.toggle('active', b === activeBtn));
    }

    ui.btnCamFront.addEventListener('click', () => {
      controls.setCameraPreset('front');
      activateCamButton(ui.btnCamFront);
    });

    ui.btnCamTop.addEventListener('click', () => {
      controls.setCameraPreset('top');
      activateCamButton(ui.btnCamTop);
    });

    ui.btnCamIso.addEventListener('click', () => {
      controls.setCameraPreset('iso');
      activateCamButton(ui.btnCamIso);
    });

    // Event Listeners: Gizmo Mouse
    const gizmoButtons = {
      translate: ui.btnGizmoTranslate,
      rotate: ui.btnGizmoRotate,
      scale: ui.btnGizmoScale,
      off: ui.btnGizmoOff,
    };

    function setActiveGizmo(mode) {
      controls.setGizmoMode(mode);
      Object.entries(gizmoButtons).forEach(([key, btn]) => {
        btn.classList.toggle('active', key === mode);
      });
    }

    ui.btnGizmoTranslate.addEventListener('click', () => setActiveGizmo('translate'));
    ui.btnGizmoRotate.addEventListener('click', () => setActiveGizmo('rotate'));
    ui.btnGizmoScale.addEventListener('click', () => setActiveGizmo('scale'));
    ui.btnGizmoOff.addEventListener('click', () => setActiveGizmo('off'));

    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'w') setActiveGizmo('translate');
      else if (k === 'e') setActiveGizmo('rotate');
      else if (k === 'r') setActiveGizmo('scale');
      else if (k === 'escape') setActiveGizmo('off');
    });

    // Event Listeners: Pencahayaan & Shading
    function syncLightingUI(state) {
      ui.lightIntensity.value = state.mainIntensity;
      ui.lightIntensityVal.textContent = state.mainIntensity.toFixed(2);
      ui.ambientIntensity.value = state.ambientIntensity;
      ui.ambientIntensityVal.textContent = state.ambientIntensity.toFixed(2);
      ui.lightColor.value = state.colorHex;
      ui.lightColorHex.textContent = state.colorHex;
      ui.lightHue.value = hexToHue(state.colorHex);

      const isDay = state.mode === 'day';
      ui.btnDayMode.classList.toggle('active', isDay);
      ui.btnNightMode.classList.toggle('active', !isDay);
      ui.modeBadge.className = `badge ${isDay ? 'badge-day' : 'badge-night'}`;
      ui.modeBadge.textContent = isDay ? '☀️ Mode Siang' : '🌙 Mode Malam';
    }

    syncLightingUI(lighting.getInitialState());

    ui.btnDayMode.addEventListener('click', () => {
      syncLightingUI(lighting.applyTimeOfDay('day'));
    });

    ui.btnNightMode.addEventListener('click', () => {
      syncLightingUI(lighting.applyTimeOfDay('night'));
    });

    ui.lightIntensity.addEventListener('input', () => {
      const val = parseFloat(ui.lightIntensity.value);
      lighting.setMainLightIntensity(val);
      ui.lightIntensityVal.textContent = val.toFixed(2);
    });

    ui.ambientIntensity.addEventListener('input', () => {
      const val = parseFloat(ui.ambientIntensity.value);
      lighting.setAmbientIntensity(val);
      ui.ambientIntensityVal.textContent = val.toFixed(2);
    });

    ui.lightColor.addEventListener('input', () => {
      const hex = ui.lightColor.value;
      lighting.setMainLightColor(hex);
      ui.lightColorHex.textContent = hex;
      ui.lightHue.value = hexToHue(hex);
    });

    ui.lightHue.addEventListener('input', () => {
      const hex = hslToHex(parseFloat(ui.lightHue.value));
      lighting.setMainLightColor(hex);
      ui.lightColor.value = hex;
      ui.lightColorHex.textContent = hex;
    });

    ui.selectShading.addEventListener('change', () => {
      lighting.setShadingMode(ui.selectShading.value);
    });

    // Event Listeners: Tekstur Foto Anggota Kelompok
    let currentPhotoTex = null;

    function applyPhotoTextureObject(newTex) {
      if (currentPhotoTex) {
        currentPhotoTex.dispose();
      }
      currentPhotoTex = newTex;
      photoMat.map = newTex;
      photoMat.needsUpdate = true;
    }

    function applyDefaultGroupPhoto() {
      if (window.location.protocol === 'file:') {
        applyPhotoTextureObject(createDefaultGroupPhotoTexture());
        return;
      }
      loadPhotoTexture(DEFAULT_PHOTO_URL)
        .then(applyPhotoTextureObject)
        .catch(() => applyPhotoTextureObject(createDefaultGroupPhotoTexture()));
    }

    applyDefaultGroupPhoto();

    ui.inputGroupPhoto.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target && ev.target.result;
        if (typeof dataUrl === 'string') {
          loadPhotoTexture(dataUrl)
            .then(applyPhotoTextureObject)
            .catch((err) => console.error('Gagal memuat foto yang diunggah:', err));
        }
      };
      reader.readAsDataURL(file);
    });

    ui.btnResetPhoto.addEventListener('click', () => {
      ui.inputGroupPhoto.value = '';
      applyDefaultGroupPhoto();
    });

    // Toggle Panel Sidebar
    ui.btnTogglePanel.addEventListener('click', () => {
      ui.sidebar.classList.toggle('collapsed');
    });

    // Resize Handler
    function handleResize() {
      const width = canvasWrapper.clientWidth;
      const height = canvasWrapper.clientHeight;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(viewportEl);
    }
    window.addEventListener('resize', handleResize);

    // Render Loop
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const delta = clock.getDelta();
      controls.update(delta);
      renderer.render(scene, camera);
    }

    animate();
  }

  try {
    initApp();
  } catch (err) {
    console.error(err);
    showError('Terjadi kesalahan saat menjalankan WebGL / Three.js: ' + (err && err.message ? err.message : err));
  }
})(window.KamarKos = window.KamarKos || {});
