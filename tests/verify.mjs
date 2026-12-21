import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8'),context,{filename:'assets/data.js'});
const D=context.window.NPU_DATA;
const get=(q,far,pod,mode)=>D.lookupQuality(q,far,pod,mode);
const cap=(q,far,pod,r)=>D.lookupCapacity(q,far,pod,r);

test('source contains 10 distinct historical configurations and correct main energies',()=>{
  assert.equal(D.configs.length,10);
  assert.equal(new Set(D.configs.map(c=>c.model+'|'+c.backend)).size,10);
  assert.equal(D.config('Compact','NPU compiled').energy,0.483234);
  assert.equal(D.config('Large','NPU compiled').energy,1.047134);
  assert.equal(D.config('Compact','TensorRT FP16').energy,1.729118);
  assert.equal(D.config('Large','TensorRT FP16').energy,3.384203);
});

test('90 unique quality rows: Raw-only 10, All-policies 14',()=>{
  const rows=D.rows90();assert.equal(rows.length,90);
  assert.equal(new Set(rows.map(r=>[r.q,r.farCap,r.podFloor,r.mode].join('|'))).size,90);
  for (const mode of ['raw','all']){
    const selected=rows.filter(r=>r.mode===mode&&r.status==='FEASIBLE');
    assert.equal(selected.length,mode==='raw'?10:14);
    assert.equal(selected.filter(r=>r.model==='Compact').length,mode==='raw'?4:13);
    assert.equal(selected.filter(r=>r.model==='Large').length,mode==='raw'?6:1);
    assert(selected.every(r=>r.backend==='NPU compiled'));
    assert(selected.every(r=>r.testPass===true));
  }
  assert.deepEqual([...rows.filter(r=>r.mode==='all'&&r.status==='FEASIBLE').reduce((m,r)=>(m.set(r.policy,(m.get(r.policy)||0)+1),m),new Map()).entries()].sort((a,b)=>a[0].localeCompare(b[0])),[['G',2],['GL',10],['Raw',2]].sort((a,b)=>a[0].localeCompare(b[0])));
  assert(rows.filter(r=>r.q===219).every(r=>r.status==='NO_FEASIBLE_CANDIDATE'));
  assert(rows.every(r=>r.testPod===''&&r.testFar===''));
});

test('canonical quality example: Large Raw -> Compact G (53.85% less card energy)',()=>{
  const a=get(160,0.8,0.10,'raw'),b=get(160,0.8,0.10,'all');
  assert.equal(a.model,'Large');assert.equal(a.policy,'Raw');assert.equal(b.model,'Compact');assert.equal(b.policy,'G');
  assert.equal(b.validation.pod,0.1823);assert.equal(b.validation.far,0.778052);
  assert(Math.abs((1-b.energy/a.energy)*100-53.85)<0.01);
  assert.equal(b.test,null);
});

test('newly feasible rows do not forge energy-saving reference',()=>{
  for (const [q,far,pod] of [[160,.90,.20],[160,.95,.20],[181,.90,.10],[181,.95,.10]]) {
    assert.equal(get(q,far,pod,'raw').status,'NO_FEASIBLE_CANDIDATE');
    assert.equal(get(q,far,pod,'all').status,'FEASIBLE');
  }
});

test('capacity aggregates across 45 scenarios exactly match Table 6',()=>{
  const expect={
    54:[13,1,0,0,31],60:[13,0,0,1,31],100:[13,0,0,0,32],120:[0,0,13,0,32],149:[0,0,0,0,45]
  };
  for(const floor of D.capacityFloors){
    const count={npuC:0,npuL:0,trtC:0,trtL:0,infeasible:0};
    for(const q of D.qValues)for(const far of D.farValues)for(const pod of D.podValues){
      const r=cap(q,far,pod,floor);
      if(r.status!=='FEASIBLE')count.infeasible++;
      else if(r.device==='NPU')count[r.model==='Compact'?'npuC':'npuL']++;
      else count[r.model==='Compact'?'trtC':'trtL']++;
    }
    const values=Object.values(count);
    assert.deepEqual(values,expect[floor]);
    const a=D.capacityAggregate.find(a=>a.floor===floor);
    assert.deepEqual(values,[a.npuC,a.npuL,a.trtC,a.trtL,a.infeasible]);
  }
});

test('capacity example: 60/s Large-only goes GPU; 120/s Compact goes GPU',()=>{
  const x=cap(181,.8,.05,60);
  assert.equal(x.model,'Large');assert.equal(x.backend,'TensorRT FP16');assert.equal(x.policy,'Raw');
  assert.equal(x.test.pod,0.056548);assert.equal(x.test.far,0.735759);
  const y=cap(160,.8,.10,120);
  assert.equal(y.model,'Compact');assert.equal(y.backend,'TensorRT FP16');assert.equal(y.policy,'G');
  assert.equal(y.test.pod,0.168946);
  assert.equal(cap(181,.8,.05,120).status,'NO_FEASIBLE_CANDIDATE');
  assert.equal(cap(160,.8,.10,149).status,'NO_FEASIBLE_CANDIDATE');
});

test('unsupported inputs cannot generate fabricated scenario data',()=>{
  assert.equal(get(200,.8,.1,'all').status,'UNSUPPORTED_INPUT');
  assert.equal(get(160,1.01,.1,'all').status,'UNSUPPORTED_INPUT');
  assert.equal(cap(160,.8,.1,999).status,'UNSUPPORTED_INPUT');
  assert.equal(cap(160,.8,.1,54).test,null);
});

test('7 PNG images match recorded SHA256 manifest',()=>{
  const m=JSON.parse(fs.readFileSync(path.join(root,'docs/ASSET_SHA256.json'),'utf8'));
  assert.equal(m.files.length,7);
  for(const f of m.files){
    const b=fs.readFileSync(path.join(root,f.path));
    assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256);
    assert.equal(f.width,2048);
    assert.equal(f.height,f.path.includes('framework')?588:1675);
  }
});

test('static HTML assets and scripts are complete',()=>{
  for(const name of ['index.html','assets/styles.css','assets/app.js','assets/data.js','.github/workflows/deploy.yml','docs/SOURCE_AND_LIMITATIONS.md']){
    assert(fs.statSync(path.join(root,name)).size>0,name);
  }
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert(html.includes('assets/data.js')&&html.includes('assets/app.js'));
  for(const a of html.matchAll(/(?:src|href)="(\.\/assets\/[^"#]+)"/g))assert(fs.existsSync(path.join(root,a[1])),a[1]);
});
