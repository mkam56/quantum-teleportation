import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(resolve(process.env.QUANTUM_BROWSER_TOOLS??'.','package.json'));
const base=process.env.QUANTUM_BASE_URL??'http://127.0.0.1:4173';
const {chromium}=require('playwright');
const AxeBuilder=require('@axe-core/playwright').default;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true});
const dir='docs/screenshots/bb84-path';await mkdir(dir,{recursive:true});
try {
 for(const [width,height] of [[1440,900],[390,844]]) {
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/network.html#bb84');
  const act=async a=>page.locator(`[data-action="${a}"]`).press('Enter');
  const shot=async n=>{await page.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});await page.screenshot({path:`${dir}/${n}-${width}.png`,fullPage:true});};
  const audit=async()=>{const v=(await new AxeBuilder({page}).analyze()).violations;assert.deepEqual(v.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),[]);};
  await shot('start');await audit();await page.locator('.qst-skip').focus();await page.locator('.qst-skip').press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'bb-primary');assert.equal(await page.locator('.bb-photon').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.locator('#bb-bob').selectOption('1');await act('measure');assert.match(await page.locator('.bb-optics').textContent(),/50%/);await act('measure');
  await act('next');await page.locator('#bb-bob').selectOption('0');await page.locator('#eve-basis').selectOption('0');
  await act('measure');assert.match(await page.locator('.bb-optics').textContent(),/100%/);
  await page.locator('#eve-basis').selectOption('1');await act('measure');await shot('eve-possibilities');await audit();
  for(let i=0;i<4;i++)await act('measure');
  await act('next');assert.equal(await page.locator('.bb-record').count(),24);
  await act('next');await shot('sifting');await act('next');await shot('test-bits');await audit();
  assert.equal(await page.locator('.bb-record.error').count(),1);
  await page.locator('.bb-record.error').press('Enter');for(let i=0;i<5;i++)await act('measure');
  const saved=await page.locator('#practice-result').textContent();assert.match(saved,/Бит отличается/);await shot('error-replay');
  await act('measure');for(let i=0;i<5;i++)await act('measure');assert.equal(await page.locator('#practice-result').textContent(),saved);
  await act('return');await act('next');await shot('comparison');await audit();
  assert.equal(await page.locator('.bb-strip-group').count(),2);
  for(const w of [320,390,768,1024,1440,1920]) {await page.setViewportSize({width:w,height:w<800?844:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);assert.ok(await page.locator('.bb-footer').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),'footer below screen '+w);}
  await page.locator('#bb-mode').selectOption('0');assert.equal(await page.locator('.bb-record.error').count(),0);
  await page.locator('#experiments').selectOption('chsh');assert.equal(await page.locator('.bb-story').count(),0);assert.equal(await page.locator('#practice-next').count(),1);
  await page.locator('#experiments').selectOption('bb84');
  for(const w of [320,390,768,1024,1440,1920]) {
   await page.setViewportSize({width:w,height:w<800?844:900});
   await page.locator('#experiments').selectOption('chsh');await page.locator('#experiments').selectOption('bb84');
   for(let stage=0;stage<6;stage++) {
    assert.ok(await page.locator('.bb-footer').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),`stage ${stage} footer below screen ${w}`);
    if(stage<5)await act('next');
   }
  }
  await act('next');await act('next');await act('next');await act('run');await page.waitForTimeout(1700);await act('run');
  await page.locator('#experiments').selectOption('chsh');await page.waitForTimeout(700);assert.equal(await page.locator('.bb-story').count(),0);
  await page.locator('#experiments').selectOption('bb84');await act('next');await act('next');
  await page.clock.install();await act('seed');await page.clock.runFor(60000);
  assert.equal(await page.locator('[data-action="run"]').textContent(),'Передать новый пакет');
  assert.equal(await page.locator('.bb-record[aria-pressed="true"] span').textContent(),'24');
  assert.deepEqual(errors,[]);await context.close();console.log('PASS BB84',width);
 }
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'no-preference'});const page=await context.newPage();
 await page.goto(base+'/network.html#bb84');await page.waitForTimeout(650);
 assert.notEqual(await page.locator('.travel-first').evaluate(el=>getComputedStyle(el).transform),'none');
 await page.locator('[data-action="next"]').click();await page.locator('#eve-basis').selectOption('0');
 assert.equal(await page.locator('.bb-rotor-eve').first().evaluate(el=>getComputedStyle(el).animationName),'bb-basis-turn');
 await page.locator('[data-action="next"]').click();await page.locator('[data-action="run"]').click();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
 assert.equal(await page.locator('[data-action="run"]').textContent(),'Передать новый пакет');
 await page.goto(base+'/network.html#bb84');
 await page.evaluate(()=>{document.documentElement.style.zoom='2';});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow at 200% zoom');
 await page.locator('#bb-primary').scrollIntoViewIfNeeded();assert.ok(await page.locator('#bb-primary').isVisible());
 await context.close();console.log('PASS BB84 normal motion, visibility pause and 200% zoom');
}finally{await browser.close();}
