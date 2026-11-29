import assert from 'node:assert/strict';
import {mkdir, copyFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const base = 'http://127.0.0.1:4173/';
const browser = await chromium.launch({headless:true});
const pages = ['index','recursos','downloads','instalar','conectar','versoes','play-store'];
await mkdir('preview',{recursive:true});
try {
  for (const [label,width,height] of [['celular',390,844],['desktop',1440,900]]) {
    const context = await browser.newContext({viewport:{width,height},isMobile:label==='celular',hasTouch:label==='celular'});
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400) errors.push(r.status()+' '+r.url());});
    for(const name of pages) {
      await page.goto(base+name+'.html');
      assert(await page.locator('h1').isVisible(),name);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow');
      assert(await page.locator('nav a').count()===6);
      for (const url of await page.locator('a[href]').evaluateAll(links=>links.map(a=>a.href))) {
        if(url.startsWith(base)) assert((await context.request.get(url)).ok(),url);
      }
      if(label==='celular'){
        const y=await page.locator('main').evaluate(el=>el.getBoundingClientRect().top);
        await page.locator('#menu').click();
        assert(await page.locator('nav').isVisible());
        assert.equal(y,await page.locator('main').evaluate(el=>el.getBoundingClientRect().top));
        await page.keyboard.press('Escape');
        assert(await page.locator('#menu').evaluate(el=>el===document.activeElement));
      }
      if(name==='instalar'||name==='conectar'){
        assert(await page.locator('ol.steps li').count()===4);
        for(const step of await page.locator('ol.steps li').all()) assert(await step.isVisible());
      }
      if(name==='recursos'){
        await page.getByRole('button',{name:'No computador'}).click();
        assert(await page.locator('#pc').isVisible());
        await page.getByRole('button',{name:'No celular'}).focus();
        await page.keyboard.press('Enter');
        assert(await page.locator('#scan').isVisible());
        await page.goto(base+'recursos.html#pc');
        assert(await page.locator('#pc').isVisible());
      }
      if(name==='downloads'){
        const downloadPromise=page.waitForEvent('download');
        await page.getByRole('link',{name:'Baixar APK',exact:true}).click();
        const dl=await downloadPromise;
        assert(dl.suggestedFilename().endsWith('.apk'));
        assert.equal(await dl.failure(),null);
      }
      if(name==='versoes'){
        const row=page.locator('details:not([open])').last();
        const summary=row.locator('summary');
        await summary.focus();
        await page.keyboard.press('Space');
        assert(await page.locator('details').last().locator('p').isVisible());
      }
      if(name==='play-store'){
        const shot=page.locator('[data-preview]').first();
        await shot.click();
        assert(await page.locator('dialog').isVisible());
        await page.keyboard.press('Escape');
        assert(await shot.evaluate(el=>el===document.activeElement));
      }
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const name of pages){
      await page.goto(base+name+'.html');
      assert.equal(await page.evaluate(()=>document.getAnimations().length),0,name+' reduced motion');
    }
    assert.deepEqual(errors,[]);
    await context.close();
    const recording=await browser.newContext({viewport:{width,height},isMobile:label==='celular',hasTouch:label==='celular',recordVideo:{dir:'recordings',size:{width,height}}});
    const demo=await recording.newPage();
    const pause=ms=>demo.waitForTimeout(ms);
    await demo.goto(base+'index.html'); await pause(850);
    if(label==='celular'){await demo.locator('#menu').click();await pause(450);}
    await demo.goto(base+'recursos.html'); await demo.getByRole('button',{name:'No computador'}).click();await pause(800);
    await demo.goto(base+'versoes.html');await demo.locator('summary').last().click();await pause(650);
    await demo.goto(base+'play-store.html');await pause(1050);
    await demo.locator('[data-preview]').first().click();await pause(1000);
    const video=demo.video();
    await recording.close();
    await copyFile(await video.path(),'preview/'+label+'.webm');
    console.log(label+': sete páginas verificadas e vídeo gravado');
  }
} finally {await browser.close();}
