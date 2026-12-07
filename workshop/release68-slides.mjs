// 階段發布教材：只陳述已修正內容與實際驗證範圍，沿用兩版簡報的版面樣式。
const source='https://github.com/coollinyoung/mypad/blob/main/docs/FUNCTIONAL-REVIEW-2026-12-07.md';
const steps=items=>items.map(([title,text],i)=>`<div class="instruction"><span class="step-no">${i+1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
const callout=(title,text)=>`<div class="callout"><strong>${title}</strong><p>${text}</p></div>`;
export const release68Slides=[
 {chapter:3,type:'split',kicker:'v0.2.68 / 功能修正',title:'互評開關分開，欄位操作連續',lead:'維持既有課程與操作方式，修正兩個實際操作問題。',body:`<div>${steps([
 ['互評活動與全班開關分開','建立或結束互評，不再覆寫齒輪選單的功能開關。'],
 ['新增欄位後可立即更名','保存成功即取得最新欄位版號，接著改名或排序。'],
 ['測試範圍公開','本機功能回歸通過；正式帳號尚待補齊的情境列在檢查報告。']
 ])}</div><div>${callout('部署包與教材一起更新','解壓縮開啟 START.html；無須自行安裝建置工具。')}${callout('保留課程資料','更新原專案及原部署，不刪除看板、附件或登入設定。')}<p class="fine">本版未重跑 250 人負載測試。文字雲高負載仍需等待，不保證 5 秒同步。</p></div>`,notes:'本機回歸包含貼文、留言表情、投票、活動時間、分組、互評、課程包、PDF、便利貼、抽籤及分享等。不能把本機模擬帳號視為所有真實 Google 帳號完成驗收。完整缺口請查功能報告。',sources:[['功能檢查報告',source]]},
 {chapter:3,type:'split',kicker:'既有教師 / 升級 v0.2.68',title:'三個步驟，繼續使用原看板',lead:'已安裝 v0.2.67 的教師，本次不增加 Google 權限。',body:`<div>${steps([
 ['下載並解壓縮教師部署包','先備份原看板資料，保留原專案與部署 ID。'],
 ['更新原專案的正式檔案','貼入 Code.gs、Index.html、appsscript.json 並儲存。不要重跑 Setup.gs。'],
 ['原部署選新版本，再重新整理','部署 → 管理部署作業 → 編輯 → 新版本 → 部署。繼續使用原入口。']
 ])}</div><div>${callout('新教師：從安裝精靈開始','開啟 START.html，依四步指引完成；Google 本人驗證及授權由教師操作。')}${callout('v0.2.66 或更早版本','依前頁初始化背景補送，完成排程授權，再發布新版本。')}<p class="fine">更新後可用測試欄位連續新增與更名，並確認互評活動開關正常。</p></div>`,notes:'保留 Script Properties、Drive 目錄與 board.json。這次沒有新增 API、付費服務或學生授權。舊版排程初始化只需對尚未完成 v0.2.67 升級的教師執行。',sources:[['原部署升級說明','https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md#upgrade']]}
];
