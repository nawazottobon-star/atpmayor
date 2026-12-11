import { useEffect, useRef } from 'react';
import { PILLARS, TIMELINE, GALLERY_PANELS, MANDATE_STATS } from '../data.js';
import { AuraPortfolioScene } from '../scene3d.js';

export default function SceneCanvas({ isLiteMode, onFallback, onSelectPanel, onScrollProgress }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (isLiteMode) {
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
      return;
    }

    try {
      sceneRef.current = new AuraPortfolioScene(canvasRef.current, {
        pillars: PILLARS,
        timeline: TIMELINE,
        gallery: GALLERY_PANELS,
        stats: MANDATE_STATS,
        onSelectPanel
      });
    } catch (err) {
      console.warn('WebGL unavailable, switching to 2D Lite mode:', err);
      onFallback();
      return;
    }

    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      if (sceneRef.current) sceneRef.current.setScrollProgress(progress);
      if (onScrollProgress) onScrollProgress(progress);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
    };
  }, [isLiteMode, onFallback, onSelectPanel, onScrollProgress]);

  return <canvas id="bg-canvas" ref={canvasRef} aria-hidden="true" />;
}
