export type FlowPoint={x:number;y:number};
/** Original rounded routing, informed by React Flow's smooth-step technique.
 * Nodes and routes share a viewBox, so resizing cannot separate their geometry. */
export function matrixPoints(count:number):FlowPoint[]{
  return Array.from({length:count},(_,i)=>({x:count%2===1&&i===count-1?160:(Math.floor(i/2)%2?1-i%2:i%2)?244:76,y:42+Math.floor(i/2)*96}));
}
export function roundedConnection(a:FlowPoint,b:FlowPoint){
  if(a.x===b.x||a.y===b.y)return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  const mid=(a.y+b.y)/2,r=Math.min(18,Math.abs(b.x-a.x)/3,Math.abs(b.y-a.y)/4),sx=Math.sign(b.x-a.x),sy=Math.sign(b.y-a.y);
  return `M${a.x} ${a.y} L${a.x} ${mid-r*sy} Q${a.x} ${mid} ${a.x+r*sx} ${mid} L${b.x-r*sx} ${mid} Q${b.x} ${mid} ${b.x} ${mid+r*sy} L${b.x} ${b.y}`;
}
export function labelLines(label:string,limit=18){
  const words=label.split(' '),lines=[''];
  for(const word of words){const last=lines.length-1;if(lines[last]&&`${lines[last]} ${word}`.length>limit)lines.push(word);else lines[last]+=(lines[last]?' ':'')+word;}
  return lines;
}
export function systemPoints(id:string,count:number,mobile:boolean):FlowPoint[]{
  if(mobile)return matrixPoints(count);
  if(count===3)return [{x:100,y:85},{x:450,y:245},{x:800,y:85}];
  if(count===4)return [{x:100,y:85},{x:340,y:85},{x:570,y:245},{x:800,y:245}];
  const maps:Record<string,FlowPoint[]>={
    blucare:[{x:100,y:85},{x:310,y:85},{x:450,y:245},{x:660,y:245},{x:800,y:85}],
    signvision:[{x:100,y:245},{x:275,y:85},{x:450,y:245},{x:625,y:85},{x:800,y:245}],
    bookmymark:[{x:100,y:85},{x:300,y:85},{x:480,y:245},{x:690,y:245},{x:800,y:85}],
    medbill:[{x:100,y:85},{x:310,y:85},{x:520,y:85},{x:790,y:245},{x:520,y:245}],
  };
  return maps[id].slice(0,count);
}
