// A small pool of deterministic SVG fracture patterns. The same scroll position
// always produces the same crack, fragment positions and opacity.
const NS='http://www.w3.org/2000/svg';
const svgEl=(name,attributes={})=>{const el=document.createElementNS(NS,name);for(const [key,value] of Object.entries(attributes))el.setAttribute(key,String(value));return el;};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function createFracturePattern(seed,level,size,rank=0){
 let state=(seed*1664525+1013904223)>>>0;
 const random=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 const count=rank?[0,10,12,13,15][rank]:level==='power'?10:7;
 const paths=[],fragments=[];
 const angles=Array.from({length:count},(_,i)=>i*Math.PI*2/count+(random()-.5)*.24);
 const rings=rank?[.12,.28,.48,.75,1.05]:level==='power'?[.13,.32,.62,1]:[.2,.47,.85];
 for(let i=0;i<count;i++){
  const angle=angles[i],points=[[0,0]],length=size*(.63+random()*.47);
  for(let step=1;step<=6;step++){
   const radius=length*step/6,twist=(random()-.5)*.24;
   points.push([Math.cos(angle+twist)*radius,Math.sin(angle+twist)*radius]);
  }
  paths.push('M'+points.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L'));
  if(random()>.3){const base=points[3],bend=angle+(random()>.5?.47:-.47);paths.push(`M${base[0].toFixed(1)} ${base[1].toFixed(1)}L${(base[0]+Math.cos(bend)*size*.19).toFixed(1)} ${(base[1]+Math.sin(bend)*size*.19).toFixed(1)}`);}
  for(const fraction of rings){
   if(random()>.82&&fraction>.48)continue;
   const a=angles[i],b=angles[(i+1)%count]+(i===count-1?Math.PI*2:0);
   const r=size*fraction*(.9+random()*.16),mid=(a+b)/2+(random()-.5)*.1;
   paths.push(`M${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}L${(Math.cos(mid)*r*(.98+random()*.1)).toFixed(1)} ${(Math.sin(mid)*r*(.98+random()*.1)).toFixed(1)}L${(Math.cos(b)*r).toFixed(1)} ${(Math.sin(b)*r).toFixed(1)}`);
  }
  const ringsForShards=rank?(rank===1?[0,1]:rank===4?[0,1,2,3]:[0,1,2]):level==='power'?[0,1]:[0];
  for(const band of ringsForShards){
   if(band>0&&random()>.58)continue;
   const a=angles[i],b=angles[(i+1)%count]+(i===count-1?Math.PI*2:0),inner=size*rings[band]*(.84+random()*.1),outer=size*rings[band+1]*(.89+random()*.12),mid=(a+b)/2;
   const points=`${(Math.cos(a)*inner).toFixed(1)},${(Math.sin(a)*inner).toFixed(1)} ${(Math.cos(a+.04)*outer).toFixed(1)},${(Math.sin(a+.04)*outer).toFixed(1)} ${(Math.cos(b-.04)*outer).toFixed(1)},${(Math.sin(b-.04)*outer).toFixed(1)} ${(Math.cos(b)*inner).toFixed(1)},${(Math.sin(b)*inner).toFixed(1)}`;
   fragments.push({points,dx:Math.cos(mid)*size*(.1+random()*.2),dy:Math.sin(mid)*size*(.09+random()*.17),rotate:(random()-.5)*36,scale:1+random()*.17});
  }
 }
 return {paths,fragments};
}

export function createImpactGlass(){
 const layer=document.createElement('div');layer.className='boxing-glass-layer';layer.setAttribute('aria-hidden','true');
 const svg=svgEl('svg',{width:'100%',height:'100%',preserveAspectRatio:'none'});layer.append(svg);document.body.append(layer);
 const slots=Array.from({length:3},()=>{
  const group=svgEl('g'),cracks=svgEl('g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}),fragments=svgEl('g');
  group.append(cracks,fragments);svg.append(group);return {group,cracks,fragments,id:-1,shards:[]};
 });
 function resize(){svg.setAttribute('viewBox',`0 0 ${innerWidth} ${innerHeight}`);for(const slot of slots)slot.id=-1;}
 resize();
 function render(events,time,position,visible=true){
  layer.style.visibility=visible?'visible':'hidden';if(!visible)return;
  const active=events.filter(e=>time>=e.time&&time<e.time+e.life).sort((a,b)=>b.time-a.time).slice(0,3);
  slots.forEach((slot,index)=>{
   const e=active[index];if(!e){slot.group.style.display='none';return;}
   slot.group.style.display='';
   if(slot.id!==e.id){
    slot.id=e.id;slot.cracks.replaceChildren();slot.fragments.replaceChildren();slot.shards=[];
    const radius=(e.rank?Math.max(innerWidth,innerHeight)*[0,.91,.99,1.03,1.08][e.rank]:e.level==='power'?Math.min(innerWidth,innerHeight)*.36:Math.min(innerWidth,innerHeight)*.19);
    const shape=createFracturePattern(e.id+1+e.rank*37,e.level,radius,e.rank);
    for(const d of shape.paths)slot.cracks.append(svgEl('path',{d}));
    for(const shard of shape.fragments){const polygon=svgEl('polygon',{points:shard.points});slot.fragments.append(polygon);slot.shards.push({polygon,...shard});}
    slot.cracks.setAttribute('stroke-width',e.level==='signature'?'.95':e.level==='power'?'.85':'.7');
   }
   const age=time-e.time,rise=smooth(age/(e.rank?.11:.12)),hold=e.rank?[0,.38,.52,.68,.9][e.rank]:.17;
   const fall=1-smooth((age-hold)/(e.life-hold));
   const [x,y]=position(e);slot.group.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.17+.83*rise).toFixed(3)})`);
   slot.group.style.opacity=String(rise*fall*(e.rank?[0,.64,.7,.76,.82][e.rank]:e.level==='power'?.55:.34));
   const fly=smooth((age-.12)/(e.rank?.64+e.rank*.18:.54));
   slot.fragments.style.opacity=String((e.rank?[0,.3,.4,.48,.57][e.rank]:e.level==='power'?.26:.12)*(1-smooth((age-e.life*.64)/(e.life*.34))));
   for(const shard of slot.shards)shard.polygon.setAttribute('transform',`translate(${(shard.dx*fly).toFixed(1)} ${(shard.dy*fly).toFixed(1)}) rotate(${(shard.rotate*fly).toFixed(1)}) scale(${(1+(shard.scale-1)*fly).toFixed(2)})`);
  });
 }
 return {render,resize,dispose(){layer.remove();}};
}
