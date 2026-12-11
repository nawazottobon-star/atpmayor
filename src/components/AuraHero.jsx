import { useEffect, useRef, useState } from 'react';

/**
 * AURA-style Hero Section:
 * - Giant glowing RAMESH wordmark behind the keyed South Indian Hero intro video (assets/mayor-hero.mp4)
 * - WebGL luma-key shader removes pure black studio & bottom-right watermark cleanly
 * - Plays once on load, holds gracefully on the final Namaskaram pose, with Sound & Replay controls
 */
export default function AuraHero({ scrollP, onEnter, lang, fullName, title }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const video = document.createElement('video');
    video.src = 'assets/mayor-hero.mp4';
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    videoRef.current = video;

    const START_OFFSET = 1.6; // Skip the opening foot-only shot

    const onLoadedMeta = () => {
      if (video.currentTime < START_OFFSET) {
        video.currentTime = START_OFFSET;
      }
      video.play().catch(() => {});
    };
    video.addEventListener('loadedmetadata', onLoadedMeta);

    const onEnded = () => {
      // Hold gracefully on the final Namaskaram frame
      setEnded(true);
      video.pause();
    };
    video.addEventListener('ended', onEnded);

    video.play().catch(() => {
      const resume = () => {
        if (video.currentTime < START_OFFSET) video.currentTime = START_OFFSET;
        video.play().catch(() => {});
        window.removeEventListener('pointerdown', resume);
      };
      window.addEventListener('pointerdown', resume, { once: true });
    });

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = vec2(aPos.x * 0.5 + 0.5, 1.0 - (aPos.y * 0.5 + 0.5));
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision mediump float;
      uniform sampler2D uTex;
      varying vec2 vUv;

      float getLum(vec2 uv) {
        vec3 c = texture2D(uTex, uv).rgb;
        return dot(c, vec3(0.299, 0.587, 0.114));
      }

      void main() {
        vec4 tex = texture2D(uTex, vUv);
        float lum = dot(tex.rgb, vec3(0.299, 0.587, 0.114));

        // Sample neighborhood so dark facial features (moustache, eyebrows, eyes) stay 100% solid
        float d = 0.012;
        float nMax = max(
          max(getLum(vUv + vec2(d, 0.0)), getLum(vUv - vec2(d, 0.0))),
          max(getLum(vUv + vec2(0.0, d)), getLum(vUv - vec2(0.0, d)))
        );

        // Mask out tiny bottom-right Gemini sparkle watermark
        float wmMask = 1.0 - smoothstep(0.78, 0.86, vUv.x) * smoothstep(0.82, 0.90, vUv.y);
        // Never slice arms/shoulders; only feather extreme 2% edges & bottom fade
        float edgeX = smoothstep(0.0, 0.02, vUv.x) * (1.0 - smoothstep(0.98, 1.0, vUv.x));
        float edgeY = smoothstep(0.01, 0.05, vUv.y) * (1.0 - smoothstep(0.88, 0.98, vUv.y));

        // Clean outer key + protect inner dark facial features (hair, eyebrows, moustache)
        float outerKey = smoothstep(0.11, 0.22, lum);
        float innerFeature = smoothstep(0.22, 0.34, nMax);
        float keyAlpha = max(outerKey, innerFeature * smoothstep(0.01, 0.03, lum));

        float alpha = keyAlpha * wmMask * edgeX * edgeY;
        if (alpha < 0.03) discard;

        // De-fringe dark studio spill on semi-transparent shirt/shoulder borders
        vec3 rgb = mix(tex.rgb, max(tex.rgb, vec3(0.82)), (1.0 - alpha) * smoothstep(0.22, 0.5, vUv.y));
        gl_FragColor = vec4(rgb, alpha);
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    let rafId = null;
    const render = () => {
      rafId = requestAnimationFrame(render);
      if (video.readyState >= 2) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth || 720;
          canvas.height = video.videoHeight || 1280;
          gl.viewport(0, 0, canvas.width, canvas.height);
        }
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
    render();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener('loadedmetadata', onLoadedMeta);
      video.removeEventListener('ended', onEnded);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, []);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const replayIntro = () => {
    const v = videoRef.current;
    if (!v) return;
    setEnded(false);
    v.currentTime = 1.6;
    v.play().catch(() => {});
  };

  const scale = 1 + Math.min(0.28, scrollP * 1.4);

  return (
    <div className="aura-hero-wrap" style={{ transform: `scale(${scale})` }}>
      {/* Giant AURA-style RAMESH wordmark behind the keyed video */}
      <div className="aura-hero-giant" aria-hidden="true">RAMESH</div>

      {/* Keyed South Indian Hero Intro Video */}
      <canvas ref={canvasRef} className="aura-hero-video-canvas" />

      {/* Bottom-left editorial lockup matching AURA */}
      <div className="aura-hero-meta">
        <h1 className="aura-hero-name">{fullName}</h1>
        <p className="aura-hero-title">{title}</p>
        <div className="aura-hero-actions">
          <button type="button" className="cta-pill" onClick={onEnter}>
            {lang === 'en' ? 'ENTER JOURNEY ↓' : 'ప్రయాణం చూడండి ↓'}
          </button>
        </div>
      </div>
    </div>
  );
}
