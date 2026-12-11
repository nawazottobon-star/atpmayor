import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const YSRCP_BLUE = 0x0b4ea2;
const YSRCP_BLUE_BRIGHT = 0x3b8bff;
const YSRCP_GREEN = 0x008751;
const YSRCP_GREEN_BRIGHT = 0x00e68a;

function createGlowTexture(c1, c2) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 230);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.35, c2);
  grad.addColorStop(0.75, 'rgba(2, 5, 12, 0.08)');
  grad.addColorStop(1, 'rgba(2, 5, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIconTileTexture(code, label, accent) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Dark rounded glass tile
  ctx.fillStyle = 'rgba(8, 15, 32, 0.94)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 240, 36);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 240, 36);
  ctx.stroke();

  // Inner glow
  const g = ctx.createRadialGradient(128, 98, 6, 128, 128, 120);
  g.addColorStop(0, accent + '44');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(10, 10, 236, 236);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 54px "Space Grotesk", sans-serif';
  ctx.fillText(code, 128, 124);

  ctx.fillStyle = '#a9c1e8';
  ctx.font = '600 22px "Space Grotesk", sans-serif';
  ctx.fillText(label.toUpperCase(), 128, 184);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlassCardTexture(badge, title, subtitle, accentHex = '#3b8bff') {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(6, 12, 26, 0.94)';
  ctx.beginPath();
  ctx.roundRect(4, 4, 632, 392, 22);
  ctx.fill();

  // Top tri-color accent
  const grad = ctx.createLinearGradient(0, 0, 640, 0);
  grad.addColorStop(0, '#3b8bff');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(1, '#00e68a');
  ctx.fillStyle = grad;
  ctx.fillRect(24, 18, 592, 4);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, 632, 392, 22);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '700 30px "Space Grotesk", sans-serif';
  ctx.fillText(badge, 36, 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 40px "Space Grotesk", sans-serif';
  wrapText(ctx, title, 36, 146, 568, 48);

  ctx.fillStyle = '#b4c6e7';
  ctx.font = '400 25px "Space Grotesk", sans-serif';
  wrapText(ctx, subtitle, 36, 262, 568, 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTimelineCardTexture(year, title, desc, img, accentHex = '#3b8bff') {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');

  // Dark glass card
  ctx.fillStyle = 'rgba(6, 11, 24, 0.94)';
  ctx.beginPath();
  ctx.roundRect(4, 4, 412, 572, 16);
  ctx.fill();

  // Top photo area
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(14, 14, 392, 260, 10);
  ctx.clip();
  if (img) {
    const scale = Math.max(392 / img.width, 260 / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, 14 + (392 - w) / 2, 14, w, h);
  } else {
    const g = ctx.createLinearGradient(0, 14, 412, 274);
    g.addColorStop(0, '#0b4ea2');
    g.addColorStop(1, '#008751');
    ctx.fillStyle = g;
    ctx.fillRect(14, 14, 392, 260);
  }
  // Subtle dark gradient at bottom of photo
  const fade = ctx.createLinearGradient(0, 180, 0, 274);
  fade.addColorStop(0, 'rgba(6,11,24,0)');
  fade.addColorStop(1, 'rgba(6,11,24,0.92)');
  ctx.fillStyle = fade;
  ctx.fillRect(14, 14, 392, 260);
  ctx.restore();

  // Glowing border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(4, 4, 412, 572, 16);
  ctx.stroke();

  // Year & Title
  ctx.fillStyle = accentHex;
  ctx.font = '700 28px "Space Grotesk", sans-serif';
  ctx.fillText(year, 24, 326);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 30px "Space Grotesk", sans-serif';
  wrapText(ctx, title, 24, 372, 372, 36);

  ctx.fillStyle = '#a9c1e8';
  ctx.font = '400 21px "Space Grotesk", sans-serif';
  wrapText(ctx, desc, 24, 456, 372, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createYearLabelTexture(year, accentHex = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = accentHex;
  ctx.textAlign = 'center';
  ctx.font = '700 42px "Space Grotesk", sans-serif';
  ctx.fillText(year, 128, 54);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}

/**
 * Real-time walking Mayor powered by assets/mayor-walk.mp4
 * Single crisp buffer + studio floor/edge mask + shirt exposure control (zero ghosting).
 */
function createWalkingMayor() {
  const root = new THREE.Group();

  const video = document.createElement('video');
  video.src = 'assets/mayor-walk.mp4';
  video.crossOrigin = 'anonymous';
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.play().catch(() => {
    const resume = () => {
      video.play().catch(() => {});
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('scroll', resume);
    };
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('scroll', resume, { once: true });
  });

  const videoTex = new THREE.VideoTexture(video);
  videoTex.colorSpace = THREE.SRGBColorSpace;
  videoTex.minFilter = THREE.LinearFilter;
  videoTex.magFilter = THREE.LinearFilter;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: videoTex }
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uTex;
      varying vec2 vUv;
      void main() {
        vec4 tex = texture2D(uTex, vUv);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        // Tight center crop removes Gemini watermark & studio edges
        float horizMask = smoothstep(0.35, 0.41, vUv.x) * (1.0 - smoothstep(0.59, 0.65, vUv.x));
        // Clean bottom cut removes studio floor reflection completely
        float vertMask = smoothstep(0.16, 0.22, vUv.y) * (1.0 - smoothstep(0.92, 0.97, vUv.y));
        float keyAlpha = smoothstep(0.06, 0.145, lum);

        float alpha = keyAlpha * horizMask * vertMask;
        if (alpha < 0.02) discard;

        // Preserve natural color & skin tone without HDR bloom blowout
        vec3 col = tex.rgb * 0.74;
        float gray = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(gray), col, 1.22);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.3), mat);
  plane.position.y = 1.02;
  root.add(plane);

  return {
    root,
    update(_elapsed, camera) {
      if (camera) {
        plane.lookAt(camera.position.x, plane.position.y, camera.position.z);
      }
    },
    dispose() {
      video.pause();
      video.removeAttribute('src');
      video.load();
      videoTex.dispose();
      mat.dispose();
    }
  };
}

/**
 * Solid luxury editorial card with photo header, press clipping badge, headline & balanced summary.
 */
function createEditorialCardTexture(code, pressLine, title, summary, img, accentHex = '#3b8bff') {
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#0c1730');
  bg.addColorStop(1, '#050a16');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, 532, 632, 22);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(16, 16, 508, 286, 14);
  ctx.clip();
  if (img) {
    const scale = Math.max(508 / img.width, 286 / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, 16 + (508 - w) / 2, 16, w, h);
  } else {
    ctx.fillStyle = '#0f2042';
    ctx.fillRect(16, 16, 508, 286);
  }
  const fade = ctx.createLinearGradient(0, 220, 0, 302);
  fade.addColorStop(0, 'rgba(8,15,32,0)');
  fade.addColorStop(1, 'rgba(8,15,32,0.95)');
  ctx.fillStyle = fade;
  ctx.fillRect(16, 220, 508, 82);
  ctx.restore();

  const bar = ctx.createLinearGradient(16, 0, 524, 0);
  bar.addColorStop(0, '#3b8bff');
  bar.addColorStop(0.5, '#ffffff');
  bar.addColorStop(1, '#00e68a');
  ctx.fillStyle = bar;
  ctx.fillRect(16, 314, 508, 4);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(4, 4, 532, 632, 22);
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '700 21px "Space Grotesk", sans-serif';
  ctx.fillText(code, 28, 356);

  ctx.fillStyle = '#8fa9d4';
  ctx.font = '600 18px "Space Grotesk", sans-serif';
  ctx.fillText(pressLine, 28, 386);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Space Grotesk", sans-serif';
  wrapText(ctx, title, 28, 440, 484, 42);

  ctx.fillStyle = '#c5d4ee';
  ctx.font = '400 22px "Space Grotesk", sans-serif';
  wrapText(ctx, summary, 28, 512, 484, 30);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class AuraPortfolioScene {
  constructor(canvas, { pillars, timeline, gallery, stats, onSelectPanel }) {
    this.canvas = canvas;
    this.pillars = pillars;
    this.timeline = timeline;
    this.gallery = gallery;
    this.stats = stats;
    this.onSelectPanel = onSelectPanel;

    this.scrollProgress = 0;
    this.targetScroll = 0;
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.interactiveMeshes = [];
    this.disposed = false;
    this.rafId = null;

    this.initRenderer();
    this.initLights();
    this.initEnvironment();
    this.initMayor();
    this.initUniverseScene();
    this.initTimelineScene();
    this.initGalleryScene();

    this.onResize = this.handleResize.bind(this);
    this.onMouseMove = this.handleMouseMove.bind(this);
    this.onClick = this.handleClick.bind(this);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('mousemove', this.onMouseMove, { passive: true });
    window.addEventListener('click', this.onClick);

    this.animate();
  }

  initRenderer() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x02040a);
    this.scene.fog = new THREE.FogExp2(0x02040a, 0.042);

    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 100);
    this.camera.position.set(0, 1.75, 6.4);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;

    // HDR Bloom Post-Processing (high threshold so white shirt never washes out)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.45, 0.86);
    this.composer.addPass(this.bloomPass);
  }

  initLights() {
    this.scene.add(new THREE.AmbientLight(0xd8e6ff, 0.45));

    const blueRim = new THREE.PointLight(YSRCP_BLUE_BRIGHT, 26, 22, 1.4);
    blueRim.position.set(-3.4, 3.0, -2.2);
    this.scene.add(blueRim);

    const greenRim = new THREE.PointLight(YSRCP_GREEN_BRIGHT, 22, 22, 1.4);
    greenRim.position.set(3.4, 2.7, -2.0);
    this.scene.add(greenRim);

    const frontFill = new THREE.DirectionalLight(0xffffff, 0.8);
    frontFill.position.set(0, 3.2, 5.5);
    this.scene.add(frontFill);
  }

  initEnvironment() {
    // Pure clean dark void (no floor rings, no glow blob, no square particles)
    this.rings = [];
  }

  initMayor() {
    this.mayor = createWalkingMayor();
    this.scene.add(this.mayor.root);
  }

  initUniverseScene() {
    this.universeGroup = new THREE.Group();
    this.scene.add(this.universeGroup);

    // 1-at-a-time Zigzag Corridor (Right -> Left -> Right -> Left) with solid photo & press cards
    this.pillarMeshes = [];
    this.pillars.forEach((p, idx) => {
      const accent = idx % 2 === 0 ? '#3b8bff' : '#00e68a';
      const mat = new THREE.MeshBasicMaterial({
        map: createEditorialCardTexture(p.code, p.press, p.en.title, p.en.sub, null, accent),
        transparent: false,
        side: THREE.FrontSide
      });

      if (p.img) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          mat.map = createEditorialCardTexture(p.code, p.press, p.en.title, p.en.sub, img, accent);
          mat.needsUpdate = true;
        };
        img.src = p.img;
      }

      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.08), mat);

      // Zigzag: first on Right (+2.35), next on Left (-2.35), spaced 5.4 units apart along Z
      const isRight = idx % 2 === 0;
      const x = isRight ? 2.3 : -2.3;
      const z = -0.8 - idx * 5.4;
      mesh.position.set(x, 1.15, z);
      mesh.rotation.y = isRight ? -0.22 : 0.22;
      mesh.userData = { type: 'pillar', data: p };
      this.universeGroup.add(mesh);
      this.pillarMeshes.push({ mesh, baseY: 1.15, baseZ: z });
      this.interactiveMeshes.push(mesh);
    });
  }

  initTimelineScene() {
    this.timelineGroup = new THREE.Group();
    this.scene.add(this.timelineGroup);

    // 1. Subtle Giant Clock Dial in upper-right sky (matches 00:06-00:10)
    const clockGroup = new THREE.Group();
    clockGroup.position.set(2.4, 3.7, -5.6);
    clockGroup.rotation.set(0.1, -0.22, 0);

    const dialRing = new THREE.Mesh(
      new THREE.RingGeometry(2.45, 2.47, 96),
      new THREE.MeshBasicMaterial({ color: YSRCP_BLUE_BRIGHT, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
    );
    clockGroup.add(dialRing);

    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const isMajor = i % 4 === 0;
      const tick = new THREE.Mesh(
        new THREE.PlaneGeometry(isMajor ? 0.02 : 0.01, isMajor ? 0.14 : 0.07),
        new THREE.MeshBasicMaterial({
          color: isMajor ? YSRCP_GREEN_BRIGHT : YSRCP_BLUE_BRIGHT,
          transparent: true,
          opacity: isMajor ? 0.42 : 0.18
        })
      );
      const r = 2.34;
      tick.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      tick.rotation.z = a - Math.PI / 2;
      clockGroup.add(tick);
    }

    const hand1 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.018, 1.35),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 })
    );
    hand1.position.set(-0.48, -0.42, 0.02);
    hand1.rotation.z = -Math.PI * 0.28;
    clockGroup.add(hand1);

    const hand2 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.018, 2.1),
      new THREE.MeshBasicMaterial({ color: YSRCP_GREEN_BRIGHT, transparent: true, opacity: 0.72 })
    );
    hand2.position.set(0.55, -0.82, 0.02);
    hand2.rotation.z = Math.PI * 0.18;
    clockGroup.add(hand2);

    const hub = new THREE.Mesh(
      new THREE.CircleGeometry(0.055, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 })
    );
    hub.position.z = 0.04;
    clockGroup.add(hub);

    this.clockGroup = clockGroup;
    this.timelineGroup.add(clockGroup);

    // 2. Fine Volumetric Vertical YSRCP Light Beam (thin crisp core + soft wide glow)
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 512;
    const bctx = beamCanvas.getContext('2d');
    const bGrad = bctx.createLinearGradient(0, 0, 128, 0);
    bGrad.addColorStop(0, 'rgba(11, 78, 162, 0)');
    bGrad.addColorStop(0.38, 'rgba(46, 123, 255, 0.22)');
    bGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    bGrad.addColorStop(0.62, 'rgba(0, 230, 138, 0.22)');
    bGrad.addColorStop(1, 'rgba(0, 135, 81, 0)');
    bctx.fillStyle = bGrad;
    bctx.fillRect(0, 0, 128, 512);

    const beamVertFade = bctx.createLinearGradient(0, 0, 0, 512);
    beamVertFade.addColorStop(0, 'rgba(0,0,0,0)');
    beamVertFade.addColorStop(0.18, 'rgba(0,0,0,1)');
    beamVertFade.addColorStop(0.88, 'rgba(0,0,0,1)');
    beamVertFade.addColorStop(1, 'rgba(0,0,0,0)');
    bctx.globalCompositeOperation = 'destination-in';
    bctx.fillStyle = beamVertFade;
    bctx.fillRect(0, 0, 128, 512);

    const beamTex = new THREE.CanvasTexture(beamCanvas);
    beamTex.colorSpace = THREE.SRGBColorSpace;
    const lightBeam = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 5.6),
      new THREE.MeshBasicMaterial({
        map: beamTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    lightBeam.position.set(2.15, 1.9, -4.8);
    this.timelineGroup.add(lightBeam);

    // Subtle faint floor sheen where the vertical beam hits (not a bright green circle)
    const poolTex = createGlowTexture('rgba(46, 123, 255, 0.16)', 'rgba(0, 230, 138, 0.06)');
    const floorPool = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      new THREE.MeshBasicMaterial({
        map: poolTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    floorPool.rotation.x = -Math.PI / 2;
    floorPool.position.set(1.6, 0.02, -3.5);
    this.timelineGroup.add(floorPool);

    // 3. Foreground Framed Photo (Ramesh & Y. S. Jagan) replacing walking loop in Section 3
    const fgLoader = new THREE.TextureLoader();
    const fgTex = fgLoader.load('assets/images/event-jagan-meeting-1.jpg');
    fgTex.colorSpace = THREE.SRGBColorSpace;
    const fgGroup = new THREE.Group();
    fgGroup.position.set(-0.25, 0.92, 0.35);

    const fgPhoto = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 1.42),
      new THREE.MeshBasicMaterial({ map: fgTex, side: THREE.FrontSide })
    );
    fgGroup.add(fgPhoto);

    const fgFrame = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 1.48),
      new THREE.MeshBasicMaterial({ color: YSRCP_BLUE_BRIGHT, wireframe: true })
    );
    fgFrame.position.z = -0.01;
    fgGroup.add(fgFrame);
    this.timelineGroup.add(fgGroup);

    // 4. Middle-Top to Right-Middle Curved Timeline + 6 YSRCP Career Cards
    const total = this.timeline.length;
    const railPtsBlue = [];
    const railPtsWhite = [];
    const railPtsGreen = [];

    this.timeline.forEach((item, idx) => {
      const u = idx / (total - 1);
      // Graceful concave curve from middle-top (-1.55, 3.35) to right-middle (+3.35, 1.95)
      const x = THREE.MathUtils.lerp(-1.55, 3.35, u);
      const z = THREE.MathUtils.lerp(-2.5, -4.4, u);
      const curveSag = Math.sin(u * Math.PI) * 0.28;
      const railY = THREE.MathUtils.lerp(3.35, 1.95, u) - curveSag;

      railPtsBlue.push(new THREE.Vector3(x, railY + 0.025, z));
      railPtsWhite.push(new THREE.Vector3(x, railY, z));
      railPtsGreen.push(new THREE.Vector3(x, railY - 0.025, z));

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 16, 16),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? YSRCP_BLUE_BRIGHT : YSRCP_GREEN_BRIGHT })
      );
      dot.position.set(x, railY, z);
      this.timelineGroup.add(dot);

      const yearTex = createYearLabelTexture(item.year, idx % 2 === 0 ? '#ffffff' : '#00e68a');
      const yearLabel = new THREE.Mesh(
        new THREE.PlaneGeometry(0.85, 0.26),
        new THREE.MeshBasicMaterial({ map: yearTex, transparent: true, side: THREE.FrontSide })
      );
      yearLabel.position.set(x, railY + 0.22, z);
      yearLabel.rotation.y = -0.18;
      this.timelineGroup.add(yearLabel);

      const accent = idx % 2 === 0 ? '#3b8bff' : '#00e68a';
      const photoPath = this.gallery[idx % this.gallery.length]?.img;
      const cardMat = new THREE.MeshBasicMaterial({
        map: createTimelineCardTexture(item.year, item.en.title, item.en.desc, null, accent),
        transparent: false,
        side: THREE.FrontSide
      });

      if (photoPath) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          cardMat.map = createTimelineCardTexture(item.year, item.en.title, item.en.desc, img, accent);
          cardMat.needsUpdate = true;
        };
        img.src = photoPath;
      }

      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.26), cardMat);
      card.position.set(x, railY - 0.72, z);
      card.rotation.y = -0.18;
      card.userData = { type: 'timeline', data: item };
      this.timelineGroup.add(card);
      this.interactiveMeshes.push(card);
    });

    const addRailStrand = (pts, color) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 64, 0.01, 8, false),
        new THREE.MeshBasicMaterial({ color })
      );
      this.timelineGroup.add(mesh);
    };
    addRailStrand(railPtsBlue, YSRCP_BLUE_BRIGHT);
    addRailStrand(railPtsWhite, 0xffffff);
    addRailStrand(railPtsGreen, YSRCP_GREEN_BRIGHT);
  }

  initGalleryScene() {
    this.galleryGroup = new THREE.Group();
    this.scene.add(this.galleryGroup);

    const loader = new THREE.TextureLoader();
    const arcRadius = 4.4;

    // Row 1: 5 Real Photos
    this.gallery.forEach((item, idx) => {
      const t = idx / (this.gallery.length - 1) - 0.5;
      const angle = t * Math.PI * 0.88;
      const tex = loader.load(item.img);
      tex.colorSpace = THREE.SRGBColorSpace;

      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 1.12),
        new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
      );
      card.position.set(Math.sin(angle) * arcRadius, 2.25, -Math.cos(angle) * arcRadius + 0.5);
      card.lookAt(0, 1.7, 0.8);
      card.userData = { type: 'photo', data: item };
      this.galleryGroup.add(card);
      this.interactiveMeshes.push(card);
    });

    // Row 2: 4 Election Mandate Stat Panels below the photos
    this.stats.forEach((s, idx) => {
      const t = idx / (this.stats.length - 1) - 0.5;
      const angle = t * Math.PI * 0.72;
      const valText = `${s.prefix || ''}${s.value.toLocaleString('en-IN')}`;
      const tex = createGlassCardTexture(valText, s.en.label, s.en.sub, idx % 2 === 0 ? '#3b8bff' : '#00e68a');
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 0.96),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
      );
      card.position.set(Math.sin(angle) * (arcRadius - 0.25), 1.05, -Math.cos(angle) * (arcRadius - 0.25) + 0.5);
      card.lookAt(0, 1.3, 0.8);
      card.userData = { type: 'stat', data: s };
      this.galleryGroup.add(card);
      this.interactiveMeshes.push(card);
    });
  }

  setScrollProgress(p) {
    this.targetScroll = Math.max(0, Math.min(1, p));
  }

  handleMouseMove(e) {
    this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  handleClick() {
    if (!this.onSelectPanel) return;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    const visibleHit = hits.find((h) => {
      let p = h.object;
      while (p) {
        if (!p.visible) return false;
        p = p.parent;
      }
      return true;
    });
    if (visibleHit) {
      this.onSelectPanel(visibleHit.object.userData);
    }
  }

  handleResize() {
    if (this.disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const elapsed = this.clock.getElapsedTime();
    this.scrollProgress += (this.targetScroll - this.scrollProgress) * 0.085;
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.06;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.06;

    this.mayor.update(elapsed, this.camera);

    this.pillarMeshes.forEach((p, idx) => {
      p.mesh.position.y = p.baseY + Math.sin(elapsed * 1.2 + idx * 0.8) * 0.06;
    });

    const s = this.scrollProgress;

    // Show walking Mayor in Section 2 only (Section 3 has JourneyTimeline, Section 4 has PressClippingsStage)
    this.mayor.root.visible = s > 0.16 && s < 0.38;
    this.universeGroup.visible = s >= 0.17 && s <= 0.37;
    this.timelineGroup.visible = false;
    this.galleryGroup.visible = false;

    // Walk-through zigzag glide: cards pass by one at a time (Right -> Left -> Right -> Left)
    const universeT = (s - 0.17) / 0.2;
    this.universeGroup.position.z = THREE.MathUtils.lerp(0.2, 28.0, universeT);

    const timelineT = (s - 0.39) / 0.22;
    this.timelineGroup.position.x = THREE.MathUtils.lerp(0.6, -0.45, timelineT) + this.mouse.x * 0.18;
    this.timelineGroup.rotation.y = 0;
    if (this.clockGroup) this.clockGroup.rotation.z = Math.sin(elapsed * 0.25) * 0.04;

    this.galleryGroup.position.x = 0.45;
    this.galleryGroup.rotation.y = (s - 0.72) * 1.9 + this.mouse.x * 0.15;

    // Cinematic camera choreography
    let camX = this.mouse.x * 0.28;
    let camY = 1.65 - this.mouse.y * 0.16;
    let camZ = 6.2;

    if (s < 0.2) {
      const t = s / 0.2;
      camZ = THREE.MathUtils.lerp(7.2, 4.5, t);
      camY = THREE.MathUtils.lerp(1.4, 1.68, t) - this.mouse.y * 0.14;
    } else if (s < 0.42) {
      const t = (s - 0.2) / 0.22;
      camZ = THREE.MathUtils.lerp(4.5, 4.1, t);
      camY = 1.68 - this.mouse.y * 0.14;
    } else if (s < 0.64) {
      const t = (s - 0.42) / 0.22;
      camX += THREE.MathUtils.lerp(-1.15, -0.65, t);
      camZ = THREE.MathUtils.lerp(3.9, 3.75, t);
      camY = THREE.MathUtils.lerp(1.25, 1.4, t) - this.mouse.y * 0.16;
    } else if (s < 0.85) {
      const t = (s - 0.64) / 0.21;
      camZ = THREE.MathUtils.lerp(3.45, 3.2, t);
      camY = 1.55 - this.mouse.y * 0.16;
    } else {
      const t = (s - 0.85) / 0.15;
      camZ = THREE.MathUtils.lerp(3.2, 6.4, t);
      camY = THREE.MathUtils.lerp(1.55, 1.75, t);
    }

    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(0, 1.5, -0.6);

    this.composer.render();
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('click', this.onClick);
    if (this.mayor?.dispose) this.mayor.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
