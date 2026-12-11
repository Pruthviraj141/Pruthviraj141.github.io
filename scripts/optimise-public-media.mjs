import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const blogs=JSON.parse(await fs.readFile('src/content/blogs.json','utf8'));
for(const article of blogs){if(!article.cover?.endsWith('.jpg'))continue;const src='public/'+article.cover.slice(2);const dest=src.replace(/\.jpg$/,'.webp');execFileSync('convert',[src,'-resize','900x600>','-quality','78',dest]);article.cover=article.cover.replace(/\.jpg$/,'.webp');await fs.unlink(src);}
await fs.writeFile('src/content/blogs.json',JSON.stringify(blogs,null,2));
for(const [name,color] of [['qdrant','#DC244C'],['langgraph','#1C3C3C']]){try{const r=await fetch(`https://cdn.jsdelivr.net/npm/simple-icons@v16/icons/${name}.svg`);if(r.ok)await fs.writeFile(`public/marks/${name}.svg`,(await r.text()).replace('<svg ','<svg fill="'+color+'" '));}catch{}}
