import { useEffect, useRef, useState } from 'react';

/**
 * Ultra-smooth, single-pass 3D-depth particle portrait Hero:
 * - Zero canvas resets (refs for introStep & scrollP)
 * - Face-preserving tone mapping + Sobel edge boost so his face is crystal clear
 * - Single smooth ease-out assembly (no bouncing/zooming)
 */
export default function ParticleHero({ scrollP, onEnter, lang, subtitle }) {
  const canvasRef = useRef(null);
  const introStepRef = useRef(0);
  const scrollPRef = useRef(0);
  const [introStep, setIntroStep] = useState(0);

  introStepRef.current = introStep;
  scrollPRef.current = scrollP;

  useEffect(() => {
    const t1 = setTimeout(() => setIntroStep(1), 420);
    const t2 = setTimeout(() => setIntroStep(2), 900);
    const t3 = setTimeout(() => setIntroStep(3), 1300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    let rafId = null;
    let particles = [];
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, px: -9999, py: -9999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      mouse.px = e.clientX * dpr;
      mouse.py = e.clientY * dpr;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    const img = new Image();
    img.src = 'assets/images/mayor-portrait.jpg';
    img.onload = () => {
      const sampleW = 240;
      const sampleH = 300;
      const off = document.createElement('canvas');
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;

      // Compute luminance buffer for Sobel edge detection (makes eyes, nose, beard, collar sharp!)
      const lumBuf = new Float32Array(sampleW * sampleH);
      for (let i = 0; i < sampleW * sampleH; i++) {
        const idx = i * 4;
        lumBuf[i] = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
      }

      const cw = canvas.width;
      const ch = canvas.height;
      const portraitH = ch * 0.72;
      const portraitW = (portraitH * sampleW) / sampleH;

      particles = [];

      const isInsideSubject = (u, v) => {
        const headDist = Math.hypot((u - 0.505) / 0.23, (v - 0.27) / 0.205);
        if (headDist <= 1.0) return true;
        if (v >= 0.42 && v <= 0.52 && Math.abs(u - 0.5) <= 0.15) return true;
        if (v > 0.46) {
          const shoulderHalfW = Math.min(0.48, 0.17 + (v - 0.46) * 1.4);
          if (Math.abs(u - 0.5) <= shoulderHalfW) return true;
        }
        return false;
      };

      for (let y = 1; y < sampleH - 1; y += 1) {
        for (let x = 1; x < sampleW - 1; x += 1) {
          const u = x / sampleW;
          const v = y / sampleH;
          if (!isInsideSubject(u, v)) continue;

          const idx = y * sampleW + x;
          const lum = lumBuf[idx];

          // Sobel gradient for facial feature sharpness
          const gx =
            -lumBuf[(y - 1) * sampleW + (x - 1)] +
            lumBuf[(y - 1) * sampleW + (x + 1)] -
            2 * lumBuf[y * sampleW + (x - 1)] +
            2 * lumBuf[y * sampleW + (x + 1)] -
            lumBuf[(y + 1) * sampleW + (x - 1)] +
            lumBuf[(y + 1) * sampleW + (x + 1)];
          const gy =
            -lumBuf[(y - 1) * sampleW + (x - 1)] -
            2 * lumBuf[(y - 1) * sampleW + x] -
            lumBuf[(y - 1) * sampleW + (x + 1)] +
            lumBuf[(y + 1) * sampleW + (x - 1)] +
            2 * lumBuf[(y + 1) * sampleW + x] +
            lumBuf[(y + 1) * sampleW + (x + 1)];
          const edge = Math.min(1, Math.hypot(gx, gy) * 1.4);

          // Lift midtones on face (v < 0.52) while taming bright white shirt (v >= 0.52)
          const isFace = v < 0.52;
          const tone = isFace
            ? Math.pow(lum, 0.65) * 0.85 + edge * 0.45
            : Math.pow(lum, 1.35) * 0.55 + edge * 0.55;

          const intensity = Math.max(0, Math.min(1, tone));
          if (intensity < 0.14) continue;

          // Smooth density probability (no solid white blobs)
          const prob = isFace ? 0.25 + intensity * 0.68 : 0.18 + intensity * 0.48;
          if (Math.random() > prob) continue;

          const bottomFade = v > 0.78 ? Math.max(0, 1 - (v - 0.78) / 0.22) : 1;
          if (Math.random() > bottomFade) continue;

          const jitterX = (Math.random() - 0.5) * (portraitW / sampleW) * 1.35;
          const jitterY = (Math.random() - 0.5) * (portraitH / sampleH) * 1.35;
          const tx = (u - 0.5) * portraitW + jitterX;
          const ty = (v - 0.48) * portraitH + jitterY;
          const tz = (intensity - 0.4) * 120 * dpr;

          // Start from gentle cosmic scatter, converge in ONE smooth pass
          const angle = Math.random() * Math.PI * 2;
          const dist = 140 + Math.random() * 480;
          particles.push({
            x: Math.cos(angle) * dist * dpr,
            y: Math.sin(angle) * dist * dpr,
            z: (Math.random() - 0.5) * 320 * dpr,
            tx,
            ty,
            tz,
            size: (0.65 + intensity * 0.85) * dpr,
            alpha: (0.28 + intensity * 0.72) * bottomFade,
            isBg: false
          });
        }
      }

      // Subtle starfield dust
      for (let s = 0; s < 450; s++) {
        particles.push({
          x: (Math.random() - 0.5) * cw,
          y: (Math.random() - 0.5) * ch,
          z: 0,
          tx: 0,
          ty: 0,
          tz: 0,
          size: (0.5 + Math.random() * 0.7) * dpr,
          alpha: 0.12 + Math.random() * 0.26,
          isBg: true
        });
      }
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const cw = canvas.width;
      const ch = canvas.height;
      const cx = cw * 0.5;
      const cy = ch * 0.43;

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, ch);

      if (particles.length === 0) return;

      const step = introStepRef.current;
      const sProgress = scrollPRef.current;
      const disperse = Math.min(1, Math.max(0, sProgress * 6.5));
      const ease = step >= 3 ? 0.095 : step === 2 ? 0.045 : 0.004;

      const rotY = mouse.x * 0.18;
      const rotX = -mouse.y * 0.12;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const fov = 950 * dpr;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (p.isBg) {
          ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (1 - disperse)})`;
          ctx.fillRect(cx + p.x, cy + p.y, p.size, p.size);
          continue;
        }

        if (disperse > 0.03) {
          p.x += p.x * 0.055 * disperse;
          p.y += p.y * 0.055 * disperse - 1.4 * disperse;
          p.z += 10 * disperse;
        } else {
          // Pure exponential ease-out (zero bounce/overshoot!)
          p.x += (p.tx - p.x) * ease;
          p.y += (p.ty - p.y) * ease;
          p.z += (p.tz - p.z) * ease;
        }

        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        const scale = fov / Math.max(150, fov - z2);
        let sx = cx + x1 * scale;
        let sy = cy + y2 * scale;

        // Gentle cursor ripple
        const mdx = sx - mouse.px;
        const mdy = sy - mouse.py;
        const dist2 = mdx * mdx + mdy * mdy;
        const rad = 7500 * dpr;
        if (dist2 < rad && dist2 > 1) {
          const push = (1 - dist2 / rad) * 14 * dpr;
          const inv = 1 / Math.sqrt(dist2);
          sx += mdx * inv * push;
          sy += mdy * inv * push;
        }

        const r = Math.max(0.45, p.size * scale * 0.52);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * (1 - disperse * 0.85)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    tick();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []); // Empty deps: NEVER resets or restarts!

  return (
    <div className="particle-hero-wrap">
      <canvas ref={canvasRef} className="particle-hero-canvas" />

      <div className={`kinetic-wordmark step-${introStep}`}>
        {introStep === 0 && <span className="kinetic-bang">!</span>}
        {introStep === 1 && <span className="kinetic-word">RAMESH</span>}
        {introStep >= 2 && (
          <div className="hero-title-lockup">
            <div className="hero-metallic-word">RAMESH</div>
            <div className="hero-sub-row">
              <span className="hero-role-sub">{subtitle}</span>
              <button type="button" className="cta-luxury" onClick={onEnter}>
                {lang === 'en' ? 'ENTER JOURNEY ↓' : 'ప్రయాణం చూడండి ↓'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
