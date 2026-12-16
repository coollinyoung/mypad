import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';

// 測試學生名單：獨立分頁副本
test("12 位測試學生切換、投稿、返回教師與窄螢幕排版", async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.route('**/*', route => route.request().resourceType() === 'document' ?
    route.fulfill({ contentType:'text/html; charset=utf-8', body: readFileSync('dist/PREVIEW.html') }) : route.abort());
  await page.goto('http://127.0.0.1/?view=board');
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); t.diagnostic(error.stack); });
  page.setDefaultTimeout(10000);
  const widths = [1440, 820, 681, 680, 375, 320];
  async function checkSwitch() {
    for (const width of widths) {
      await page.setViewportSize({width, height: 800});
      const issue = await page.locator('#testStudentButton').evaluate(el => {
        const a = el.getBoundingClientRect();
        if (a.left < 0 || a.right > innerWidth+1 || el.scrollWidth > el.clientWidth+1) return '按鈕超出範圍';
        for (const other of document.querySelectorAll('.topbar button, .topbar .account-identity')) {
          if (other === el || !other.getClientRects().length) continue;
          const b = other.getBoundingClientRect();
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
