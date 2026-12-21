/** Additional toolkit entries verified in Collaborative-Editor/package.json,
 * Signvision source (see project-artwork.json), and this portfolio's deployment workflow. */
export const skillDetails: Record<string,{description:string;projects:string[]}> = {
  JavaScript:{description:'Browser interfaces and application logic across the web projects.',projects:['WriterFlow']},
  'Next.js':{description:'The React application framework behind WriterFlow’s collaborative editor.',projects:['WriterFlow']},
  'Tailwind CSS':{description:'Utility-based interface styling in WriterFlow and this portfolio.',projects:['WriterFlow']},
  Express:{description:'Node.js service infrastructure declared in WriterFlow’s application dependencies.',projects:['WriterFlow']},
  Zod:{description:'Schema validation in the BookMyMark backend and WriterFlow dependency stack.',projects:['BookMyMark','WriterFlow']},
  'GitHub Actions':{description:'Static builds, deployment and daily contribution and writing updates for this portfolio.',projects:[]},
  MediaPipe:{description:'Hand-landmark extraction in SignVision’s original recognition experiment.',projects:['SignVision']},
  NLP:{description:'Language analysis turns input into semantic frames for SignVision’s translation path.',projects:['SignVision']},
  LangGraph:{description:'Stateful workflow orchestration for BluCare+’s medical assistance pipeline.',projects:['BluCare+']},
  RAG:{description:'Retrieve relevant evidence before composing grounded responses in BluCare+.',projects:['BluCare+']},
  Qdrant:{description:'Vector retrieval returns candidate medical evidence in BluCare+.',projects:['BluCare+']},
  Supabase:{description:'Database and synchronisation infrastructure for saved bookmarks and collaborative documents.',projects:['BookMyMark','WriterFlow']},
  SQLite:{description:'Local persistence keeps capture and billing available before a network round trip.',projects:['BookMyMark','MedBill']},
};
