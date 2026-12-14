export function createFracturePattern(seed:number,level:string,size:number,rank?:number):{
 paths:string[];
 fragments:{points:string;dx:number;dy:number;rotate:number;scale:number}[];
};
export function createImpactGlass():{
 render(events:unknown[],time:number,position:(event:unknown)=>[number,number],visible?:boolean):void;
 resize():void;
 dispose():void;
};
