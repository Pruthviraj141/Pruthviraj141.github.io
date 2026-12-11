import { useEffect, useRef } from 'react';

export function DeveloperStudio() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import('./studioScene').then(({ mountStudio }) => {
      if (!disposed && host.current) cleanup = mountStudio(host.current);
    }).catch(() => { /* The local poster remains visible when WebGL is unavailable. */ });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <div className="developer-studio" ref={host}>
    <video className="studio-poster" poster="./studio/workspace.webp" controls playsInline preload="none" aria-label="Illustrative developer workspace animation"><source src="./studio/code-to-product.webm" type="video/webm" /></video>
    <div className="studio-caption"><span>The developer’s studio</span><span>Illustration · scroll to explore</span></div>
  </div>;
}
