// Keeps the previous releases' hashed files (scripts and styles under _next/static) online for 24 hours
// after they stop being current, so a visitor who opened a page just before a deploy can keep browsing,
// and Clarity can still replay their visit with its styles. Owner request, 29 Nov 2026.
//
// Usage (production deploy only):
//   node scripts/keep-release-assets.mjs merge   (before deploy: copy kept files into dist/client)
//   The merge step also rewrites .release-assets/ so the workflow can cache it after a successful deploy.
import {cpSync,existsSync,mkdirSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {dirname,join,relative} from 'node:path';

const root=new URL('..',import.meta.url).pathname;
const client=join(root,'dist/client');
const store=join(root,'.release-assets');
const keepMs=24*60*60*1000;
const now=Date.now();

function files(dir,base=dir){
 if(!existsSync(dir))return [];
 return readdirSync(dir).flatMap(name=>{const path=join(dir,name);return statSync(path).isDirectory()?files(path,base):[relative(base,path)]});
}

export function plan(current,previous,at=now){
 // previous: {path: lastCurrentMs}. Current files are stamped now; older ones stay for 24 h.
 const next={};
 for(const path of current)next[path]=at;
 for(const [path,last] of Object.entries(previous))if(!(path in next)&&at-last<keepMs)next[path]=last;
 return next;
}

if(process.argv[2]==='merge'){
 const staticDir=join(client,'_next/static');
 if(!existsSync(staticDir))throw new Error('Build first: dist/client/_next/static is missing.');
 const current=files(staticDir).map(p=>'_next/static/'+p);
 let previous={};try{previous=JSON.parse(readFileSync(join(store,'manifest.json'),'utf8'))}catch{}
 const next=plan(current,previous);
 let kept=0;
 for(const path of Object.keys(next)){
  if(current.includes(path))continue;
  const from=join(store,'files',path),to=join(client,path);
  if(existsSync(from)&&!existsSync(to)){mkdirSync(dirname(to),{recursive:true});cpSync(from,to);kept++}
  else if(!existsSync(from))delete next[path];
 }
 // Rebuild the cache folder from what will be online after this deploy.
 const fresh=join(root,'.release-assets-next');rmSync(fresh,{recursive:true,force:true});
 for(const path of Object.keys(next)){const to=join(fresh,'files',path);mkdirSync(dirname(to),{recursive:true});cpSync(join(client,path),to)}
 writeFileSync(join(fresh,'manifest.json'),JSON.stringify(next));
 rmSync(store,{recursive:true,force:true});cpSync(fresh,store,{recursive:true});rmSync(fresh,{recursive:true,force:true});
 console.log(`Release files: ${current.length} current, ${kept} kept from the last 24 hours.`);
}
