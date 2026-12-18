import test from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

test("欄名自動加寬、改短復原，箭頭及翻頁鍵依欄位位置移動", async (t) => {
  const browser = await chromium.launch({ channel: "chrome" });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true });
  page.setDefaultTimeout(10000);
  await page.goto(new URL("../dist/PREVIEW.html?view=board", import.meta.url).href);
  const columns = page.locator('#board[data-layout="columns"] > .column');
  const target = columns.nth(1);
  const track = page.locator("#boardScrollTrack");
  const left = (i) => columns.nth(i).evaluate((el) => el.getBoundingClientRect().left);
  const width = (column) => column.evaluate((el) => el.offsetWidth);

  async function rename(name) {
    await target.locator(".column-menu summary").click();
    await target.getByRole("button", { name: "修改名稱" }).click();
    await page.fill("#manageSectionName", name);
    await page.click("#saveSectionChange");
    await target.getByRole("heading", { name, exact: true }).waitFor();
    // 除了欄寬，也實際量測文字行數與相鄰操作鈕的邊界。
    const fits = await target.locator(".column-header").evaluate((head) => {
      const title = head.querySelector("h2");
      const range = document.createRange();
      range.selectNodeContents(title);
      const boxes = [...head.querySelectorAll(".column-drag-handle, h2, .count, summary")]
        .map((el) => el.getBoundingClientRect());
      return range.getClientRects().length === 1 && title.scrollWidth <= title.clientWidth + 1 &&
        boxes.every((box, i) => !i || box.left > boxes[i - 1].right) &&
        boxes.at(-1).right <= head.getBoundingClientRect().right;
    });
    assert.ok(fits, name);
    return width(target);
  }

  assert.equal(await rename("短"), 230);
  const sample = await rename("結構化提示詞");
  assert.ok(sample >= 230);
  assert.ok(await rename("各組討論結果與課堂心得分享") > sample);
  assert.equal(await width(columns.first()), 230);

  await page.setViewportSize({ width: 450, height: 800 });
  await track.press("Home");
  const start = await left(0);
  await page.click("#boardScrollRight");
  assert.ok(Math.abs(await left(1) - start) <= 1);
  await track.press("PageDown");
  assert.ok(Math.abs(await left(2) - start) <= 1);
  await page.click("#boardScrollLeft");
  assert.ok(Math.abs(await left(1) - start) <= 1);
  await track.press("PageUp");
  assert.ok(Math.abs(await left(0) - start) <= 1);

  // 150% 時第一欄仍放得下，但加上欄距已超過兩側留白之間的寬度。
  await page.setViewportSize({ width: 390, height: 820 });
  const zoom = (percent) => page.locator("#boardZoomSlider").evaluate((slider, value) => {
    slider.value = value;
    slider.dispatchEvent(new Event("input"));
  }, percent);
  await zoom(150);
  await track.press("Home");
  await track.press("PageDown");
  assert.ok(Math.abs(await left(1) - start) <= 1);
  await track.press("PageUp");
  assert.ok(Math.abs(await left(0) - start) <= 1);
  await zoom(100);
  await page.setViewportSize({ width: 1280, height: 800 });
  assert.equal(await rename("小組"), 230);
  await page.click("#menuButton");
  await page.click('[data-settings-page="appearance"]');
  await page.check("#postWidthWide");
  await page.locator("#appearanceStatus").filter({ hasText: "已保存" }).waitFor();
  await page.click("#closeDrawer");
  assert.equal(await width(target), 340);
  assert.ok(await rename("長".repeat(80)) > 340);
  await track.press("Home");
  await track.press("PageDown");
  const before = await left(1);
  await track.press("PageDown");
  const distance = before - await left(1);
  assert.ok(distance > 0 && distance <= 1280, "超長欄位須分段移動");
});
