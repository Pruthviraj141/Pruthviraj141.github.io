/** Cache SVG geometry once, then update only attributes during scroll.
 * Every packet and trace uses the very same responsive paths as the drawing. */
export function createSvgFlow(root: Element, packet: SVGCircleElement) {
  const edges=Array.from(root.querySelectorAll<SVGPathElement>('[data-flow-edge]'));
  // Fresh geometry avoids browser caches of a mounted path's previous `d` on resize.
  const geometry=edges.map(path=>{const copy=document.createElementNS('http://www.w3.org/2000/svg','path');copy.setAttribute('d',path.getAttribute('d')!);return copy;});
  const lengths=geometry.map(path=>path.getTotalLength());
  const cumulative=[0];
  lengths.forEach(length=>cumulative.push(cumulative[cumulative.length-1]+length));
  const total=cumulative[cumulative.length-1]||1;
  let heldAt:number|null=null;
  // Sampling avoids geometry reads in high-frequency scroll updates.
  const samples=geometry.map((path,i)=>Array.from({length:129},(_,j)=>path.getPointAtLength(lengths[i]*j/128)));
  root.querySelectorAll<SVGPathElement>('[data-flow-direction]').forEach((arrow,i)=>{
    const a=geometry[i].getPointAtLength(lengths[i]*.5),b=geometry[i].getPointAtLength(lengths[i]*.5+1);
    arrow.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`);
  });
  return {
    hold:()=>{heldAt=window.scrollY;},
    canScroll:()=>{if(heldAt!==null&&Math.abs(window.scrollY-heldAt)<2)return false;heldAt=null;return true;},
    stageProgress:(stage:number)=>cumulative[stage]/total,
    render(progress:number){
      const distance=Math.max(0,Math.min(1,progress))*total;
      let edge=lengths.findIndex((_,i)=>distance<=cumulative[i+1]);
      if(edge<0)edge=lengths.length-1;
      const local=Math.max(0,Math.min(1,(distance-cumulative[edge])/lengths[edge]));
      const sample=local*128, lower=Math.min(127,Math.floor(sample)),blend=sample-lower;
      const a=samples[edge][lower],b=samples[edge][lower+1];
      packet.setAttribute('transform',`translate(${a.x+(b.x-a.x)*blend} ${a.y+(b.y-a.y)*blend})`);
      edges.forEach((path,i)=>path.style.strokeDashoffset=String(1-Math.max(0,Math.min(1,(distance-cumulative[i])/lengths[i]))));
      return edge+(local>=.5?1:0);
    },
  };
}
