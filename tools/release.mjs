// Writes game/version.json: the version number, and the size and fingerprint of every file.
// Use: node tools/release.mjs 0.3.0 "What changed"
import fs from'node:fs';import path from'node:path';import crypto from'node:crypto';
const root=path.join(import.meta.dirname,'..','game'),out=path.join(root,'version.json'),old=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):{};
const version=process.argv[2]||old.version||'0.1.0';if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Version must look like 1.2.3');
// Apps already on people's computers refuse a whole update if it lists a type they don't know. Notes (.txt) stay out; anything else new stops here
const KNOWN=/\.(html|js|json|webp|mp4|mp3|woff2)$/;
const files={},walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){const p=path.join(d,f.name);if(f.name.startsWith('.')||p===out)continue;if(f.isDirectory())walk(p);else if(f.name.endsWith('.txt'))continue;else{if(!KNOWN.test(f.name)||!/^[\w-][\w.\/-]*$/.test(path.relative(root,p).split(path.sep).join('/')))throw Error('Installed apps would refuse this file: '+p);const b=fs.readFileSync(p);files[path.relative(root,p).split(path.sep).join('/')]={size:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')}}}};walk(root);
fs.writeFileSync(out,JSON.stringify({version,shell:old.shell||1,repo:process.env.HH_REPO??old.repo??'',notes:process.argv[3]||old.notes||'',files},null,1)+'\n');console.log(version,Object.keys(files).length,'files');
