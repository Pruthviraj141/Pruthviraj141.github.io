// A small pool of deterministic SVG fracture patterns. The same scroll position
// always produces the same crack, fragment positions and opacity.
const NS='http://www.w3.org/2000/svg';
const svgEl=(name,attributes={})=>{const el=document.createElementNS(NS,name);for(const [key,value] of Object.entries(attributes))el.setAttribute(key,String(value));return el;};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function pattern(seed,level,size){
 let state=(seed*1664525+1013904223)>>>0;
 const random=()=>((state=(state*1664525+1013904223)>>>0)/4294967296);
 const count=level==='signature'?11:level==='power'?9:7;
 const paths=[],fragments=[];
 const angles=Array.from({length:count},(_,i)=>i*Math.PI*2/count+(random()-.5)*.18);
 for(let i=0;i<count;i++){
  const angle=angles[i],points=[[0,0]],length=size*(.63+random()*.47);
  for(let step=1;step<=5;step++){
   const radius=length*step/5,twist=(random()-.5)*.28;
   points.push([Math.cos(angle+twist)*radius,Math.sin(angle+twist)*radius]);
  }
  paths.push('M'+points.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L'));
  if(random()>.45){const base=points[3],bend=angle+(random()>.5?.42:-.42);paths.push(`M${base[0].toFixed(1)} ${base[1].toFixed(1)}L${(base[0]+Math.cos(bend)*size*.16).toFixed(1)} ${(base[1]+Math.sin(bend)*size*.16).toFixed(1)}`);}
  for(const fraction of [.27,.55]){
   if(random()>.65)continue;
   const a=angles[i],b=angles[(i+1)%count]+(i===count-1?Math.PI*2:0);
   const r=size*fraction,mid=(a+b)/2+(random()-.5)*.08;
   paths.push(`M${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}L${(Math.cos(mid)*r*1.04).toFixed(1)} ${(Math.sin(mid)*r*1.04).toFixed(1)}L${(Math.cos(b)*r).toFixed(1)} ${(Math.sin(b)*r).toFixed(1)}`);
  }
  if(i<8){
   const a=angles[i],b=angles[(i+1)%count]+(i===count-1?Math.PI*2:0),r=Math.min(size*.18,85)+random()*35;
   const points=`${(Math.cos(a)*r).toFixed(1)},${(Math.sin(a)*r).toFixed(1)} ${(Math.cos(b)*r).toFixed(1)},${(Math.sin(b)*r).toFixed(1)} ${(Math.cos((a+b)/2)*r*1.4).toFixed(1)},${(Math.sin((a+b)/2)*r*1.4).toFixed(1)}`;
   fragments.push({points,dx:Math.cos((a+b)/2)*size*(.11+random()*.16),dy:Math.sin((a+b)/2)*size*(.11+random()*.16),rotate:(random()-.5)*28});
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
    const radius=(e.level==='signature'?Math.max(innerWidth,innerHeight)*1.2:e.level==='power'?Math.min(innerWidth,innerHeight)*.36:Math.min(innerWidth,innerHeight)*.19);
    const shape=pattern(e.id+1,e.level,radius);
    for(const d of shape.paths)slot.cracks.append(svgEl('path',{d}));
    for(const shard of shape.fragments){const polygon=svgEl('polygon',{points:shard.points});slot.fragments.append(polygon);slot.shards.push({polygon,...shard});}
    slot.cracks.setAttribute('stroke-width',e.level==='signature'?'.95':e.level==='power'?'.85':'.7');
   }
   const age=time-e.time,rise=smooth(age/.11),hold=e.level==='signature'?.75:.17;
   const fall=1-smooth((age-hold)/(e.life-hold));
   const [x,y]=position(e);slot.group.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.17+.83*rise).toFixed(3)})`);
   slot.group.style.opacity=String(rise*fall*(e.level==='light'?.38:e.level==='power'?.6:.75));
   const fly=smooth((age-.13)/(e.level==='signature'?1.15:.5));
   slot.fragments.style.opacity=String((e.level==='light'?.22:.4)*(1-smooth((age-e.life*.55)/(e.life*.4))));
   for(const shard of slot.shards)shard.polygon.setAttribute('transform',`translate(${(shard.dx*fly).toFixed(1)} ${(shard.dy*fly).toFixed(1)}) rotate(${(shard.rotate*fly).toFixed(1)})`);
  });
 }
 return {render,resize,dispose(){layer.remove();}};
}
