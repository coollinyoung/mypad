import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';
import { setupBoardZoom, zoomPercent } from '../src/board-zoom.js';
test('zoom clamps saved corruption, supports slider/buttons/reset and survives a new page', () => {
  const w=new Window(); w.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8');
  const $=id=>w.document.getElementById(id), values=new Map(),store={get:k=>values.get(k),set:(k,v)=>values.set(k,v)};let refreshes=0;
  const args={board:$('board'),slider:$('boardZoomSlider'),output:$('boardZoomValue'),minus:$('boardZoomOut'),plus:$('boardZoomIn'),reset:$('boardZoomReset'),store,refresh:()=>refreshes++};
  for(const v of [null,undefined,'bad',0,1000])assert.equal(zoomPercent(v),100);
  const ui=setupBoardZoom(args);assert.equal(ui.percent,100);
  args.slider.value='65';args.slider.dispatchEvent(new w.Event('input'));assert.equal(ui.percent,65);assert.equal(args.board.style.getPropertyValue('--board-zoom'),'0.65');
  assert.equal(setupBoardZoom(args).percent,65);args.reset.click();assert.equal(args.output.textContent,'100%');
  args.slider.value='50';args.slider.dispatchEvent(new w.Event('input'));assert.equal(args.minus.disabled,true);assert.equal(args.slider.getAttribute('aria-valuetext'),'50%');
  assert.ok(refreshes>=4);assert.equal(w.document.body.style.zoom,'');
});
test('class QR shortcut is the first main menu item with one unique existing handler target', () => {
  const w=new Window();w.document.body.innerHTML=readFileSync(new URL('../src/Index.html',import.meta.url),'utf8');
  assert.equal(w.document.querySelector('.settings-nav button').id,'classAccessButton');
  assert.equal(w.document.querySelectorAll('#classAccessButton').length,1);
});
