/** Presentation-only identities. Processing stages and evidence remain in walkthroughs.ts. */
export function walkthroughMark(project:string,label:string){
  if(project==='blucare')return /Retrieve/.test(label)?'Qdrant':/Rerank/.test(label)?'Sentence Transformers':/query/.test(label)?'LangGraph':'Python';
  if(project==='signvision')return /landmarks/.test(label)?'MediaPipe':/classifier/.test(label)?'SVM':/frames/.test(label)?'Python':/Language/.test(label)?'NLP':/SiGML|Avatar|definitions/.test(label)?'SiGML':'React Native';
  if(project==='bookmymark')return /Save/.test(label)?'SQLite':/Capture|Rediscover/.test(label)?'React':'Cloudflare Workers';
  return /SQLite|locally|sale/.test(label)?'SQLite':/API|write/.test(label)?'Cloudflare Workers':'Capacitor';
}
