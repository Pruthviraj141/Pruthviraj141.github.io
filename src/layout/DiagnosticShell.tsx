import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Code2, Gauge, Sparkles } from 'lucide-react';

export function DiagnosticShell() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from('.diagnostic-card', { opacity: 0, y: 12, duration: 0.45, ease: 'power2.out' });
  }, { scope: root });

  return (
    <main ref={root} className="min-h-screen bg-neutral-950 px-6 py-12 text-neutral-100 sm:px-10">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl items-center">
        <section className="diagnostic-card w-full rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/20 sm:p-10">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.24em] text-emerald-300">Environment scaffold</p>
          <h1 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-5xl">Portfolio foundation ready for content.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-400">This intentionally minimal screen verifies React, TypeScript, Tailwind, GSAP lifecycle cleanup, and responsive layout without pre-empting the future portfolio direction.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <Status icon={<Code2 size={18} />} label="React + TypeScript" />
            <Status icon={<Sparkles size={18} />} label="GSAP + ScrollTrigger" />
            <Status icon={<Gauge size={18} />} label="Performance-first" />
          </div>
        </section>
      </div>
    </main>
  );
}

function Status({ icon, label }: { icon: ReactNode; label: string }) {
  return <div className="flex min-h-11 items-center gap-3 rounded-xl border border-white/10 px-3 text-sm text-neutral-300">{icon}<span>{label}</span></div>;
}
