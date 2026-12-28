import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'vite';
import {resolve} from 'node:path';
async function version(revision) {
 const root=resolve(revision);
 const server=await createServer({
   root,cacheDir:resolve(root,'.vite-local'),configFile:false,envFile:false,
   server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom', optimizeDeps:{noDiscovery:true,include:[]},
 });
 try {
   const load=name=>server.ssrLoadModule('/src/detonation/'+name+'.ts');
   const {initializeBlastParticlesWasm}=await load('blast-particles-wasm');
   const bytes=readFileSync(resolve(root,'src/detonation/wasm/blast-particles.wasm'));
   assert(await initializeBlastParticlesWasm(bytes));
   const {createBlastParticles,debrisPosition}=await load('blast-particles');
   const {getDefaultParticleAmounts}=await load('particle-amounts');
   const {BlastDebris}=await load('blast-debris');
   const amounts=getDefaultParticleAmounts(false);
   const particles=createBlastParticles(amounts,'wasm');
   const obj=new BlastDebris(amounts);
   const attribs=Object.fromEntries(Object.entries(obj.geometry.attributes).map(([key,a])=>[key,a.array.slice()]));
   const vertex=obj.material.vertexShader;
   const anchor=vertex.match(/float age = uTime - aSite.z;[\s\S]*?vec4 viewCenter = modelViewMatrix [^;]+;/)?.[0];
   assert(anchor && anchor.includes('vec3 anchor ='));
   const fire=vertex.includes('vStreak') && obj.material.fragmentShader.includes('float tail =');
   obj.dispose();
   return {revision,bytes,amounts,particles,debrisPosition,attribs,anchor,fire};
 } finally {await server.close()}
}
const a=await version('2d98981'),b=await version('62ff8e5');
assert.deepEqual(a.amounts,b.amounts);
assert.deepEqual(a.bytes,b.bytes);
assert.deepEqual(a.particles,b.particles);
assert.deepEqual(a.attribs,b.attribs);
assert.equal(a.anchor,b.anchor);
assert(!a.fire&&b.fire);
const rows=[];
let n=0;
for(let t=1;t<=60;t++) {
 const row={t,all:0,heatedSubset:0};
 for(let i=0;i<a.particles.length;i++){
  const p=a.particles[i],q=b.particles[i];
  if(p.dust||t<=p.start||t>=p.start+p.life)continue;
  const posA=a.debrisPosition(p,t,0),posB=b.debrisPosition(q,t,0);
  assert.deepEqual(posA,posB);
  assert(Object.values(posA).every(Number.isFinite));
  row.all++; if(p.heat>0) row.heatedSubset++;
  n++;
 }
 rows.push(row);
}
console.log(JSON.stringify({node:process.version,amounts:a.amounts,versions:[a.revision,b.revision],total:a.particles.length,fields:Object.keys(a.particles[0]).length,fragments:a.particles.filter(p=>!p.dust).length,heatedSubset:a.particles.filter(p=>p.heat>0).length,attributes:Object.keys(a.attribs),positionsCompared:n,rows},null,2));
