import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {unzipSync} from 'fflate';

async function preview(t,view='board'){
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1500,height:880}});
  page.setDefaultTimeout(20000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);t.diagnostic(e.message);});
  await page.route('**/*',r=>r.request().resourceType()==='document'?
    r.fulfill({contentType:'text/html; charset=utf-8',body:readFileSync('dist/PREVIEW.html')}):r.abort());
  await page.goto('http://127.0.0.1/?view='+view);
  t.after(()=>assert.deepEqual(errors,[]));
  return page;
}
test('雲端教師首頁能直接開啟所選課程工具，齒輪和快捷鍵沒有被裁切',async t=>{
  const p=await preview(t,'home');
  await p.waitForSelector('#homeImportTeacherCourse:visible');
  for(const id of ['homeDriveAuthorize','homeJoin','homeAccountLinks','homeCreate'])assert.ok(await p.isVisible('#'+id),id);
  await p.click('#homeTeacherDrive');
  await p.waitForSelector('#cloudAccountDialog[open]');
  await p.click('#cloudAccountClose');
  await p.locator('.home-tools').first().click();
  await p.waitForSelector('#functionDrawer[open] #presentationMenuButton:visible');
  await p.click('#closeDrawer');
  for (const width of [1920,1500,1440,1300,1240,1200,1024,830,768,721,700,430,375,320]){
    await p.setViewportSize({width,height:800});
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const hidden=await p.evaluate(()=>[...document.querySelectorAll('.topbar .account button:not([hidden])')]
      .filter(b=>!b.closest('.map-more-menu')).filter(b=>{
        const r=b.getBoundingClientRect();
        return !r.width || r.left<0 || r.right>innerWidth+1 || b.scrollWidth>b.clientWidth+1;
      }).map(b=>b.id||b.className));
    assert.deepEqual(hidden,[],width+'px '+hidden);
    for(const id of ['wallInkButton','menuButton','fullscreenButton'])assert.ok(await p.isVisible('#'+id),id);
    if(width<1240)await p.click('.map-more');
    for(const id of ['teacherHomeButton','quickWordCloud','quickLottery','quickSketch','quickBoardTools','copyBoardButton','presentationButton','newBoardButton','studentViewButton','testStudentButton'])
      assert.ok(await p.isVisible('#'+id),width+'px '+id);
    if(width<1240)await p.keyboard.press('Escape');
  }
});
test('齒輪旁畫筆可畫、蓋章、復原與清除，啟用共作白板後發文',async t=>{
  const p=await preview(t);
  await p.waitForSelector('#wallInkButton:visible');
  const rect=()=>p.locator('#board').evaluate(b=>[b.offsetHeight,b.offsetWidth,getComputedStyle(b).backgroundSize]);
  const before=await rect();
  await p.click('#wallInkButton');
  const ink=p.locator('#wallInkLayer');
  await p.mouse.move(550,220);await p.mouse.down();await p.mouse.move(620,310,{steps:6});await p.mouse.up();
  const count=n=>p.waitForFunction(n=>document.querySelector('#wallInkLayer').shadowRoot.querySelector('#lines').childElementCount===n,n);
  await count(1);
  assert.deepEqual(await rect(),before);
  await ink.locator('[data-tool=stamp]').click();await p.mouse.click(820,300);
  await count(2);
  assert.deepEqual(await rect(),before);
  await ink.locator('#undo').click();await count(1);
  await ink.locator('#clear').click();await ink.locator('#confirm').click();await count(0);
  await ink.locator('#done').click();
  await p.click('#quickSketch');
  const toggle=p.locator('[data-setting=sketchBoard]');
  await toggle.click();
  await p.waitForSelector('[data-setting=sketchBoard][aria-checked=true]:enabled');
  await p.click('#closeDrawer');
  await p.click('#quickSketch');
  await p.fill('#sketchTitle','測試共作筆跡');
  const box=await p.locator('#sketchSurface').boundingBox();
  await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
  await p.click('#sketchSave');
  await p.waitForSelector('#board .sketchCard');
  await p.locator('#board .sketchCard').first().click();
  await p.waitForSelector('#sketchDialog[open] #sketchDrawn > *');
});
test('真實瀏覽器產生可開啟的簡報教材、完成完整教師課程匯出匯入',async t=>{
  const p=await preview(t);
  await p.click('#presentationButton');
  await p.waitForSelector('#presentationGenerate:enabled');
  await p.uncheck('#presentationLinkImages');
  await p.click('#presentationGenerate');
  await p.waitForSelector('#presentationGenerate:enabled');
  assert.equal(await p.locator('#presentationDownloads a').count(),3,await p.innerText('#presentationStatus'));
  const data=await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('#presentationDownloads a:last-child').href)).arrayBuffer())));
  const zip=unzipSync(Uint8Array.from(data));
  assert.ok(Object.keys(zip).some(n=>n.endsWith('.pdf') && Buffer.from(zip[n]).toString('ascii',0,4)==='%PDF'));
  assert.ok(Object.keys(zip).some(n=>n.endsWith('.pptx') && unzipSync(zip[n])['ppt/presentation.xml']));
  assert.ok(await p.isDisabled('#presentationPublish'));
  await p.click('#presentationClose');
  await p.click('#quickBoardTools');
  await p.click('#toolsTeacherExport');
  await p.click('#teacherCourseExportStart');
  await p.waitForSelector('#teacherCourseExportStart:enabled');
  assert.ok(await p.isVisible('#teacherCourseDownload'),await p.innerText('#teacherCourseStatus'));
  const file=await p.evaluate(async()=>Array.from(new Uint8Array(await (await fetch(document.querySelector('#teacherCourseDownload').href)).arrayBuffer())));
  await p.click('#teacherCourseClose');
  await p.click('#quickBoardTools');await p.click('#toolsTeacherImport');
  await p.setInputFiles('#teacherCourseFile',{name:'sample.teacher-course.zip',mimeType:'application/zip',buffer:Buffer.from(file)});
  await p.waitForSelector('#teacherCourseImportStart:enabled');
  await p.fill('#teacherCourseName','測試完整課程');
  await p.click('#teacherCourseImportStart');
  await p.waitForSelector('#teacherCourseClose:enabled');
  assert.ok(await p.isVisible('#teacherCourseOpen'),await p.innerText('#teacherCourseStatus'));
});


test('學生、協同教師及擁有者的快捷鍵符合各自權限',async t=>{
  const p=await preview(t);
  await p.waitForSelector('#presentationButton:visible');
  await p.click('#demoSwitch');
  await p.waitForSelector('#presentationButton',{state:'hidden'});
  await p.waitForSelector('#testStudentButton',{state:'hidden'});
  for (const id of ['quickSketch','quickBoardTools','toolsTeacherExport','teacherCourseImport','wallInkButton','quickLottery'])
    assert.equal(await p.locator('#'+id).evaluate(b=>b.hidden),true,id);
  await p.evaluate(()=>{
    const original=window.MYPAD_DEMO.dispatch;
    window.MYPAD_DEMO.dispatch=async function(name,args){
      const result=await original.call(this,name,args);
      if(name==='getBoard' && result.role==='teacher'){
        result.isBoardOwner=false;
        result.wallInk={rev:0,marks:[],visible:true,co:true,next:1};
      }
      return result;
    };
  });
  await p.click('#demoSwitch');
  await p.waitForSelector('#quickBoardTools:visible');
  await p.waitForSelector('#wallInkButton:visible');
  for(const id of ['quickSketch','presentationButton','teacherCourseExport'])
    assert.ok(await p.locator('#'+id).evaluate(b=>b.hidden),id);
  await p.click('#quickBoardTools');
  assert.ok(await p.isVisible('#toolsTeacherImport'));
  assert.equal(await p.isVisible('#toolsTeacherExport'),false);
});

test('教師首頁與設定側欄在捲軸、縮放及窄螢幕下都完整顯示聯絡信箱',async t=>{
  const page=await preview(t,'home');
  const email='coollinyoung@gmail.com';
  async function verify(selector, widths) {
    const link=page.locator(selector+' .maker-credit a');
    await link.waitFor({state:'visible'});
    assert.equal(await link.getAttribute('href'),'mailto:'+email);
    for (const [width,zoom] of widths) {
      await page.setViewportSize({width,height:620});
      await page.evaluate(z=>{document.body.style.zoom=z},zoom);
      await link.focus();
      await link.scrollIntoViewIfNeeded();
      const result=await link.evaluate((a,address)=>{
        const range=document.createRange();
        const node=a.lastChild;
        const start=node.textContent.indexOf(address);
        range.setStart(node,start);
        range.setEnd(node,start+address.length);
        const box=a.getBoundingClientRect();
        const lines=[...range.getClientRects()];
        return {rows:lines.length,contained:lines.every(r=>r.left>=box.left-1&&r.right<=box.right+1&&r.bottom<=box.bottom+1),
          scrolls:a.scrollWidth>a.clientWidth+1};
      },email);
      assert.deepEqual(result,{rows:1,contained:true,scrolls:false},selector+' '+width+'px × '+zoom);
    }
    await page.evaluate(()=>{document.body.style.zoom='1'});
  }
  await verify('.home-sidebar',[[1000,1],[820,1],[375,1],[1440,1]]);
  await page.locator('.home-tools').first().click();
  // Reserve the space occupied by a non-overlay scrollbar even on headless Chrome.
  await page.addStyleTag({content:'.settings-nav {scrollbar-gutter:stable} .settings-nav::-webkit-scrollbar {width:17px}'});
  await verify('.settings-nav',[[1280,1],[1024,1.25],[820,1],[681,1],[375,1],[1440,1.5]]);
});
