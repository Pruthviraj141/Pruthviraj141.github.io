import { lazy, Suspense } from 'react';
import { HERO_VARIANT } from '../content/hero';
const SelectedHero = HERO_VARIANT === 'boxing'
 ? lazy(() => import('./BoxingHero'))
 : lazy(() => import('./LaptopHero'));
export function HeroArtwork(){return <Suspense fallback={<div className="hero-art-loading" aria-label="Loading hero illustration" />}><SelectedHero /></Suspense>;}
