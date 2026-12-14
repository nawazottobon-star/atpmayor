import { useEffect, useRef } from 'react';
import { PILLARS, TIMELINE, GALLERY_PANELS, MANDATE_STATS } from '../data.js';
import { AuraPortfolioScene } from '../scene3d.js';

export default function SceneCanvas({ isLiteMode, onFallback, onSelectPanel, sectionRef }) {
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
      if (!sceneRef.current || !sectionRef?.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      sceneRef.current.setScrollProgress(progress);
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
  }, [isLiteMode, onFallback, onSelectPanel, sectionRef]);

  return <canvas className="universe-canvas" ref={canvasRef} aria-hidden="true" />;
}
