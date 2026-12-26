(function (app) {
  function createLightingManager(scene, { windowSkyMat, lampRefs, shadingTargets }) {
    const ambientLight = new THREE.AmbientLight('#ffffff', 0.65);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#7c5c3e', 0.35);
    hemiLight.position.set(0, 6, 0);
    scene.add(hemiLight);

    const mainLight = new THREE.DirectionalLight('#fff4e0', 1.4);
    mainLight.position.set(4.5, 7.5, 5.2);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 22;
    mainLight.shadow.camera.left = -5.5;
    mainLight.shadow.camera.right = 5.5;
    mainLight.shadow.camera.top = 5.5;
    mainLight.shadow.camera.bottom = -5.5;
    mainLight.shadow.bias = -0.0005;
    scene.add(mainLight);

    let currentMode = 'day';

    function applyTimeOfDay(mode) {
      currentMode = mode;
      if (mode === 'day') {
        scene.background = new THREE.Color('#c7e3f7');
        scene.fog = new THREE.Fog('#c7e3f7', 16, 36);
        windowSkyMat.color.set('#7dd3fc');

        mainLight.color.set('#fff4e0');
        mainLight.intensity = 1.4;
        mainLight.position.set(4.5, 7.5, 5.2);

        ambientLight.color.set('#ffffff');
        ambientLight.intensity = 0.65;
        hemiLight.intensity = 0.38;

        lampRefs.pointLight.intensity = 0.25;
        lampRefs.shadeMat.emissiveIntensity = 0.15;
        lampRefs.bulbMat.emissiveIntensity = 0.35;
      } else {
        scene.background = new THREE.Color('#090f24');
        scene.fog = new THREE.Fog('#090f24', 14, 34);
        windowSkyMat.color.set('#0f172a');

        mainLight.color.set('#93c5fd');
        mainLight.intensity = 0.45;
        mainLight.position.set(-3.5, 6.5, 4.5);

        ambientLight.color.set('#64748b');
        ambientLight.intensity = 0.25;
        hemiLight.intensity = 0.15;

        lampRefs.pointLight.intensity = 2.8;
        lampRefs.shadeMat.emissiveIntensity = 0.85;
        lampRefs.bulbMat.emissiveIntensity = 1.8;
      }

      return {
        mode: currentMode,
        mainIntensity: mainLight.intensity,
        ambientIntensity: ambientLight.intensity,
        colorHex: '#' + mainLight.color.getHexString(),
      };
    }

    function setMainLightIntensity(value) {
      mainLight.intensity = value;
    }

    function setAmbientIntensity(value) {
      ambientLight.intensity = value;
    }

    function setMainLightColor(hex) {
      mainLight.color.set(hex);
    }

    function setShadingMode(mode) {
      shadingTargets.forEach((root) => {
        root.traverse((child) => {
          if (!child.isMesh || !child.material) return;
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((mat) => {
            if (mode === 'wireframe') {
              mat.wireframe = true;
              mat.flatShading = false;
            } else if (mode === 'flat') {
              mat.wireframe = false;
              mat.flatShading = true;
            } else {
              mat.wireframe = false;
              mat.flatShading = false;
            }
            mat.needsUpdate = true;
          });
        });
      });
    }

    const initialState = applyTimeOfDay('day');

    return {
      applyTimeOfDay,
      setMainLightIntensity,
      setAmbientIntensity,
      setMainLightColor,
      setShadingMode,
      getInitialState: () => initialState,
    };
  }

  app.lighting = {
    createLightingManager,
  };
})(window.KamarKos = window.KamarKos || {});
