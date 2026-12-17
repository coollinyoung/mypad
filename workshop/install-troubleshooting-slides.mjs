// 安裝排錯補充頁：沿用雙配色主題；錯誤訊息用文字重現，不偽裝成 Google 截圖。
const source='https://github.com/coollinyoung/mypad/blob/main/docs/INSTALL-TROUBLESHOOTING.md';
const steps=items=>items.map(([title,text],i)=>`<div class="instruction"><span class="step-no">${i+1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
const card=(title,text)=>`<div class="callout"><strong>${title}</strong><p>${text}</p></div>`;
export const installTroubleshootingSlides=[
 {chapter:3,type:'split',kicker:'安裝排錯 01 / 版本與專案',title:'同一份部署包，才能正確套用',lead:'看到「安裝設定不屬於這個專案」時，先檢查檔案來源。',body:`<div>${steps([
 ['同包取用三個正式檔','從新版 START.html 取代程式碼、Index.html 與資訊清單，儲存。'],
 ['核對專案，再重新產生設定','使用目前專案網址與教師帳號；更新原部署後，從同包精靈重建 Setup。'],
 ['執行成功，再更新原部署','看到設定完成後刪除 Setup.gs，儲存並發布「新版本」。']
 ])}</div><div>${card('錯誤文字重現 · 非畫面截圖','安裝設定不屬於這個專案，請重新複製正確的編輯器網址。')}${card('版本有不同用途','以舊版 v0.2.70 為例，當時的 Setup 格式為 0.2.69，兩者可相容。')}<p class="fine">舊主程式也可能觸發此訊息。不要只改版本數字或刪掉檢查條件。</p></div>`,notes:'本機已重現舊主程式與新版設定的錯誤；不能從錯誤行號斷言線上程式版本。完成安裝者只更新說明無須重跑 Setup。程式碼可名為 Code.gs 或程式碼.gs。重新開精靈後密鑰須從自己的 JSON 匯入；不可把設定截圖公開。',sources:[['完整排錯步驟',source]]},
 {chapter:3,type:'split',kicker:'安裝排錯 02 / HTML 檔名',title:'Index 的 I，一定要大寫',lead:'檔名修正後，還要讓正式網址使用新版本。',body:`<div>${steps([
 ['找到 HTML 檔並重新命名','將 index 改成 Index；新增時選「＋ → HTML」。'],
 ['名稱只輸入 Index，儲存','Google 自動補 .html；不可命名為 Index.html.html 或 Index.gs。'],
 ['管理部署 → 鉛筆 → 新版本','按部署完成更新，再重新整理原本的 /exec。']
 ])}</div><div>${card('錯誤文字重現 · 非畫面截圖','Exception: 找不到名為「Index」的 HTML 檔案。')}${card('正確的檔案清單','程式碼.gs ／ Index.html ／ appsscript.json')}<p class="fine">只儲存不會更新已發布版本。改名不必重跑 Setup，也不必重建資料夾。</p></div>`,notes:'原第23頁是新增 Index 的實際 Google 操作圖；第44頁是管理部署作業。使用原部署保留ID與網址，不要新增另一份部署。官方HTML範例以Index.html配合Index名稱載入。',sources:[['完整排錯步驟',source],['Google HTML 檔案','https://developers.google.com/apps-script/guides/html'],['更新原部署','https://developers.google.com/apps-script/concepts/deployments']]},
 {chapter:3,type:'split',kicker:'安裝排錯 03 / Google 來源資訊',title:'藍色提示列，不代表安裝失敗',lead:'看到 MyPad 已載入，就能繼續使用與教學。',body:`<div>${steps([
 ['辨識來源資訊列','「這個應用程式是由 Google Apps Script 的使用者建立」。'],
 ['需要空間時，按右側 ×','可關閉當下提示；重整或下次開啟可能再出現。'],
 ['再開 MyPad 全螢幕教學','按 Esc 返回；這不會永久移除 Google 提示。']
 ])}</div><div>${card('資訊列文字重現 · 非畫面截圖','這個應用程式是由 Google Apps Script 的使用者建立。')}${card('維持 Apps Script＋Drive','Google 未提供公開的永久關閉設定；不需要另架網站。')}<p class="fine">這與「Google 尚未驗證應用程式」的授權警告不同；不必因此重裝。</p></div>`,notes:'截至2026-12-08，公開HTML Service文件未提供移除外層來源列的API。iframe隔離限制使MyPad本身不能直接操作Google外層頁面。不承諾OAuth驗證或全螢幕可永久消除此列。',sources:[['完整排錯步驟',source],['Google 隔離框架限制','https://developers.google.com/apps-script/guides/html/restrictions']]}
];
