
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
      throw new Error('Three.js gagal dimuat dari CDN.');
    }

    if (
      typeof THREE.OrbitControls !== 'function' ||
      typeof THREE.TransformControls !== 'function'
    ) {
      throw new Error('OrbitControls atau TransformControls gagal dimuat.');
    }

    // Pemeriksaan seluruh module aplikasi
    if (!app.objects) {
      throw new Error('objects.js gagal dimuat.');
    }

    if (!app.controls) {
      throw new Error('controls.js gagal dimuat.');
    }

    if (!app.textures) {
      throw new Error('textures.js gagal dimuat.');
    }

    if (!app.lighting || !app.lighting.createLightingManager) {
      console.error('Isi app:', app);
      throw new Error(
        'lighting.js gagal dimuat atau createLightingManager tidak ditemukan.'
      );
    }

    const { buildRoomArchitecture, buildInteractiveObjects } = app.objects;
    const { createControlsManager, CAMERA_PRESETS } = app.controls;
    const { createLightingManager } = app.lighting;
    const { createDefaultGroupPhotoTexture, loadPhotoTexture } = app.textures;

    // Lanjutkan dengan isi main.js lama kamu mulai dari:
    // const viewportEl = document.getElementById('viewport-container');
    //
    // Jangan hapus kode fitur lainnya.
  }

  try {
    initApp();
  } catch (err) {
    console.error(err);
    showError(
      'Terjadi kesalahan saat menjalankan WebGL / Three.js: ' +
      (err && err.message ? err.message : err)
    );
  }
})(window.KamarKos = window.KamarKos || {});
