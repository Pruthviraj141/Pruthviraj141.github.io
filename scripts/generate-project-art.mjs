// Original vector artwork. Source repositories are read only; no project code runs.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const definitions = [
 ['Blu-Care','blucare','Evidence before answers','LangGraph,Qdrant,Redis','app/main.py,app/rag/retrieval_service.py','medical'],
 ['Signvision','signvision','Meaning into movement','React Native,SiGML,Python','Application/src/services/sigmlCompiler.ts','hand'],
 ['BookMyMark','bookmymark','Capture. Keep. Rediscover.','React,SQLite,Supabase','backend/src/database/schema.ts,backend/README.md','bookmark'],
 ['MedBill','medbill','A receipt of resilience','SQLite,Hono,Cloudflare D1','backend/src/routes/orders.ts,backend/src/routes/sync.ts','receipt'],
 ['Collaborative-Editor','writerflow','Many minds. One document.','Yjs,Hocuspocus,Supabase','app/api/documents/[id]/yjs-state/route.ts,package.json','document'],
 ['Telegram-Interview-prep-bot','interviewbot','Practice with intention','Python,FastAPI,Telegram','app/bot.py,app/services/adaptive_learning_service.py','orbit'],
 ['Tasks','markyourday','Make room for the day','React,Capacitor,SQLite','src/App.tsx,package.json','tasks'],
 ['WariMitra','warimitra','Finding a helping hand','Express,MongoDB,Socket.IO','core-api/src/routes/camps.ts,core-api/package.json','map'],
 ['ReplyPilot','replypilot','A considered response','TypeScript,Express,OpenAI SDK','backend/src/controllers/generateController.ts,backend/package.json','reply'],
 ['TrackMyClass','trackmyclass','Presence, recognised','Python,FastAPI,PyTorch','backend/api/routes/attendance.py,README.md','face'],
 ['HoneyWell-Hackathon-','cyberfusion','Signals in the noise','Python,FastAPI,React','api.py,src/fusion_engine.py','radar'],
 ['bhashatalk','bhashatalk','Across languages','FastAPI,WebSocket,Firestore','backend/app/api/deps/services.py,backend/app/api/routes/chat.py','chat'],
 ['OCR-engine','ocr','From page to text','Python,FastAPI,Indra OCR','main.py,requirements.txt','scan'],
 ['website-to-apk','websiteapk','From URL to Android','Android WebView,Gradle,GitHub Actions','.github/workflows/build.yml,app/src/main/java/com/website/apk/MainActivity.java','build'],
 ['Python-FruitSlice','fruitslice','Movement becomes play','Python,MediaPipe,Pygame','main.py,requirements.txt','fruit'],
 ['Mock-Interview-Platform','mockinterview','A space to prepare','FastAPI,Next.js,SQLAlchemy','apps/api/app/services/evaluation/analytics.py,apps/web/package.json','audio'],
 ['Mindora-project','mindora','A conversation experiment','Python,Notebook','Copy_of_Mindora_ChatBot.ipynb,MH_chatbot.ipynb','mind'],
];
const palette = [['#172b31','#8cc9c0'],['#292739','#b9abdf'],['#23352e','#c6d49a'],['#30342b','#d9c89a'],['#252e42','#b8c8eb'],['#233847','#9ecbdf'],['#343827','#d5d9a2'],['#3e2e25','#e4b08b'],['#322938','#d0b7db'],['#263533','#a2d0ba'],['#292d37','#d9aa85'],['#26363c','#9ecfd6'],['#35322d','#e0ceaa'],['#26352f','#abd1b7'],['#392b2d','#e2a69c'],['#2f2e40','#c5b9e2'],['#352e37','#d5b6ce']];
const rect=(x,y,w,h,r=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const line=(x,y,a,b)=>`<path d="M${x} ${y}L${a} ${b}"/>`;
const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
function motif(kind){
 switch(kind){
 case 'hand': return '<path d="M330 365L295 289Q285 265 300 260L340 300L330 190Q330 170 346 180L370 270L373 151Q380 130 391 151L403 267L420 166Q429 150 439 169L431 280L462 213Q478 198 484 220L463 332Q438 399 370 391Z"/>'+[[340,300],[370,270],[403,267],[431,280],[370,353],[420,340],[391,151],[346,180],[439,169]].map(([x,y])=>circle(x,y,4)).join('');
 case 'bookmark': return [0,1,2].map(i=>`<g transform="translate(${i*48} ${-i*16})">${rect(240,190,200,190)}<path d="M285 190V270L310 250L335 270V190"/>${line(280,310,390,310)}${line(280,330,360,330)}</g>`).join('');
 case 'receipt': return '<path d="M290 140H510V405L490 391L470 405L450 391L430 405L410 391L390 405L370 391L350 405L330 391L310 405L290 391Z"/>'+[200,230,260,290,340].map(y=>line(320,y,480,y)).join('')+'<path d="M367 165h60m-30-15v30"/>';
 case 'document': return rect(280,150,240,250)+[200,230,260,290,320,350].map((y,i)=>line(310,y,470-i%3*30,y)).join('')+'<path d="M450 230l20 45 8-20 20-8Z"/>'+circle(280,270,12)+circle(520,320,12);
 case 'tasks': return [0,1,2].map((i)=>`<g transform="translate(${i*12} ${i*73})">${rect(250,155,285,57)}${rect(269,174,18,18,3)}${line(308,181,485-i*40,181)}${i<2?'<path d="M272 181l5 6 9-13"/>':''}</g>`).join('');
 case 'map': return '<path d="M180 195L320 155L465 200L610 160V370L465 410L320 365L180 405Z"/>'+line(320,155,320,365)+line(465,200,465,410)+'<path d="M235 330Q340 200 410 300T550 235" stroke-dasharray="5 9"/>'+[ [235,330],[410,300],[550,235]].map(([x,y])=>circle(x,y,13)).join('');
 case 'reply': return '<path d="M230 180H540V310H370L305 365V310H230Z"/>'+[220,250,280].map((y,i)=>line(270,y,485-i*35,y)).join('')+'<path d="M530 350H420m35-25-35 25 35 25"/>';
 case 'face': return '<path d="M290 200V160H340M460 160H510V200M510 350V390H460M340 390H290V350"/>'+rect(330,190,140,160,60)+circle(370,250,5)+circle(430,250,5)+'<path d="M400 260v35h-12M370 320q30 20 60 0"/>'+line(260,280,540,280);
 case 'radar': return [45,90,135].map(r=>circle(400,275,r)).join('')+line(400,140,400,410)+line(265,275,535,275)+'<path d="M400 275L492 178"/>'+[[440,215],[320,295],[445,350]].map(([x,y])=>circle(x,y,7)).join('');
 case 'chat': return '<path d="M205 175H415V280H285L250 315V280H205Z"/><path d="M390 275H600V380H555V415L515 380H390Z"/>'+line(240,215,375,215)+line(240,240,335,240)+line(430,315,560,315)+line(430,340,530,340)+'<path d="M460 200h70l-15-15m15 15-15 15M340 365h-70l15-15m-15 15 15 15"/>';
 case 'scan': return rect(280,150,240,250)+[0,1,2,3,4,5].map(i=>line(310,195+i*30,480-i%3*25,195+i*30)).join('')+'<path d="M240 260H560M240 250V270M560 250V270" stroke-width="4"/>';
 case 'build': return rect(175,210,150,115)+line(175,235,325,235)+line(330,270,440,270)+'<path d="M420 255l20 15-20 15"/>'+rect(470,165,135,225,18)+line(470,195,605,195)+circle(538,367,5)+'<path d="M510 250l28-16 28 16v42l-28 16-28-16Z M510 250l28 16 28-16M538 266v42"/>';
 case 'fruit': return '<path d="M200 375Q355 95 590 230" stroke-dasharray="8 10"/>'+circle(325,275,50)+circle(480,230,35)+'<path d="M325 225q-5-35 25-40M480 195q10-30 30-20M280 330L390 210M435 285L520 185"/>';
 case 'audio': return rect(220,170,360,220,18)+Array.from({length:21},(_,i)=>{const h=15+Math.abs(Math.sin(i*1.7))*100;return line(260+i*14,280-h/2,260+i*14,280+h/2)}).join('')+circle(400,360,10);
 case 'mind': return [0,1,2,3].map(i=>`<ellipse cx="400" cy="275" rx="${70+i*25}" ry="${110-i*15}" transform="rotate(${i*35} 400 275)"/>`).join('')+circle(400,275,12);
 case 'medical': return '<path d="M170 280h90l22-40 30 90 35-130 30 80h80"/>'+rect(470,210,130,140)+line(500,245,570,245)+line(500,275,555,275)+line(500,305,575,305)+circle(210,280,60);
 default: return [0,1,2].map(i=>`<ellipse cx="400" cy="275" rx="${95+i*32}" ry="${45+i*20}" transform="rotate(${i*60} 400 275)"/>`).join('')+circle(400,275,24);
 }
}
mkdirSync('public/project-art',{recursive:true});
const metadata=definitions.map(([repository,id,headline,tech,paths,kind],i)=>{
 const dir=`/tmp/v2-research/${repository}`;
 const sha=execFileSync('git',['rev-parse','HEAD'],{cwd:dir,encoding:'utf8'}).trim();
 const evidence=paths.split(',').filter(p=>existsSync(`${dir}/${p}`));
 // Read the complete selected evidence before asset generation; validate it exists.
 for(const path of evidence) readFileSync(`${dir}/${path}`,'utf8');
 if(!evidence.length)throw Error(`Missing evidence: ${repository}`);
 const [bg,accent]=palette[i];
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560"><title>${headline} — conceptual artwork</title><rect width="800" height="560" fill="${bg}"/><g stroke="${accent}" fill="none" stroke-width="1" opacity=".13"><path d="M0 90H800M0 470H800M100 0V560M700 0V560"/><circle cx="400" cy="275" r="220"/></g><text x="48" y="60" fill="${accent}" font-family="monospace" font-size="12" letter-spacing="3">${String(i+1).padStart(2,'0')} / ENGINEERING STUDY</text><g stroke="${accent}" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${motif(kind)}</g><text x="48" y="495" fill="${accent}" font-family="Georgia,serif" font-size="30">${headline}</text><text x="48" y="530" fill="${accent}" opacity=".65" font-family="monospace" font-size="10" letter-spacing="1.5">SOURCE-DERIVED CONCEPT / NOT A PRODUCT SCREENSHOT</text></svg>`;
 writeFileSync(`public/project-art/${id}.svg`,svg);
 return {id,repo:`https://github.com/Pruthviraj141/${repository}`,headline,technologies:tech.split(','),motif:kind,commit:sha,evidence:evidence.map(path=>({path,url:`https://github.com/Pruthviraj141/${repository}/blob/${sha}/${path}`})),scope:'Conceptual visual metaphor; source inspected, application not executed.'};
});
writeFileSync('src/content/project-artwork.json',JSON.stringify(metadata,null,2)+'\n');
console.log(`Generated ${metadata.length} original SVG artworks and pinned source evidence.`);
