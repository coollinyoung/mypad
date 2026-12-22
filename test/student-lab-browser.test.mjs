import test from 'node:test';
import assert from 'node:assert/strict';
const phone=process.env.MYPAD_IPHONE;
import { chromium, webkit, devices } from 'playwright-core';
import { readFileSync } from 'node:fs';

// 測試學生名單：獨立分頁副本
test("12 位測試學生切換、投稿、返回教師與窄螢幕排版", async t => {
  const browser = phone ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage(phone ? devices[phone] : {});
  await page.route('**/*', route => route.request().resourceType() === 'document' ?
    route.fulfill({ contentType:'text/html; charset=utf-8', body: readFileSync('dist/PREVIEW.html') }) : route.abort());
  await page.goto('http://127.0.0.1/?view=board');
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); t.diagnostic(error.stack); });
  page.setDefaultTimeout(10000);
  const widths = [1440, 1024, 820, 768, 681, 680, 375, 320];
  async function checkSwitch() {
    for (const width of widths) {
      await page.setViewportSize({width, height: 800});
      // 旋轉或縮小視窗後，等候「更多」選單移動原按鈕。
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
      const issue = await page.locator('#testStudentButton').evaluate(el => {
        const a = el.getBoundingClientRect();
        if (a.left < 0 || a.right > innerWidth+1 || el.scrollWidth > el.clientWidth+1) return '按鈕超出範圍';
        for (const other of document.querySelectorAll('.topbar button, .topbar .account-identity')) {
          if (other === el || !other.getClientRects().length) continue;
          const b = other.getBoundingClientRect();
          if (other.matches('button')) {
            if (Math.abs(a.y + a.height/2 - b.y - b.height/2) > 1) return '功能按鈕換行 ' + other.id;
            if (b.left < 0 || b.right > innerWidth+1) return '功能按鈕超出範圍 ' + other.id;
          }
          if (Math.min(a.right,b.right) > Math.max(a.left,b.left) &&
              Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top)) return other.innerText;
        }
        return '';
      });
      assert.equal(issue,'',width + 'px 按鈕重疊或超出範圍 ' + issue);
    }
  }
  await page.waitForSelector('#testStudentButton:visible');
  await checkSwitch();
  await page.setViewportSize({width: 1200, height: 800});
  await page.waitForSelector('#teacherHomeButton:visible');
  // 長帳號仍只佔姓名下方的一行，且畫布可從頁首一直落筆到頁尾。
  assert.ok(await page.evaluate(() => {
    const name = document.getElementById('accountName'), email = document.getElementById('accountEmail');
    const saved = [email.textContent, email.hidden];
    email.textContent = 'Google Drive：' + 'teacher@example.test'.repeat(5);
    email.hidden = false;
    const a = name.getBoundingClientRect(), b = email.getBoundingClientRect();
    const fits = a.height > 0 && a.bottom <= b.top && b.height > 0 && b.height <= 20 &&
      b.right <= document.getElementById('teacherHomeButton').getBoundingClientRect().left;
    [email.textContent, email.hidden] = saved;
    return fits;
  }));
  await page.click('#wallInkButton');
  assert.ok(await page.evaluate(() => {
    const root = document.getElementById('wallInkLayer').shadowRoot;
    return [3, innerWidth-3].every(x => [3, innerHeight-3].every(y => root.elementFromPoint(x,y)?.id === 'ink'));
  }));
  await page.click('#wallInkButton');
  const teacherName = await page.innerText('#accountName');
  const stored = await page.evaluate(() => sessionStorage.getItem('mypad:session'));
  await page.click('#menuButton');
  await page.click('[data-settings-page="classroom"]');
  await page.click('#testStudentMenu');
  const list = page.locator('#testStudentList button');
  assert.equal(await list.count(), 12);
  assert.equal(await list.filter({hasText:'已登入'}).count(), 12);
  for (const width of widths) {
    await page.setViewportSize({width, height: 800});
    const issues = await page.locator('#testStudentDialog').evaluate(dialog => {
      const issues = [];
      const controls = [...dialog.querySelectorAll('button, select')].filter(el => el.getClientRects().length);
      if (dialog.scrollWidth > dialog.clientWidth + 1) issues.push('overflow');
      for (const [i, el] of controls.entries()) {
        const a = el.getBoundingClientRect();
        if (a.left < 0 || a.right > innerWidth + 1) issues.push(el.innerText);
        for (const other of controls.slice(i+1)) {
          const b = other.getBoundingClientRect();
          if (Math.min(a.right,b.right) + 7 > Math.max(a.left,b.left) &&
              Math.min(a.bottom,b.bottom) + 7 > Math.max(a.top,b.top)) issues.push(el.innerText + '/'+other.innerText);
        }
      }
      return issues;
    });
    assert.deepEqual(issues, [], width + 'px ' + issues.join(','));
  }
  // 練習分組測試開始
  await page.click('#testStudentGroups');
  const rows = page.locator('#groupStudents .group-member-row');
  await rows.nth(11).waitFor();
  assert.equal(await rows.count(),12);
  assert.equal(await page.getAttribute('#groupsPractice','aria-pressed'),'true');
  await page.fill('#groupCount','3');
  await page.click('#groupAuto');
  await page.waitForSelector('#groupStudents .group-tag.assigned');
  const tags = page.locator('#groupStudents .group-tag');
  assert.deepEqual(await tags.allTextContents(),['第1組','第2組','第3組'].flatMap(g=>Array(4).fill(g)));
  for (const width of [320, 375, 820, 1200]) {
    await page.setViewportSize({width,height:800});
    const ok = await page.locator('#groupsDialog').evaluate(dialog=>{
      const row = dialog.querySelector('.group-member-row');
      const label = row.querySelector('label').getBoundingClientRect();
      const remove = row.querySelector('button').getBoundingClientRect();
      const a = dialog.querySelector('#groupsReal').getBoundingClientRect();
      const b = dialog.querySelector('#groupsPractice').getBoundingClientRect();
      return dialog.scrollWidth <= dialog.clientWidth + 1 &&
        (remove.left >= label.right + 4 || remove.top >= label.bottom + 4) &&
        (b.left >= a.right + 4 || b.top >= a.bottom + 4) && remove.right <= innerWidth;
    });
    assert.ok(ok,width+'px 分組名單或按鈕超出範圍或重疊');
  }
  await rows.last().locator('button').click();
  await page.click('#groupMemberCancel');
  assert.equal(await rows.count(),12);
  await rows.last().locator('button').click();
  await page.click('#groupMemberConfirm');
  await page.click('#groupRemovedTitle');
  assert.equal(await rows.count(),11);
  await page.click('#groupTryStudent');
  assert.equal(await list.count(),11);
  assert.equal(await list.filter({hasText:'測試學生 12'}).count(),0);
  await page.click('#testStudentGroups');
  await page.click('#groupRemovedTitle');
  await page.click('#groupRemovedRows button');
  await page.click('#groupMemberConfirm');
  await rows.nth(11).waitFor();
  assert.equal(await tags.last().innerText(),'未分組');
  await rows.last().locator('input').check();
  await page.selectOption('#groupAssignTarget',{index:2});
  await page.click('#groupAssign');
  await page.click('#groupTryStudent');
  assert.equal(await page.inputValue('#testStudentGroup'),'assigned');
  assert.match(await list.nth(11).innerText(),/第2組/);
  await list.nth(11).click();
  await page.waitForSelector('body.testing-student #testStudentButton:enabled');
  assert.match(await page.innerText('#testStudentButton'), /返回授課教師/);
  assert.equal(await page.innerText('#accountName'), '測試學生 12');
  assert.equal(await page.isVisible('#teacherHomeButton'), false);
  assert.equal(await page.isVisible('#studentViewButton'), false);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('mypad:session')), stored);
  await checkSwitch();
  await page.click('#newPostButton');
  await page.fill('#postTitle', '學生模擬作品');
  await page.fill('#postBody', '只在練習副本');
  await page.click('#submitButton');
  await page.locator('#board').getByText('學生模擬作品', {exact:true}).first().waitFor();
  await page.click('#testStudentButton');
  await page.waitForSelector('#studentViewButton:visible');
  assert.equal(await page.innerText('#accountName'), teacherName);
  assert.doesNotMatch(await page.innerText('#board'), /學生模擬作品/);
  assert.equal(await page.evaluate(() => sessionStorage.getItem('mypad:session')), stored);
  await page.setViewportSize({width: 1024, height: 780});
  await page.click('#testStudentButton');
  await list.first().click();
  await page.waitForSelector('body.testing-student #testStudentButton:enabled');
  assert.equal(await page.innerText('#accountName'), '測試學生 01');
  await page.click('#testStudentButton');
  await page.waitForSelector('#studentViewButton:visible');
  await page.click('#testStudentButton');
  page.once('dialog', d => d.accept());
  await page.click('#testStudentReset');
  await page.locator('#testStudentStatus').getByText('已清除本頁練習內容。').waitFor();
  await list.last().click();
  await page.waitForSelector('body.testing-student #testStudentButton:enabled');
  assert.doesNotMatch(await page.innerText('#board'), /學生模擬作品/);
  await page.click('#testStudentButton');
  await page.waitForSelector('#studentViewButton:visible');
  await page.click('#studentViewButton');
  await page.waitForSelector('body.student-preview #studentViewButton:enabled');
  assert.equal(await page.isVisible('#testStudentButton'), false);
  await page.click('#studentViewButton');
  await page.waitForSelector('#testStudentButton:visible');
  assert.equal(await page.innerText('#accountName'), teacherName);
  assert.deepEqual(errors, []);
});

test("COL-02 教師可從自己已發布的貼文直接刪除整個便利貼白板", async t => {
  const browser = phone ? await webkit.launch() : await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage(phone ? devices[phone] : {});
  await page.route('**/*', route => route.request().resourceType() === 'document' ?
    route.fulfill({ contentType:'text/html; charset=utf-8', body: readFileSync('dist/PREVIEW.html') }) : route.abort());
  await page.goto('http://127.0.0.1/?view=board');
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); t.diagnostic(error.stack); });
  page.setDefaultTimeout(10000);
  await page.waitForSelector('#testStudentButton:visible');
  await page.click('#newPostButton');
  await page.fill('#postTitle', '我的草稿');
  await page.click('#stickyTool');
  await page.locator('#stickyPalette button').first().click();
  await page.fill('#stickyText', '3210');
  await page.click('#stickySave');
  await page.click('#stickyClose');

  await page.fill('#postBody', '保留內文');
  await page.click('#submitButton');
  const card = page.locator('#board .card').filter({hasText:'保留內文'});
  const controls = card.locator('.sticky-card-actions');
  await controls.waitFor();
  assert.deepEqual(await controls.locator('button').allTextContents(), ['刪除單張便利貼','刪除整個便利貼白板']);
  await controls.locator('.sticky-remove-board').click();
  assert.match(await page.innerText('.sticky-remove-confirm'), /全部 1 張/);
  await page.click('.sticky-remove-confirm .quiet');
  await controls.locator('.sticky-remove-board').click();
  await page.click('.sticky-remove-confirm .danger');
  await controls.waitFor({state:'detached'});
  assert.match(await card.innerText(), /保留內文/);
  assert.equal(await card.locator('.sticky-card-preview').count(),0);
  assert.equal(errors.length,0);
});
