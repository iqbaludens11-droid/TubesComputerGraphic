(function (app) {
  function registerSelectableGroup(group, id, name) {
    group.userData = {
      id,
      name,
      selectable: true,
      defaultTransform: {
        position: group.position.clone(),
        rotation: group.rotation.clone(),
        scale: group.scale.clone(),
      },
    };

    group.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.parentSelectable = group;
      }
    });

    return group;
  }

  /**
   * Membangun lantai, dinding batas area, jendela, dan karpet kamar kos.
   */
  function buildRoomArchitecture(scene) {
    const { createFloorTexture, createRugTexture, createWallTexture } = app.textures;
    const roomGroup = new THREE.Group();
    roomGroup.name = 'RoomArchitecture';

    const floorTex = createFloorTexture();
    const wallTex = createWallTexture();
    const rugTex = createRugTexture();

    // Lantai Kamar (7m x 7m)
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.72,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 7.2), floorMat);
    floor.position.set(0, -0.08, 0);
    floor.receiveShadow = true;
    roomGroup.add(floor);

    // Karpet tengah kamar
    const rugMat = new THREE.MeshStandardMaterial({
      map: rugTex,
      roughness: 0.92,
      metalness: 0.0,
    });
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 2.2), rugMat);
    rug.position.set(0.2, 0.01, 0.65);
    rug.receiveShadow = true;
    roomGroup.add(rug);

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.88,
      metalness: 0.02,
    });

    // Dinding Belakang (z = -3.55)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 0.16), wallMat);
    backWall.position.set(0, 1.6, -3.55);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    roomGroup.add(backWall);

    // Dinding Kiri (x = -3.55)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 7.2), wallMat);
    leftWall.position.set(-3.55, 1.6, 0);
    leftWall.receiveShadow = true;
    leftWall.castShadow = true;
    roomGroup.add(leftWall);

    // List bawah dinding (baseboard)
    const trimMat = new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.6 });
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.12, 0.04), trimMat);
    backTrim.position.set(0, 0.06, -3.45);
    backTrim.receiveShadow = true;
    roomGroup.add(backTrim);

    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 7.05), trimMat);
    leftTrim.position.set(-3.45, 0.06, 0);
    leftTrim.receiveShadow = true;
    roomGroup.add(leftTrim);

    // Jendela di Dinding Belakang
    const windowGroup = new THREE.Group();
    windowGroup.position.set(-1.6, 1.85, -3.46);

    const frameWoodMat = new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.6 });
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.1, 0.06), frameWoodMat);
    windowGroup.add(frameOuter);

    const windowSkyMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc' });
    const windowSky = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.9), windowSkyMat);
    windowSky.position.z = 0.032;
    windowGroup.add(windowSky);

    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.92, 0.07), frameWoodMat);
    mullionV.position.z = 0.02;
    windowGroup.add(mullionV);

    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.05, 0.07), frameWoodMat);
    mullionH.position.z = 0.02;
    windowGroup.add(mullionH);

    roomGroup.add(windowGroup);

    // Batas area depan & kanan yang rendah
    const borderMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 });
    const frontBorder = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 0.1), borderMat);
    frontBorder.position.set(0, 0.03, 3.55);
    roomGroup.add(frontBorder);

    const rightBorder = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 7.2), borderMat);
    rightBorder.position.set(3.55, 0.03, 0);
    roomGroup.add(rightBorder);

    scene.add(roomGroup);

    return { roomGroup, windowSkyMat };
  }

  /**
   * Membangun 7 objek 3D interaktif di dalam Kamar Kos.
   */
  function buildInteractiveObjects(scene) {
    const { createWoodTexture } = app.textures;
    const darkWoodTex = createWoodTexture('#8a5a36', '#5e3a1e');
    const lightWoodTex = createWoodTexture('#c79461', '#9c6b3d');

    const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.58 });
    const lightWoodMat = new THREE.MeshStandardMaterial({ map: lightWoodTex, roughness: 0.62 });
    const metalMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.75 });

    const objects = [];

    // 1. MEJA BELAJAR
    const deskGroup = new THREE.Group();
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.8), lightWoodMat);
    tableTop.position.y = 0.75;
    deskGroup.add(tableTop);

    [
      [-0.72, 0.36, -0.32],
      [0.72, 0.36, -0.32],
      [-0.72, 0.36, 0.32],
      [0.72, 0.36, 0.32],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), metalMat);
      leg.position.set(lx, ly, lz);
      deskGroup.add(leg);
    });

    const drawerBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.66), darkWoodMat);
    drawerBox.position.set(0.5, 0.55, 0);
    deskGroup.add(drawerBox);

    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.02, 0.28),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.6 })
    );
    laptopBase.position.set(0.05, 0.79, 0.05);
    deskGroup.add(laptopBase);

    const laptopScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.26, 0.02),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3, metalness: 0.5 })
    );
    laptopScreen.position.set(0.05, 0.92, -0.09);
    laptopScreen.rotation.x = -0.18;
    deskGroup.add(laptopScreen);

    const displayGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 0.22),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    displayGlow.position.set(0.05, 0.92, -0.078);
    displayGlow.rotation.x = -0.18;
    deskGroup.add(displayGlow);

    const book1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.04, 0.32),
      new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.7 })
    );
    book1.position.set(0.5, 0.8, 0.08);
    deskGroup.add(book1);

    const book2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.035, 0.3),
      new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.7 })
    );
    book2.position.set(0.49, 0.838, 0.07);
    book2.rotation.y = 0.15;
    deskGroup.add(book2);

    deskGroup.position.set(-1.6, 0, -2.65);
    scene.add(registerSelectableGroup(deskGroup, 'desk', 'Meja Belajar'));
    objects.push(deskGroup);

    // 2. KURSI BELAJAR
    const chairGroup = new THREE.Group();
    const fabricBlue = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.8 });

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.5), fabricBlue);
    seat.position.y = 0.48;
    chairGroup.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.5, 0.07), fabricBlue);
    backrest.position.set(0, 0.77, 0.22);
    backrest.rotation.x = 0.08;
    chairGroup.add(backrest);

    const centerPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.36, 16), metalMat);
    centerPost.position.y = 0.26;
    chairGroup.add(centerPost);

    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.32), metalMat);
      foot.position.set(Math.sin(angle) * 0.16, 0.04, Math.cos(angle) * 0.16);
      foot.rotation.y = angle;
      chairGroup.add(foot);
    }

    chairGroup.position.set(-1.6, 0, -1.75);
    scene.add(registerSelectableGroup(chairGroup, 'chair', 'Kursi Belajar'));
    objects.push(chairGroup);

    // 3. LEMARI PAKAIAN
    const wardrobeGroup = new THREE.Group();
    const wardrobeBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.62), darkWoodMat);
    wardrobeBody.position.y = 1.025;
    wardrobeGroup.add(wardrobeBody);

    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.015, 1.92, 0.02), metalMat);
    seam.position.set(0, 1.025, 0.315);
    wardrobeGroup.add(seam);

    const handleMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.2 });
    const handleL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.04), handleMat);
    handleL.position.set(-0.08, 1.05, 0.33);
    wardrobeGroup.add(handleL);

    const handleR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.04), handleMat);
    handleR.position.set(0.08, 1.05, 0.33);
    wardrobeGroup.add(handleR);

    wardrobeGroup.position.set(-2.95, 0, 0.65);
    wardrobeGroup.rotation.y = Math.PI / 2;
    scene.add(registerSelectableGroup(wardrobeGroup, 'wardrobe', 'Lemari Pakaian'));
    objects.push(wardrobeGroup);

    // 4. LAMPU MEJA
    const lampGroup = new THREE.Group();
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 24), metalMat);
    lampBase.position.y = 0.02;
    lampGroup.add(lampBase);

    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 16), metalMat);
    lampStem.position.y = 0.21;
    lampGroup.add(lampStem);

    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.25,
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.19, 0.2, 24, 1, true), shadeMat);
    lampShade.position.y = 0.43;
    lampGroup.add(lampShade);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fffbeb',
      emissive: new THREE.Color('#fbbf24'),
      emissiveIntensity: 0.8,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), bulbMat);
    bulb.position.y = 0.41;
    lampGroup.add(bulb);

    const lampPointLight = new THREE.PointLight('#ffd28a', 0.4, 7.5, 1.5);
    lampPointLight.position.set(0, 0.4, 0);
    lampPointLight.castShadow = true;
    lampPointLight.shadow.bias = -0.002;
    lampGroup.add(lampPointLight);

    lampGroup.position.set(-2.15, 0.78, -2.85);
    scene.add(registerSelectableGroup(lampGroup, 'lamp', 'Lampu Meja'));
    lampShade.castShadow = false;
    bulb.castShadow = false;
    objects.push(lampGroup);

    // 5. TANAMAN HIAS POT
    const plantGroup = new THREE.Group();
    const potMat = new THREE.MeshStandardMaterial({ color: '#c2593f', roughness: 0.75 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.36, 20), potMat);
    pot.position.y = 0.18;
    plantGroup.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.04, 20),
      new THREE.MeshStandardMaterial({ color: '#3e2723', roughness: 0.95 })
    );
    soil.position.y = 0.35;
    plantGroup.add(soil);

    const stemMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65 });

    const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.55, 10), stemMat);
    mainStem.position.y = 0.62;
    plantGroup.add(mainStem);

    [
      [0, 0.95, 0, 0.19],
      [-0.16, 0.78, 0.1, 0.14],
      [0.16, 0.8, -0.08, 0.15],
      [0.05, 0.72, 0.17, 0.13],
      [-0.12, 0.86, -0.14, 0.14],
    ].forEach(([x, y, z, r]) => {
      const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
      leaf.position.set(x, y, z);
      leaf.scale.set(1.2, 0.75, 1.0);
      plantGroup.add(leaf);
    });

    plantGroup.position.set(-3.0, 0, -2.95);
    scene.add(registerSelectableGroup(plantGroup, 'plant', 'Tanaman Pot'));
    objects.push(plantGroup);

    // 6. TEMPAT TIDUR
    const bedGroup = new THREE.Group();
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 2.2), darkWoodMat);
    bedFrame.position.y = 0.12;
    bedGroup.add(bedFrame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.1), darkWoodMat);
    headboard.position.set(0, 0.425, -1.05);
    bedGroup.add(headboard);

    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.22, 2.04),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.85 })
    );
    mattress.position.set(0, 0.35, 0.02);
    bedGroup.add(mattress);

    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.41, 0.08, 1.28),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.88 })
    );
    blanket.position.set(0, 0.44, 0.39);
    bedGroup.add(blanket);

    const pillowMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.82 });
    const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.36), pillowMat);
    pillow1.position.set(-0.32, 0.51, -0.72);
    pillow1.rotation.x = 0.12;
    bedGroup.add(pillow1);

    const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.36), pillowMat);
    pillow2.position.set(0.32, 0.51, -0.72);
    pillow2.rotation.x = 0.12;
    bedGroup.add(pillow2);

    bedGroup.position.set(2.05, 0, -2.2);
    scene.add(registerSelectableGroup(bedGroup, 'bed', 'Tempat Tidur'));
    objects.push(bedGroup);

    // 7. BINGKAI FOTO ANGGOTA KELOMPOK
    const frameGroup = new THREE.Group();
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.0, 0.06), darkWoodMat);
    frameGroup.add(outerFrame);

    const matBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.87, 0.065),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.9 })
    );
    frameGroup.add(matBoard);

    const photoMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.55,
      metalness: 0.05,
    });
    const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.76), photoMat);
    photoMesh.position.z = 0.036;
    frameGroup.add(photoMesh);

    frameGroup.position.set(0.25, 1.9, -3.43);
    scene.add(registerSelectableGroup(frameGroup, 'photoFrame', 'Bingkai Foto Kelompok'));
    objects.push(frameGroup);

    return {
      objects,
      photoMat,
      lampRefs: {
        pointLight: lampPointLight,
        shadeMat,
        bulbMat,
      },
    };
  }

  app.objects = {
    buildRoomArchitecture,
    buildInteractiveObjects,
  };
})(window.KamarKos = window.KamarKos || {});
