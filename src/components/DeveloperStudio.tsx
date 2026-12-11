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
    <img className="studio-poster" src="./studio/workspace.webp" alt="Illustrated developer workspace with a laptop and mobile device" width="960" height="720" />
    <div className="studio-caption"><span>The developer’s studio</span><span>Illustration · scroll to explore</span></div>
  </div>;
}
