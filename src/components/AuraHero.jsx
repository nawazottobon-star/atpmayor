import { useEffect, useRef, useState } from 'react';

/**
 * AURA-style Hero Section:
 * - Plays mayor-hero.mp4 completely from start to finish on pure black
 * - Clean WebGL key (uses maxRGB so blue YSRCP scarf stays 100% solid, zero thick black border, zero white spots)
 * - Giant YSRCP tri-color RAMESH wordmark rises up cinematically at the end behind his Namaskaram pose
 */
export default function AuraHero({ onEnter, lang, fullName, title }) {
  const canvasRef = useRef(null);
  const [risen, setRisen] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const video = document.createElement('video');
    video.src = 'assets/mayor-hero.mp4';
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;

    const onTimeUpdate = () => {
      if (video.duration && video.currentTime >= video.duration - 1.4) {
        setRisen(true);
      }
    };
    const onEnded = () => {
      setRisen(true);
      video.pause();
    };
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);

    video.play().catch(() => {
      const resume = () => {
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

      float getVal(vec2 uv) {
        vec3 c = texture2D(uTex, uv).rgb;
        return max(c.r, max(c.g, c.b));
      }

      void main() {
        vec4 tex = texture2D(uTex, vUv);
        // Use max(R,G,B) so saturated YSRCP royal blue & green scarf never drops out
        float val = max(tex.r, max(tex.g, tex.b));

        float d = 0.004;
        float nMax = max(
          max(getVal(vUv + vec2(d, 0.0)), getVal(vUv - vec2(d, 0.0))),
          max(getVal(vUv + vec2(0.0, d)), getVal(vUv - vec2(0.0, d)))
        );

        // Mask out tiny bottom-right Gemini sparkle watermark
        float wmMask = 1.0 - smoothstep(0.78, 0.86, vUv.x) * smoothstep(0.82, 0.90, vUv.y);
        float edgeX = smoothstep(0.0, 0.015, vUv.x) * (1.0 - smoothstep(0.985, 1.0, vUv.x));
        float edgeY = smoothstep(0.01, 0.04, vUv.y) * (1.0 - smoothstep(0.88, 0.98, vUv.y));

        // Clean tight matte (eliminates black border around shoulders & shirt)
        float outerKey = smoothstep(0.09, 0.16, val);

        // Inner face/chin/mustache/hair ellipse (100% solid alpha=1.0 across entire face, mustache & chin beard)
        float faceDist = length(vec2((vUv.x - 0.50) / 0.105, (vUv.y - 0.19) / 0.155));
        float inFaceCore = 1.0 - smoothstep(0.92, 1.0, faceDist);
        float keyAlpha = max(outerKey, inFaceCore);

        float alpha = keyAlpha * wmMask * edgeX * edgeY;
        if (alpha < 0.25) discard;

        gl_FragColor = vec4(tex.rgb, max(inFaceCore, smoothstep(0.25, 0.9, alpha)));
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
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, []);

  const letters = ['R', 'A', 'M', 'E', 'S', 'H'];

  return (
    <div className="aura-hero-wrap">
      {/* z-0: Background radial glow */}
      <div className="aura-hero-glow" aria-hidden="true" />

      {/* z-10: Staggered 3D Rise-Up & YSRCP Shimmer RAMESH Wordmark */}
      <div className={`aura-hero-giant ${risen ? 'is-risen' : ''}`} aria-hidden="true">
        {letters.map((ch, idx) => (
          <span
            key={ch + idx}
            className="aura-letter"
            style={{ '--l-idx': idx }}
          >
            {ch}
          </span>
        ))}
      </div>

      {/* z-20: Keyed Full-Length South Indian Hero Intro Video (normal opaque blend) */}
      <canvas ref={canvasRef} className="aura-hero-video-canvas" />

      {/* z-30: Bottom-left editorial lockup */}
      <div className={`aura-hero-meta ${risen ? 'is-risen' : ''}`}>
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
