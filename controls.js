(function (app) {
  const CAMERA_PRESETS = {
    front: {
      position: new THREE.Vector3(0, 1.75, 9.2),
      target: new THREE.Vector3(0, 1.1, -0.4),
    },
    top: {
      position: new THREE.Vector3(0, 11.4, 0.02),
      target: new THREE.Vector3(0, 0, -0.2),
    },
    iso: {
      position: new THREE.Vector3(5.8, 4.6, 6.2),
      target: new THREE.Vector3(0, 1.0, -0.4),
    },
  };

  function createControlsManager({
    camera,
    domElement,
    scene,
    selectableObjects,
    onSelectObject,
    onTransformChange,
  }) {
    const orbitControls = new THREE.OrbitControls(camera, domElement);
    orbitControls.enableDamping = true;
    orbitControls.dampingFactor = 0.08;
    orbitControls.minDistance = 2.2;
    orbitControls.maxDistance = 18;
    orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;
    orbitControls.target.copy(CAMERA_PRESETS.iso.target);
    orbitControls.update();

    const transformControls = new THREE.TransformControls(camera, domElement);
    transformControls.setMode('translate');
    transformControls.setSize(0.85);

    const gizmoHelper =
      typeof transformControls.getHelper === 'function'
        ? transformControls.getHelper()
        : transformControls;
    scene.add(gizmoHelper);

    const selectionBox = new THREE.BoxHelper(selectableObjects[0], 0x38bdf8);
    selectionBox.visible = false;
    scene.add(selectionBox);

    let selectedObject = null;
    let gizmoMode = 'translate';
    let cameraTransition = null;

    transformControls.addEventListener('dragging-changed', (event) => {
      orbitControls.enabled = !event.value;
    });

    transformControls.addEventListener('objectChange', () => {
      if (selectedObject) {
        selectionBox.setFromObject(selectedObject);
        if (onTransformChange) onTransformChange(selectedObject);
      }
    });

    orbitControls.addEventListener('start', () => {
      cameraTransition = null;
    });

    function selectObject(obj) {
      selectedObject = obj || null;
      if (selectedObject) {
        selectionBox.setFromObject(selectedObject);
        selectionBox.visible = true;
        if (gizmoMode !== 'off') {
          transformControls.attach(selectedObject);
        } else {
          transformControls.detach();
        }
        if (onSelectObject) onSelectObject(selectedObject);
      } else {
        selectionBox.visible = false;
        transformControls.detach();
      }
    }

    function setGizmoMode(mode) {
      gizmoMode = mode;
      if (mode === 'off') {
        transformControls.detach();
      } else {
        transformControls.setMode(mode);
        if (selectedObject) {
          transformControls.attach(selectedObject);
        }
      }
    }

    function setCameraPreset(presetKey) {
      const preset = CAMERA_PRESETS[presetKey];
      if (!preset) return;
      cameraTransition = {
        startPos: camera.position.clone(),
        endPos: preset.position.clone(),
        startTarget: orbitControls.target.clone(),
        endTarget: preset.target.clone(),
        progress: 0,
        duration: 0.45,
      };
    }

    function updateSelectionBox() {
      if (selectedObject && selectionBox.visible) {
        selectionBox.setFromObject(selectedObject);
      }
    }

    const raycaster = new THREE.Raycaster();
    const pointerDownPos = new THREE.Vector2();

    domElement.addEventListener('pointerdown', (e) => {
      pointerDownPos.set(e.clientX, e.clientY);
    });

    domElement.addEventListener('pointerup', (e) => {
      if (transformControls.dragging) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 5) return;

      const rect = domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(selectableObjects, true);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const targetGroup = hitMesh.userData && hitMesh.userData.parentSelectable;
        if (targetGroup) {
          selectObject(targetGroup);
        }
      }
    });

    function update(delta) {
      if (cameraTransition) {
        cameraTransition.progress = Math.min(1, cameraTransition.progress + delta / cameraTransition.duration);
        const t = 1 - Math.pow(1 - cameraTransition.progress, 3);
        camera.position.lerpVectors(cameraTransition.startPos, cameraTransition.endPos, t);
        orbitControls.target.lerpVectors(cameraTransition.startTarget, cameraTransition.endTarget, t);
        if (cameraTransition.progress >= 1) {
          cameraTransition = null;
        }
      }
      orbitControls.update();
      updateSelectionBox();
    }

    return {
      orbitControls,
      transformControls,
      selectObject,
      setGizmoMode,
      setCameraPreset,
      updateSelectionBox,
      update,
      getSelectedObject: () => selectedObject,
    };
  }

  app.controls = {
    CAMERA_PRESETS,
    createControlsManager,
  };
})(window.KamarKos = window.KamarKos || {});
