/* Run against a PHP server: GUIDE_URL=http://127.0.0.1:8000/dikaiologitika-tekna-anapiria.php node tests/children-disability-v32310-browser.js */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({headless:true});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const url=process.env.GUIDE_URL||'http://127.0.0.1:8000/dikaiologitika-tekna-anapiria.php';
    await page.goto(url);
    const select=async(id,value)=>page.locator('#'+id).selectOption(value);
    const check=async(id)=>page.locator('#'+id).check();
    await select('criterion','both');
    assert.equal(await page.locator('#childRows > section').count(),1);
    await select('child1-age','under23');await select('child1-unmarried','yes');await select('child1-custody','yes');await select('child1-familyCase','ordinary');
    assert.equal(await page.locator('#child1-activity-field').isVisible(),false);
    await select('family-origin','greek');await select('family-request','yes');await select('family-identity','yes');
    await page.locator('#addChildBtn').click();
    await select('child2-age','23to24');await select('child2-unmarried','yes');await select('child2-custody','yes');await select('child2-activity','study');await select('child2-activityProof','no');await select('child2-familyCase','ordinary');
    assert.equal(await page.locator('#child2-activityProof-field').isVisible(),true);
    await check('candidate-claim');await page.locator('#candidate-percent').fill('80');await select('candidate-mental','no');await select('candidate-certType','kepa');await select('candidate-validity','indefinite');await select('candidate-certificateReady','yes');
    assert.equal(await page.locator('#declaredScore').innerText(),'38,00');
    assert.equal(await page.locator('#documentedScore').innerText(),'35,00');
    // Every person uses the same bounded input, including dynamically added children.
    await check('spouse-claim');await check('child1-disabilityClaim');
    for(const id of ['candidate-percent','spouse-percent','child1-percent']){
      const field=page.locator('#'+id);
      await field.fill('120');assert.equal(await field.inputValue(),'100');
      assert.ok((await page.locator('#'+id+'-limit').innerText()).includes('100%'));
      await field.fill('67.5');assert.equal(await field.inputValue(),'67.5');
      assert.equal(await page.locator('#'+id+'-limit').innerText(),'');
      await field.fill('-5');assert.equal(await field.inputValue(),'0');
      await field.fill('');assert.equal(await field.inputValue(),'');
    }
    await page.locator('#spouse-claim').uncheck();
    await page.locator('#child1-disabilityClaim').uncheck();
    await page.locator('#candidate-percent').fill('120');
    assert.equal(await page.locator('#disabilityScore').innerText(),'40,00');
    await select('criterion','children');
    assert.equal(await page.locator('#declaredScore').innerText(),'6,00');
    await page.locator('[data-remove-child="child2"]').click();
    assert.equal(await page.locator('#declaredScore').innerText(),'3,00');
    await page.locator('#resetBtn').click();
    assert.equal(await page.locator('#childRows > section').count(),0);
    assert.equal(await page.locator('#declaredScore').innerText(),'—');
    assert.equal(await page.locator('#guideOutput').isVisible(),false);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    assert.deepEqual(errors,[]);
    console.log('PASS mobile interaction, live scores, stale-state removal, reset');
  } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
