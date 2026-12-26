(function (app) {
  function configureTextureEncoding(texture) {
    if ('colorSpace' in texture && THREE.SRGBColorSpace) {
      texture.colorSpace = THREE.SRGBColorSpace;
    } else if ('encoding' in texture && THREE.sRGBEncoding) {
      texture.encoding = THREE.sRGBEncoding;
    }
    return texture;
  }

  /**
   * Membuat tekstur kayu prosedural menggunakan HTML5 Canvas.
   */
  function createWoodTexture(baseColor = '#b07d4f', grainColor = '#8c5a32', repeatX = 1, repeatY = 1) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 140; i++) {
      const y = Math.random() * canvas.height;
      const h = 1 + Math.random() * 3;
      ctx.fillStyle = grainColor;
      ctx.globalAlpha = 0.08 + Math.random() * 0.14;
      ctx.fillRect(0, y, canvas.width, h);
    }

    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#4a2c16';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const y = row * 128;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    const texture = configureTextureEncoding(new THREE.CanvasTexture(canvas));
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    return texture;
  }

  /**
   * Membuat tekstur lantai parket / keramik kamar kos.
   */
  function createFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c89d6c';
    ctx.fillRect(0, 0, 512, 512);

    const plankH = 64;
    const plankW = 256;
    for (let row = 0; row < 8; row++) {
      const offset = (row % 2) * (plankW / 2);
      for (let col = -1; col < 3; col++) {
        const x = col * plankW + offset;
        const y = row * plankH;
        const shade = (row + col) % 2 === 0 ? '#cfa575' : '#bf9160';
        ctx.fillStyle = shade;
        ctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

        ctx.fillStyle = '#8b5e34';
        ctx.globalAlpha = 0.1;
        for (let g = 0; g < 6; g++) {
          ctx.fillRect(x + 4, y + 8 + g * 9, plankW - 8, 1.5);
        }
        ctx.globalAlpha = 1;
      }
    }

    const texture = configureTextureEncoding(new THREE.CanvasTexture(canvas));
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);
    return texture;
  }

  /**
   * Membuat tekstur karpet tenun untuk bagian tengah kamar.
   */
  function createRugTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, 464, 464);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    for (let i = 64; i < 450; i += 48) {
      ctx.beginPath();
      ctx.moveTo(48, i);
      ctx.lineTo(464, i);
      ctx.stroke();
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.globalAlpha = 0.06;
    for (let x = 0; x < 512; x += 6) {
      ctx.fillRect(x, 0, 2, 512);
    }

    return configureTextureEncoding(new THREE.CanvasTexture(canvas));
  }

  /**
   * Membuat tekstur dinding plaster halus.
   */
  function createWallTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ebe6dc';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = i % 2 === 0 ? '#dfd8cb' : '#f4f0e8';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x, y, 2, 2);
    }

    const texture = configureTextureEncoding(new THREE.CanvasTexture(canvas));
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 2);
    return texture;
  }

  /**
   * Menggambar tekstur foto kelompok bawaan secara prosedural di Canvas 2D
   * agar aman dari CORS / tainted canvas meskipun dibuka langsung via file://.
   */
  function createDefaultGroupPhotoTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.5, '#0284c7');
    grad.addColorStop(1, '#0f766e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dekorasi latar
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.arc(150, 120, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(880, 560, 140, 0, Math.PI * 2);
    ctx.fill();

    // Banner judul
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(142, 40, 740, 72);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 32px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOTO ANGGOTA KELOMPOK (IF38022)', 512, 87);

    const members = [
      { x: 210, y: 310, r: 82, bg: '#fef3c7', hair: '#f59e0b', shirt: '#3b82f6', label: 'Anggota 1' },
      { x: 512, y: 292, r: 90, bg: '#dbeafe', hair: '#ec4899', shirt: '#10b981', label: 'Anggota 2' },
      { x: 814, y: 310, r: 82, bg: '#dcfce7', hair: '#8b5cf6', shirt: '#f97316', label: 'Anggota 3' },
    ];

    members.forEach((m) => {
      ctx.save();
      ctx.translate(m.x, m.y);

      ctx.fillStyle = m.bg;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, -24, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Kepala
      ctx.fillStyle = m.hair;
      ctx.beginPath();
      ctx.arc(0, -40, m.r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Bahu
      ctx.fillStyle = m.shirt;
      ctx.beginPath();
      ctx.arc(0, 32, m.r * 0.56, Math.PI, 0);
      ctx.fill();

      // Mata & senyum
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-12, -42, 4.5, 0, Math.PI * 2);
      ctx.arc(12, -42, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -32, 14, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();

      // Label nama
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(-95, 76, 190, 52);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 24px Segoe UI, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.label, 0, 110);

      ctx.restore();
    });

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '24px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Unggah foto kelompok Anda lewat tombol di panel kanan', 512, 622);

    return configureTextureEncoding(new THREE.CanvasTexture(canvas));
  }

  /**
   * Memuat gambar dari Data URL atau HTTP URL menjadi THREE.Texture.
   */
  function loadPhotoTexture(src) {
    return new Promise((resolve, reject) => {
      if (window.location.protocol === 'file:' && !src.startsWith('data:')) {
        resolve(createDefaultGroupPhotoTexture());
        return;
      }

      const img = new Image();
      if (!src.startsWith('data:') && !src.startsWith('blob:')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 680;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (canvas.width - drawW) / 2;
        const offsetY = (canvas.height - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

        const texture = configureTextureEncoding(new THREE.CanvasTexture(canvas));
        texture.needsUpdate = true;
        resolve(texture);
      };
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  app.textures = {
    createWoodTexture,
    createFloorTexture,
    createRugTexture,
    createWallTexture,
    createDefaultGroupPhotoTexture,
    loadPhotoTexture,
  };
})(window.KamarKos = window.KamarKos || {});
