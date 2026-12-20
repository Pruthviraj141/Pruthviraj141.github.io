import { lazy, Suspense } from 'react';
import BoxingHero from './BoxingHero';
import { HERO_VARIANT } from '../content/hero';
const SelectedHero = HERO_VARIANT === 'boxing'
 ? BoxingHero
 : lazy(() => import('./LaptopHero'));
export function HeroArtwork(){return <Suspense fallback={<div className="hero-art-loading" aria-label="Loading hero illustration" />}><SelectedHero /></Suspense>;}
