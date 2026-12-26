// Browser contract against a minimal control fixture; PHP rendering is tested separately.
const assert=require('assert');
const path=require('path');
const fs=require('fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const select=(id,opts)=>'<select id="'+id+'">'+opts.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select>';
  const blank=[['','—']];
  const parts=[select('specialty',[...blank,['ΠΕ02','ΠΕ02']]),select('blockingIssue',[...blank,['no','Όχι'],['yes','Ναι']]),'<input id="educationYears" type="number"><input id="teachingYears" type="number">'];
  for(const id of ['phd','master','secondMaster','secondDegree'])parts.push('<input type="checkbox" id="'+id+'">');
  for(let i=1;i<=3;i++){
    parts.push(select('preference'+i,blank),select('certificateLanguage'+i,i===1?[...blank,['none','Καμία']]:blank),select('certificateLevel'+i,[...blank,['b2','Β2'],['c1','Γ1'],['c2','Γ2']]),'<div id="bilingualWrap'+i+'"><label id="bilingualLabel'+i+'"></label>'+select('bilingualPosition'+i,[['unknown','Δεν γνωρίζω'],['no','Όχι'],['yes','Ναι']])+'</div>');
  }
  for(const id of ['specialtyAvailability','preferenceNotes','stipendComparison','bilingualEmpty','grandTotal','academicResult','primaryResult','secondLanguageResult','tableResult','primaryResultLabel','totalOutOf','scoreBar','eligibilityStatus','countryResults'])parts.push('<div id="'+id+'"></div>');
  parts.push('<button id="copyBtn">Αντιγραφή</button><button id="resetBtn">Καθαρισμός</button>');
  await page.setContent('<html><body>'+parts.join('')+'</body></html>');
  for(const f of ['education-core.js','abroad-calculations.js','abroad-preference-rules.js','abroad-ui.js'])await page.addScriptTag({path:path.join(root,'includes',f)});
  await page.selectOption('#specialty','ΠΕ02');
  await page.selectOption('#preference1','de_du');
  await page.selectOption('#preference2','us');
  await page.selectOption('#preference3','fr');
  await page.fill('#educationYears','5');
  await page.fill('#teachingYears','3');
  await page.selectOption('#blockingIssue','no');
  await page.selectOption('#certificateLanguage1','en');
  await page.selectOption('#certificateLevel1','c2');
  await page.selectOption('#certificateLanguage2','de');
  await page.selectOption('#certificateLevel2','b2');
  assert(await page.locator('#certificateLanguage3 option[value=en]').isDisabled());
  assert.strictEqual(await page.locator('#grandTotal').textContent(),'30');
  assert.strictEqual(await page.locator('#tableResult').textContent(),'Βασικός');
  let result=await page.locator('#countryResults').textContent();
  assert(result.includes('2η · Η.Π.Α.')&&result.includes('60 μόρια')&&result.includes('3η · Γαλλία')&&result.includes('40 μόρια'));
  await page.selectOption('#bilingualPosition1','yes');
  assert((await page.locator('#eligibilityStatus').textContent()).includes('δεν είναι θετικός'));
  await page.selectOption('#preference1','it');
  assert.strictEqual(await page.locator('#bilingualPosition1').inputValue(),'unknown');
  assert.strictEqual(await page.locator('#tableResult').textContent(),'Εναλλακτικός');
  await page.click('#resetBtn');
  assert.strictEqual(await page.locator('#grandTotal').textContent(),'—');
  assert.strictEqual(await page.locator('#countryResults').textContent(),'');
  assert.deepStrictEqual(errors,[]);
  console.log('PASS browser: input, selection, 3 independent totals, distinct languages, conditional checks, destination change, reset, no JS errors.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
