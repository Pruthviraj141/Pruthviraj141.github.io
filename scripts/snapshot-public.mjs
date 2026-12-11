import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
const updated = new Date().toISOString().slice(0,10);
const calendar = JSON.parse(execFileSync('gh',['api','graphql','-f','query={user(login:"Pruthviraj141"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}'],{encoding:'utf8'})).data.user.contributionsCollection.contributionCalendar;
const github={updated,source:'https://github.com/Pruthviraj141',total:calendar.totalContributions,days:calendar.weeks.flatMap(w=>w.contributionDays).map(d=>({date:d.date,count:d.contributionCount}))};
let leetcode={updated,source:'https://leetcode.com/u/pruthvigavhane/',error:'Public calendar could not be retrieved.',days:[],total:0};
try {const r=await fetch('https://leetcode.com/graphql/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'query { matchedUser(username: "pruthvigavhane") { userCalendar { submissionCalendar } } }'})});const data=await r.json();const entries=JSON.parse(data.data.matchedUser.userCalendar.submissionCalendar);const counts=Object.fromEntries(Object.entries(entries).map(([t,c])=>[new Date(Number(t)*1000).toISOString().slice(0,10),c]));leetcode={updated,source:leetcode.source,total:Object.values(counts).reduce((a,b)=>a+b,0),days:github.days.map(d=>({date:d.date,count:counts[d.date]??0})),error:null};}catch{}
await fs.writeFile('src/content/activity.json',JSON.stringify({github,leetcode},null,2));
const xml=await(await fetch('https://medium.com/feed/@pruthvigavhane')).text();
const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const tag=(s,n)=>clean(s.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)<\\/${n}>`))?.[1]??'');
const articles=[];await fs.mkdir('public/blogs',{recursive:true});
for(const [i,m] of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].entries()){const item=m[1];const html=tag(item,'content:encoded');const image=html.match(/<img[^>]+src="([^"]+)"/)?.[1];let cover='';if(image){try{const r=await fetch(image);if(r.ok){await fs.writeFile(`public/blogs/article-${i}.jpg`,Buffer.from(await r.arrayBuffer()));cover=`./blogs/article-${i}.jpg`;}}catch{}}
articles.push({title:tag(item,'title'),url:tag(item,'link').split('?')[0],date:new Date(tag(item,'pubDate')).toISOString().slice(0,10),cover,kind:'Medium',note:''});}
articles.sort((a,b)=>b.date.localeCompare(a.date));await fs.writeFile('src/content/blogs.json',JSON.stringify(articles,null,2));console.log({github:github.total,leetcode:leetcode.error??leetcode.total,articles:articles.length});
