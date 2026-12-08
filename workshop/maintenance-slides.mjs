// 維護教材：協同教師使用本機實際畫面；自動安裝明確標示為研究方案。
const source = 'https://github.com/coollinyoung/mypad/blob/main/docs/';
const steps = items => items.map(([title, text], i) => `<div class="instruction"><span class="step-no">${i + 1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
export const coTeacherSlides = [{
  chapter: 3, type: 'split teacher-home-lesson co-teacher-lesson',
  kicker: '協同備課 / 帳號辨識', title: '同名的老師，也能清楚辨識',
  lead: '齒輪 → 班級與資料 → 協同教師，查看這個課程的管理名單。',
  body: `<div>${steps([
    ['看姓名，再核對 Email', '名單同時列出姓名與完整帳號，方便分辨 Gmail 與學校身分。'],
    ['確認角色與「您」', '辨識原授課教師、協同教師，以及目前登入的是哪個帳號。'],
    ['尚未取得姓名時', '請該教師用指定帳號開啟看板，之後會自動取得 Google 姓名。']
  ])}<p class="fine">本機 MyPad 實際畫面，使用虛構教師與帳號。</p></div><figure class="teacher-home-capture"><svg viewBox="410 75 620 600" role="img" aria-label="協同教師名單顯示姓名、Email、角色與尚未取得姓名的提示"><image width="1440" height="1000" data-tutorial-svg-asset="co-teachers-demo.png"/></svg><figcaption>名單只限此看板教師查看，學生無法操作。</figcaption></figure>`,
  notes: '兩個真實教師帳號已完成線上名單與重新整理驗證。公開截圖使用本機示範，沒有真實教師或學生帳號。姓名只用於顯示；Email 與已驗證身分才參與權限比對。新增教師仍要確認授予的是完整的指定看板管理權。',
  sources: [['協同教師操作與實測', source + 'CO-TEACHER-DIRECTORY.md']]
}];
export const installationRoadmapSlides = [{
  chapter: 3, type: 'split installation-roadmap', kicker: '安裝簡化 / 後續規劃',
  title: '授權後自動部署，還需要哪些準備？',
  lead: '本版仍使用四步快速精靈。以下是官方 API 可支援的下一階段方案。',
  body: `<div><h3>目前就能使用</h3>${steps([
    ['匯入 JSON，自動帶入設定', '精靈讀取登入用戶端及專案資訊，不必逐欄重填。'],
    ['自動產生入口與 QR 設定', '直接使用老師自己的 /exec；同一瀏覽器設定檔只登入一個 Google 帳號。'],
    ['保存進度，接續安裝', '非密鑰進度自動保存。Google 授權由老師完成。']
  ])}</div><div><h3>規劃中的 API 安裝器</h3>${steps([
    ['老師授權管理自己的程式', '安裝器另需 Apps Script 管理權限，基本登入不足以部署。'],
    ['程式自動上傳、建版與部署', '減少貼碼與複製長網址。中斷後應能接續同一工作。'],
    ['Google 必要設定仍由本人完成', '本人驗證、適用的 OAuth 設定與學校政策不能跳過。']
  ])}<a class="text-button" href="${source}INSTALLATION-AUTOMATION.md" target="_blank" rel="noopener noreferrer">閱讀安裝自動化研究</a></div>`,
  notes: '這頁是講師選用附錄，不增加兩小時帶做的必要步驟。不要把可行性研究說成已交付功能。Apps Script API 可建立專案、上傳內容與部署，但 scripts.run 需共用標準 Cloud 專案。公開安裝器的 OAuth 驗證、帳號隔離與中斷重試仍要另行實作與驗收。',
  sources: [['安裝自動化研究', source + 'INSTALLATION-AUTOMATION.md'], ['Apps Script API', 'https://developers.google.com/apps-script/api/concepts'], ['API 授權前提', 'https://developers.google.com/apps-script/api/how-tos/enable']]
}];
