export interface BoxingSound {
 enable(): Promise<boolean>;
 mute(): void;
 silence(): void;
 skip(): void;
 cursorImpact(x:number,volume:number):void;
 sample(previous:number,current:number,events:unknown[]):void;
 sync(time:number,events:unknown[]):void;
 dispose():void;
 readonly enabled:boolean;
 readonly ready:boolean;
 readonly lastTime:number;
}
export function createBoxingSound(baseUrl:string):BoxingSound;
