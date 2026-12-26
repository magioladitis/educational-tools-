'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const vm=require('node:vm');const ctx={console};ctx.window=ctx;vm.createContext(ctx);
const root=path.resolve(__dirname,'..');
['education-core','social-calculations','children-disability-documents'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,'includes',f+'.js'),'utf8'),ctx));
const E=ctx.ChildrenDisabilityDocuments,S=ctx.EducationSocial;
let tests=0;
function test(name,fn){fn();tests++;console.log('PASS',name);}
const family={origin:'greek',request:'yes',identity:'yes'};
const child={countClaim:true,age:'under23',unmarried:'yes',custody:'yes',familyCase:'ordinary'};
const cert={percent:'67',certType:'kepa',validity:'dates',validFrom:'2025-01-01',validTo:'2026-05-27',certificateReady:'yes'};
const run=(options)=>E.calculate({criterion:'both',family,...options});
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
test('23rd birthday: studies/army proof only for age 23–24',()=>{
  const r=run({children:[child,{...child,age:'23to24',activity:'study',activityProof:'yes'},{...child,age:'23to24',activity:'military',activityProof:'no'},{...child,age:'25plus'},{...child,age:'23to24',activity:'none'}]});
  eq(r.declared.childrenPoints,9);eq(r.documented.childrenPoints,6);
  assert.equal(r.rows[0].docs.length,1);assert.equal(r.rows[3].state,'no');assert.equal(r.rows[4].state,'no');
  assert.equal(r.checklist.filter(d=>d.title.includes('Αυτεπάγγελτη')).length,1);
  assert.ok(r.checklist.some(d=>d.title.includes('στρατιωτική')&&!d.ready));
});
test('unknowns not scored and married or no custody excluded',()=>{
  const r=run({children:[{...child,age:'unknown'},{...child,unmarried:'no'},{...child,custody:'no'}]});
  eq(r.declared.points,0);assert.equal(r.rows[0].state,'pending');assert.equal(r.rows[1].state,'no');assert.equal(r.rows[2].state,'no');
});
test('higher disability not summed; documentary fallback; disabled adult child independent of age',()=>{
  const r=run({children:[{...child,age:'25plus',disabilityClaim:true,disability:cert}],candidate:{...cert,claim:true,mental:'no',percent:'90',validTo:'2026-05-26'},spouse:{...cert,claim:true,marriage:'yes',percent:'80'}});
  eq(r.declared.disabilityPoints,36);eq(r.documented.disabilityPoints,32);
  assert.equal(r.declared.highest.person,'candidate');assert.equal(r.documented.highest.person,'spouse');assert.equal(r.rows[0].state,'no');assert.equal(r.rows.find(x=>x.person==='child').state,'yes');
  assert.equal(r.checklist.filter(d=>d.title==='Πιστοποιητικό ΚΕΠΑ').length,3);
});
test('exclusion for mental cause only candidate, spouse four years, exact minimum 50',()=>{
  let r=run({criterion:'disability',candidate:{...cert,claim:true,mental:'yes',percent:'100'},spouse:{...cert,claim:true,marriage:'no',percent:'90'},children:[{...child,disabilityClaim:true,disability:{...cert,percent:'50'}}]});
  eq(r.declared.points,20);eq(r.documented.points,20);
  r=run({criterion:'disability',children:[{...child,disabilityClaim:true,disability:{...cert,percent:'49'}}]});eq(r.declared.points,0);
});
test('no disability age/marital question for standalone child disability',()=>{
  const r=run({criterion:'disability',children:[{familyCase:'ordinary',disabilityClaim:true,disability:cert}]});
  eq(r.documented.points,26.8);assert.equal(r.rows.length,1);
});
test('dates: valid range inclusive, invalid days/no start/expiry rejected',()=>{
  assert.equal(E.certificate(cert).ready,true);
  for(const x of [{validFrom:'2026-05-28'},{validTo:'2026-05-26'},{validFrom:''},{validFrom:'2026-02-30'},{validTo:'2025-01-01'}])assert.equal(E.certificate({...cert,...x}).ready,false);
});
test('indefinite/irreversible, accepted committees, supplementary, legacy',()=>{
  assert.equal(E.certificate({...cert,validity:'indefinite'}).ready,true);
  assert.equal(E.certificate({...cert,validity:'irreversible'}).ready,true);
  assert.equal(E.certificate({...cert,certType:'committee',validity:'irreversible'}).ready,false);
  assert.equal(E.certificate({...cert,certType:'committee'}).ready,true);
  assert.equal(E.certificate({...cert,certType:'supplement',original:'no'}).ready,false);
  assert.equal(E.certificate({...cert,certType:'supplement',original:'yes'}).ready,true);
  const old={...cert,certType:'legacy',legacyDate:'2011-08-31',validity:'indefinite'};
  assert.equal(E.certificate(old).ready,true);assert.equal(E.certificate({...old,legacyDate:'2011-09-01'}).ready,false);assert.equal(E.certificate({...old,validity:'dates'}).ready,false);
});
test('foreign date window, Greek update and identity, no family cert for own disability',()=>{
  for(const date of ['2026-02-27','2026-05-27'])assert.equal(E.familyDocs({origin:'foreign',foreignReady:'yes',foreignDate:date})[0].ready,true);
  for(const date of ['2026-02-26','2026-05-28','2026-02-30',''])assert.equal(E.familyDocs({origin:'foreign',foreignReady:'yes',foreignDate:date})[0].ready,false);
  assert.equal(E.familyDocs({...family,request:'no'})[0].ready,false);
  assert.equal(E.familyDocs({...family,identity:'no'})[0].ready,false);
  const r=run({criterion:'disability',family:{},candidate:{...cert,claim:true,mental:'no'}});
  eq(r.documented.points,26.8);assert.equal(r.checklist.length,1);
});
test('special declaration narrow; adoption and divorce may overlap',()=>{
  const c={...child,familyCase:'unmarried',proof:'no',exclusive:'yes',declaration:'yes'};
  assert.equal(E.specialDocs(c)[0].ready,true);assert.ok(E.specialDocs(c)[0].title.includes('Υπεύθυνη'));
  for(const kind of ['divorce','separation'])assert.equal(E.specialDocs({...c,familyCase:kind})[0].ready,false);
  assert.equal(E.specialDocs({...c,exclusive:'no'})[0].ready,false);
  const docs=E.specialDocs({...c,adopted:true,relationship:'yes',familyCase:'divorce',proof:'yes'});
  assert.equal(docs.length,2);assert.ok(docs.every(d=>d.ready));
});
test('same child counts once in each criterion and common docs consolidated',()=>{
  const r=run({children:[{...child,disabilityClaim:true,disability:cert,familyCase:'divorce',proof:'yes'}]});
  eq(r.declared.points,29.8);eq(r.documented.points,29.8);
  assert.equal(r.checklist.length,3);assert.equal(r.checklist.find(d=>d.title.includes('Αυτεπάγγελτη')).scopes.length,2);
});
test('switch criterion ignores irrelevant selections, no stale result',()=>{
  const opts={children:[{...child,disabilityClaim:true,disability:cert}],candidate:{...cert,claim:true,mental:'no'}};
  eq(run({...opts,criterion:'children'}).declared.points,3);
  eq(run({...opts,criterion:'disability'}).declared.points,26.8);
  eq(run({...opts,criterion:''}).declared.points,0);
});
test('no arbitrary 20-child cap in guide; shared legacy defaults unchanged',()=>{
  const r=run({criterion:'children',children:Array.from({length:21},()=>({...child}))});
  eq(r.declared.points,63);eq(S.calculate({children:21}).points,60);
});
test('percentage input normalizes upper and lower bounds, retains blanks and decimal text',()=>{
  for(const [input,expected] of [['101','100'],['150','100'],['100.01','100'],['100','100'],['0','0'],['-1','0'],['67.50','67.50'],['',''],['abc','abc']]){
    assert.equal(E.normalizePercentInput(input),expected);
  }
  for(const person of ['candidate','spouse','child']){
    const r=E.disabilityRule(person,{...cert,mental:'no',marriage:'yes',percent:'101'});
    assert.equal(r.state,'pending');assert.equal(r.percent,null);
  }
  const normalized=E.normalizePercentInput('120');
  const r=run({candidate:{...cert,claim:true,mental:'no',percent:normalized}});
  eq(r.declared.disabilityPoints,40);eq(r.documented.disabilityPoints,40);
});
console.log('RESULT',tests,'PASS');
