export const PERFORMANCE_SECONDS: number;
export interface BoxingScene {
 setProgress(progress: number): void;
 setSound(engine: import('./boxingSound').BoxingSound | null): void;
 skipSound(): void;
 signatureProgress: number;
 segments: {start:number;end:number;label:string}[];
 capture(): string;
 dispose(): void;
}
export function createCinematic(host:HTMLElement,url:string,options?:{capture?:boolean;onProgress?:(progress:number,label:string)=>void}):Promise<BoxingScene>;
