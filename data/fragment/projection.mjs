// Recalculate the center projections from the local saved release III.
// Only the two CSVs and the JSON summary are written beside this file.
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve, dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createServer} from 'vite';
import * as THREE from 'three';
import ts from 'typescript';
import assert from 'node:assert/strict';
const dir=dirname(fileURLToPath(import.meta.url));
if(!process.argv[2]) throw Error('Usage: node projection.mjs /path/to/snapshot-III');
const root=resolve(process.argv[2]);
const read=(relative,enc)=>readFile(join(root,relative),enc);
const revision='78d758ae7e31d7890d776c07ae92d73c19574c0c';
const navara = await localNavara();
const server=await createServer({
  root,configFile:false,envDir:false,cacheDir:join(dir,'.cache'),optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom'
});
try {
  const moduleAt=name=>server.ssrLoadModule('/src/'+name+'.ts');
  const {initializeBlastParticlesWasm}=await moduleAt('detonation/blast-particles-wasm');
  assert(await initializeBlastParticlesWasm(await read('src/detonation/wasm/blast-particles.wasm')));
  const {testimonyPlan}=await moduleAt('testimony-playback');
  const {TESTIMONY_CLOUD_EVIDENCE:cues}=await moduleAt('testimony-cues');
  const {testimonySearchKey}=await moduleAt('search/testimony-search');
  const {DEFAULT_PARTICLE_AMOUNTS:pc}=await moduleAt('detonation/particle-amounts');
  const {createBlastParticles,debrisPosition,debrisHeat,DEBRIS_BURN_SECONDS,DEBRIS_PIXEL_FADE_START}=await moduleAt('detonation/blast-particles');
  const {markerStyle}=await moduleAt('config/markers');
  const constants=await moduleAt('detonation/constants');
  const {HYPOCENTER_LNG:lng,HYPOCENTER_LAT:lat,DETONATION_ALTITUDE_M:altitude}=constants;
  const style=markerStyle({archiveMarkerKind:'testimony'});
  const billboardSizePx=style.size*Math.max(style.scaleByDistance[1],style.scaleByDistance[3]);
  const marker=Number((await read('src/layers/hypocenter.ts','utf8')).match(/MARKER_RADIUS_M = (\d+);/)[1]);
  assert.equal(marker,155);
  const {testimonyCameraPose}=await cameraModule({'@navaramap/three':navara,three:THREE,'./detonation/constants':constants,'./layers/hypocenter':{MARKER_RADIUS_M:marker}});
  const d='public/data/geojson/';
  const files=(await readdir(join(root,d))).filter(f=>f.endsWith('_s.geojson')).sort();
  const all=(await Promise.all(files.map(async f=>JSON.parse(await read(d+f,'utf8')).features))).flat();
  const texts=all.filter(f=>/class="shogen"/.test(f.properties.description??'')&&!/<iframe|<video/i.test(f.properties.description)).map(f=>({...f.properties,coordinates:f.geometry.coordinates}));
  const selected=texts.filter(p=>testimonyPlan(p).cloud);
  const kind=k=>selected.filter(p=>cues[p.id].kind===k).length;
  assert.deepEqual([files.length,texts.length,selected.length,kind('firsthand-light'),kind('firsthand-cloud')],[11,135,90,80,10]);
  assert.equal(new Set(selected.map(p=>p.id)).size,90);
  for(const p of selected){assert.equal(p.id,testimonySearchKey(p));assert.match(p.id,/^[A-Za-z][a-zA-Z0-9_-]*$/);}
  const particles=createBlastParticles({...pc,lofted:Math.min(2,1.25*pc.debris)},'wasm');
  const burnable=particles.filter(p=>p.heat>0);
  assert(!burnable.some(p=>p.dust));
  const {BlastDebris}=await moduleAt('detonation/blast-debris');
  const mesh=new BlastDebris(pc);mesh.update(10,1,true,0);
  assert.equal(mesh.geometry.getAttribute('aSite').count, particles.length);
  const extent=mesh.material.uniforms.uExtent.value;
  for(const [i,p] of particles.entries()){
    for(const [key,val] of Object.entries({aSite:[p.x,p.z,p.start,p.life],aHeat:[p.heat,p.landingAge],aShape:[p.size,p.aspect,p.phase,Number(p.dust)]})){
      const a=mesh.geometry.getAttribute(key);
      for(const [j,v] of val.entries())assert.equal(a.array[a.itemSize*i+j],Math.fround(v));
    }
  }
  assert.equal(extent,1400);mesh.dispose();
  const core=burnable.filter(p=>Math.hypot(p.x,p.z)<extent);
  const width=1600,heightPx=1080,fovDeg=50,ground=37,band=700;
  const location=navara.geodeticToVector3({lng,lat,height:0}),frame=navara.northUpEastToFixedFrame(location);
  const v=new THREE.Vector3();
  const poses=selected.map(p=>{
    const [lng,lat]=p.coordinates;
    const pose=testimonyCameraPose({lng,lat,height:p.height??0,heading:0,width,heightPx,fovDeg,billboardSizePx});
    const cam=new THREE.PerspectiveCamera(fovDeg,width/heightPx,.1,1e7);
    const eye=navara.geodeticToVector3(pose),enu=navara.eastNorthUpToFixedFrame(eye);
    const pitch=pose.pitch*Math.PI/180,head=pose.heading*Math.PI/180;
    const look=new THREE.Vector3(Math.cos(pitch)*Math.sin(head),Math.cos(pitch)*Math.cos(head),Math.sin(pitch)).applyMatrix4(enu);
    cam.position.copy(eye);cam.up.setFromMatrixColumn(enu,2);cam.lookAt(look);cam.updateMatrixWorld();
    const matrix=new THREE.Matrix4().multiplyMatrices(cam.matrixWorldInverse,frame);
    const centre=new THREE.Vector3(0,altitude,0).applyMatrix4(matrix).applyMatrix4(cam.projectionMatrix);
    assert(Math.abs(centre.x)<.0001&&Math.abs(centre.y)<1);
    return {id:p.id,matrix,cam};
  });
  const times=[4,5,10,15,20,25];
  const rows=selected.map(p=>({id:p.id,cue:cues[p.id].kind}));
  const summary=[];
  for(const t of times){
    const hot=core.filter(p=>t>p.start&&t<p.start+p.life&&debrisHeat(p,t-p.start)>0);
    const points=hot.map(p=>({...debrisPosition(p,t,ground+.3),size:p.size}));
    const views=poses.map(({id,cam,matrix},index)=>{
      let count=0,outside=0,px=0,pxOutside=0;
      for(const p of points){
        v.set(p.x,p.y+ground+.3,p.z).applyMatrix4(matrix);
        const diam=heightPx*cam.projectionMatrix.elements[5]*p.size/Math.max(1,-v.z);
        v.applyMatrix4(cam.projectionMatrix);
        if(!(Math.abs(v.x)<=1&&Math.abs(v.y)<=1&&Math.abs(v.z)<=1))continue;
        count++;const side=Math.abs(v.x)*width>band;if(side)outside++;
        if(diam>DEBRIS_PIXEL_FADE_START){px++;if(side)pxOutside++;}
      }
      assert.equal(rows[index].id,id);assert(outside<=count);
      rows[index]['in_frame_'+t+'s']=Number(count>0);rows[index]['outside_band_'+t+'s']=Number(outside>0);
      return {id,count,outside,px,pxOutside};
    });
    const sum=k=>views.filter(v=>v[k]>0).length;
    const report={seconds:t,eligible_centers:hot.length,views_in_frame:sum('count'),views_outside_band:sum('outside'),
      views_only_in_band:sum('count')-sum('outside'),min_centers:Math.min(...views.map(v=>v.count)),max_centers:Math.max(...views.map(v=>v.count)),
      views_passing_size_check:sum('px'),views_outside_passing_size_check:sum('pxOutside')};
    if(t===10){
      assert.deepEqual([sum('count'),sum('outside')],[90,66]);
      const match=f=>views.filter(f).length;
      assert.deepEqual([match(v=>v.count===0),match(v=>v.count>=1&&v.count<15000),match(v=>v.count>=15000)],[0,27,63]);
      assert.deepEqual([match(v=>v.outside===0),match(v=>v.outside>=1&&v.outside<1000),match(v=>v.outside>=1000&&v.outside<2000),match(v=>v.outside>=2000)],[24,17,19,30]);
    }
    if(process.argv[3]&&(t===4||t===10)){
      const prev=JSON.parse(await readFile(join(process.argv[3],'counts_t'+t+'g37.json'),'utf8'));
      const withoutPose=prev.map(({id,count,outside,px,pxOutside})=>({id,count,outside,px,pxOutside}));
      assert.deepEqual(views,withoutPose);
      console.log('Matched previous per-ID counts at',t,'seconds.');
    }
    summary.push(report);
  }
  function toCsv(records){const keys=Object.keys(records[0]);return [keys.join(','),...records.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n';}
  await writeFile(join(dir,'projection-by-id.csv'),toCsv(rows));
  await writeFile(join(dir,'projection-summary.csv'),toCsv(summary));
  const meta={revision,node:process.version,three:THREE.REVISION,files:files.length,texts:texts.length,selected:selected.length,light:kind('firsthand-light'),cloud:kind('firsthand-cloud'),width,heightPx,fovDeg,ground,band,extent,pc,particles:particles.length,burnable:burnable.length,core:core.length,
    shortestStart:Math.min(...core.map(p=>p.start)),latestStart:Math.max(...core.map(p=>p.start)),perFragmentBurnSeconds:DEBRIS_BURN_SECONDS,
    lastGlowUpperBound:Math.max(...core.map(p=>p.start+Math.min(p.life,DEBRIS_BURN_SECONDS))),summary};
  await writeFile(join(dir,'projection-summary.json'),JSON.stringify(meta,null,2)+'\n');
  console.table(summary);console.log('Last glow upper bound (s):',meta.lastGlowUpperBound);
}finally{await server.close();}

async function localNavara(){
  const proc=globalThis.process,fetch0=globalThis.fetch;
  try{
    globalThis.process=undefined;globalThis.window=globalThis;globalThis.self=globalThis;
    globalThis.fetch=async url=>{
      const path=new URL(url);
      if(path.protocol!=='file:')throw new Error('Only local WASM assets are allowed.');
      return new Response(await readFile(path),{headers:{'Content-Type':'application/wasm'}});
    };
    const nv=await import(pathToFileURL(join(root,'node_modules/@navaramap/three/dist/index.js')).href);
    await nv.initNavaraApi();return nv;
  }finally{globalThis.process=proc;globalThis.fetch=fetch0;delete globalThis.window;delete globalThis.self;}
}
async function cameraModule(imports){
  const source=await read('src/testimony-camera.ts','utf8');
  const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const api={};new Function('exports','require',compiled)(api,id=>{assert(id in imports);return imports[id]});return api;
}
