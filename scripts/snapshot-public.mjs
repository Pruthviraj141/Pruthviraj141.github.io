import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const ap='src/content/activity.json', bp='src/content/blogs.json';
const activity=JSON.parse(await fs.readFile(ap,'utf8'));
const oldBlogs=JSON.parse(await fs.readFile(bp,'utf8'));
const updated=new Date(Date.now()+330*60*1000).toISOString().slice(0,10);
const valid=n=>Number.isSafeInteger(n)&&n>=0;
const iso=d=>d.toISOString().slice(0,10);
let successes=0;
const warn=(name,e)=>console.warn(name+' refresh failed; retaining last good snapshot: '+e.message);
async function request(url,options={}){
 let last;
 for(let i=0;i<3;i++){
  try{
   const r=await fetch(url,{...options,signal:AbortSignal.timeout(15000),headers:{'User-Agent':'PortfolioRefresh/1.0',...options.headers}});
   if(!r.ok)throw Error('HTTP '+r.status);
   return r;
  }catch(e){last=e;if(i<2)await new Promise(r=>setTimeout(r,1000*(i+1)));}
 }
 throw last;
}
async function save(path,value){await fs.writeFile(path+'.tmp',JSON.stringify(value,null,2)+'\n');await fs.rename(path+'.tmp',path);}
let dates=[];
try{
 const q='{user(login:"Pruthviraj141"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}';
 const result=JSON.parse(execFileSync('gh',['api','graphql','-f','query='+q],{encoding:'utf8',timeout:30000}));
 const c=result.data?.user?.contributionsCollection?.contributionCalendar;
 if(result.errors?.length||!c||!valid(c.totalContributions))throw Error('Invalid GitHub response');
 const days=c.weeks.flatMap(w=>w.contributionDays).map(d=>({date:d.date,count:d.contributionCount}));
 if(days.length<350||days.length>378||days.some(d=>!(/^\d{4}-\d{2}-\d{2}$/.test(d.date))||!valid(d.count))||new Set(days.map(d=>d.date)).size!==days.length)throw Error('Invalid calendar');
 dates=days.map(d=>d.date);
 activity.github={updated,source:'https://github.com/Pruthviraj141',total:c.totalContributions,days};
 successes++;
}catch(e){warn('GitHub',e);}
if(!dates.length){
 const end=new Date(updated+'T00:00:00Z'),start=new Date(end);
 start.setUTCDate(start.getUTCDate()-364);start.setUTCDate(start.getUTCDate()-start.getUTCDay());
 for(let d=new Date(start);d<=end;d.setUTCDate(d.getUTCDate()+1))dates.push(iso(d));
}
try{
 const counts=new Map();
 for(const year of new Set(dates.map(d=>Number(d.slice(0,4))))){
  const r=await request('https://leetcode.com/graphql/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query Calendar($year:Int){matchedUser(username:"pruthvigavhane"){userCalendar(year:$year){submissionCalendar}}}',variables:{year}})});
  const data=await r.json(),raw=data.data?.matchedUser?.userCalendar?.submissionCalendar;
  if(data.errors?.length||typeof raw!=='string')throw Error('Invalid LeetCode response');
  const entries=JSON.parse(raw);
  if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Invalid submission calendar');
  for(const [t,c] of Object.entries(entries)){if(!Number.isFinite(Number(t))||!valid(c))throw Error('Invalid entry');counts.set(iso(new Date(Number(t)*1000)),c);}
 }
 const days=dates.map(date=>({date,count:counts.get(date)??0}));
 const total=days.reduce((s,d)=>s+d.count,0);
 if(total===0&&activity.leetcode.total>0)throw Error('Unexpected empty calendar');
 activity.leetcode={updated,source:'https://leetcode.com/u/pruthvigavhane/',total,days,error:null};
 successes++;
}catch(e){warn('LeetCode',e);}
if(successes)await save(ap,activity);
const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
const tag=(s,n)=>clean(s.match(new RegExp('<'+n+'(?:\\s[^>]*)?>([\\s\\S]*?)<\\/'+n+'>'))?.[1]??'');
const canonical=s=>{const u=new URL(s);if(u.protocol!=='https:'||!(u.hostname==='medium.com'||u.hostname.endsWith('.medium.com')))throw Error('Invalid article URL');u.search='';u.hash='';return u.href;};
try{
 const xml=await(await request('https://medium.com/feed/@pruthvigavhane')).text();
 const items=[...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/g)];
 if(!items.length)throw Error('Empty RSS feed');
 const previous=new Map(oldBlogs.map(p=>[canonical(p.url),p]));
 const posts=new Map();
 for(const m of items){
  const title=tag(m[1],'title'),url=canonical(tag(m[1],'link')),date=new Date(tag(m[1],'pubDate'));
  if(!title||!Number.isFinite(date.getTime()))throw Error('Invalid article');
  posts.set(url,{title,url,date:iso(date),publishedAt:date.toISOString(),cover:previous.get(url)?.cover??'',kind:'Medium',note:previous.get(url)?.note??''});
 }
 const newest=[...posts.values()].sort((a,b)=>(b.publishedAt??b.date).localeCompare(a.publishedAt??a.date)).slice(0,5);
 await save(bp,newest);successes++;
}catch(e){warn('Medium',e);}
if(!successes)throw Error('All sources unavailable; no snapshots replaced');
console.log('Refreshed '+successes+' of 3 public sources');
