// Windows 雲端工具的教學附錄；沿用兩版簡報樣式，與手動安裝路線分開。
import {toolDownloadURL,toolReleaseURL,toolGuideURL,toolName,download,qrPanel,versions} from './workshop-share.mjs';
export {toolReleaseURL,toolDownloadURL,toolGuideURL};
const validation = 'https://github.com/coollinyoung/mypad/blob/main/cloud-installer/VALIDATION.md';
const steps = items => items.map(([title, text], i) => `<div class="instruction"><span class="step-no">${i + 1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
const panel = (title, text, link, label) => `<div><h3>${title}</h3><p class="body-large">${text}</p>${link ? `<a class="text-button" href="${link}" target="_blank" rel="noopener noreferrer">${label}</a>` : ''}</div>`;
const slide = (number, title, lead, items, aside, notes) => ({
  chapter: 4, type: 'split cloud-tool-lesson', kicker: `WINDOWS 雲端工具 / ${number} OF 8`, title, lead,
  body: `<div>${steps(items)}</div>${aside}`, notes,
  sources: [['工具安裝說明', toolGuideURL], ['實測範圍與結果', validation]]
});
export const cloudInstallerSlides = [
  {
    chapter:4, type:'split cloud-tool-lesson windows-start', kicker:'Windows 雲端工具 / 01 OF 8',
    title:'安裝 MyPad 雲端工具', lead:`Windows 11 x64　·　${versions}`,
    body:`<div>${download}<small>${toolName}</small>${steps([
      ['開啟下載的安裝檔', '在「下載」資料夾找到上方的檔案，確認檔名與版本後執行。'],
      ['從桌面開啟工具', '安裝完成後，開啟「MyPad 雲端安裝與更新」。'],
      ['準備教師的 Google 帳號', '依下一頁的步驟啟用 API。部署完成後，學生用瀏覽器開啟看板即可。']
    ])}<div class="lesson-links"><a href="${toolGuideURL}" target="_blank" rel="noopener noreferrer">首次設定說明</a><a href="${toolReleaseURL}" target="_blank" rel="noopener noreferrer">版本與 SHA-256</a></div></div>${qrPanel(true)}`,
    notes:'請從本專案 Release 下載並核對 SHA-256。安裝檔未簽署 Windows 程式碼簽章。請先用獨立測試專案熟悉流程。採用雲端工具可跳過第 19 至 46 頁的手動部署，仍需完成 Google 設定。部署後可關閉教師電腦，學生仍能從 Apps Script 網址進入。',
    sources:[['工具安裝說明',toolGuideURL],['實測範圍與結果',validation]]
  },
  slide('02', '先開通兩個 API 與個人存取。', '第一次連接工具時完成；不同 Google Cloud 專案須各自設定。', [
    ['Apps Script 個人設定', '開啟 Google Apps Script API 存取；這是帳號層級的開關。'],
    ['Google Cloud 啟用 API', '在自己可管理的專案啟用 Apps Script API 與 Google Drive API。'],
    ['確認使用同一位教師帳號', '接下來建立用戶端、工具登入及安裝都核對完整 Email。']
  ], panel('不要只開其中一個開關', '個人 API 存取與 Cloud 專案 API 是兩處設定。學校若禁止相關服務，需由管理員處理。', 'https://script.google.com/home/usersettings', '開啟 Apps Script 個人設定'),
  '本次實測曾因新 Cloud 專案沒有啟用 Apps Script API 收到 403。啟用後接續原工作成功，不必重建課程。Google 操作參考第 28–31、37 頁的實際畫面；本頁為步驟說明，不是假造的 Google 截圖。'),
  slide('03', '建立電腦版用戶端，供工具登入。', 'Google Auth Platform → 品牌／目標對象／資料存取權 → 用戶端。', [
    ['設定品牌與測試使用者', '測試模式先加入老師自己的完整 Email，按 Enter 後儲存，確認名單出現帳號。'],
    ['加入工具需要的五項範圍', 'openid、userinfo.email、script.projects、script.deployments、drive.metadata.readonly。'],
    ['類型選「電腦版應用程式」', '建立後下載 JSON；不必填「網頁重新導向 URI」。']
  ], panel('兩種 JSON，用途不同', '電腦版 JSON 讓工具管理雲端程式。之後新看板的 Google 登入，才使用「網頁應用程式」JSON。', toolGuideURL, '開啟可複製的完整範圍清單'),
  '測試中的專案即使擁有者本人也須加入測試使用者。第 35 頁保留實際 Google 測試名單操作圖。五項完整範圍在工具首次設定頁與 HTML 安裝說明，不要只把簡報的縮寫貼到 Google。Google 可能要求驗證或管理員核准。'),
  slide('04', '連接 Google 教師帳號', '首次連接時，從左側「Google 設定」匯入檔案', [
    ['匯入電腦版 OAuth JSON', '選取剛才下載的檔案，請妥善保管，勿公開分享。'],
    ['按「連接 Google 帳號」', '用原擁有者帳號確認 Drive 權限。若取消，請回到工具重新連接。'],
    ['回到工具核對 Email', '確認右上角顯示原本管理看板的教師帳號。']
  ], panel('選錯帳號或登入沒反應？', '回到工具按「取消等待」或 Esc，再按「重新連接／切換帳號」。等待登入時也能直接關閉工具。超過 2 分鐘，工具會自動停止等待，保留原帳號和看板設定。', toolGuideURL, '查看登入排錯'),
  '若出現 403 access_denied，請核對登入帳號與專案的測試使用者名單。工具使用系統瀏覽器與臨時 127.0.0.1 callback，含 PKCE 與一次性 state。Windows 以 DPAPI 加密登入及工作記錄；搬到另一台電腦須重新授權。不要公開 JSON 或私人安裝連結。'),
  slide('05', '新老師：建立自己的私人安裝專案。', '已有課程的老師直接跳到第 92 頁「更新原看板」。', [
    ['選「建立新的 MyPad」', '輸入名稱、開始安裝。工具自動建專案、上傳程式並取得私人部署網址。'],
    ['複製工具顯示的重新導向 URI', '在 Google 建立「網頁應用程式」用戶端，貼到「已授權的重新導向 URI」。'],
    ['下載 Web JSON 並匯入', '保留網址原樣；不要填到 JavaScript 來源，也不要自行替換其他專案網址。']
  ], panel('只設定這個看板的登入', '基本登入範圍為 openid、userinfo.email、userinfo.profile。測試模式也需加入實測帳號。', toolGuideURL, '閱讀新看板設定步驟'),
  '工具先建立只有老師可開啟的安裝部署，不會在初始化完成前直接公開。第 32–35 頁保留網頁 OAuth 欄位與測試名單的實際畫面。新安裝預設關閉 Picker 與 Classroom，一般附件上傳仍可用；之後可選配。'),
  slide('06', '授權私人安裝頁，工具接手完成。', '設定保存成功後，以同一部署網址開啟正式看板。', [
    ['開啟工具提供的私人安裝頁', '使用同一教師帳號，親自完成 Apps Script 要求的授權。'],
    ['等待「Google 設定已完成」', '程式建立私人 Drive 保存空間與安裝回條；工具核對成功後移除暫存入口。'],
    ['登入正式 MyPad，選擇課程', '用自己的 /exec 分享連結與 QR；不需要另架 GitHub Pages 或伺服器。']
  ], panel('卡住時接續原工作', 'Google 部署有時稍後才讀到新版本。工具會有限次重讀；未完成時從「工作與版本復原」接續，避免重複建立。', toolGuideURL, '查看安裝與接續說明'),
  'Google 藍色來源提示列仍由 Google 控制。每個 Chrome 設定檔只登入一個 Google 帳號；不同學生可用各自電腦登入。新安裝不變更原有其他課程。'),
  slide('07', '更新工具並開啟原看板', '工具 0.1.73 內附看板 v0.2.141，沿用原網址。OpenAI 和 Gemini 支援生成預覽，失敗保留輸入。', [
    ['檢查更新', '授課教師在「我的看板」按「軟體更新」→「開啟工具並檢查更新」。'],
    ['下載更新', '等工具顯示「下載並驗證完成」，再進行下一步。'],
    ['結束授課並更新', '先讀「版本更新說明」。確認後自動關閉專用看板視窗並備份。'],
    ['開啟看板', '首頁會省略已核對的工作碼。請核對原網址，再從「我的看板」選課。']
  ], panel('無法開啟工具？', '回 Windows 啟動程式，選「軟體更新」並檢查更新。請核對原 Google 帳號及看板。', toolDownloadURL, '下載 Windows 工具'),
  '示範在「工作與版本復原」辨認已封存的舊工作。0.1.4 或更早版本請以原 Windows 帳號覆蓋安裝。工具重新開啟只自動檢查，雲端套用仍由教師確認。Windows 工具版本與雲端看板版本分開顯示。首次安裝或更換看板從獨立功能表操作；原專案授權撤銷或到期仍須本人重登。'),
  slide('08', '升級、復原，課程都留在原地。', '2026-12-09 · 獨立 Google 專案 · 兩個真實帳號分任師生角色', [
    ['學生加入與投稿通過', '以班級碼加入課程，學生投稿、教師審核，重新整理後身分與作品保留。'],
    ['跨版本升級與復原通過', '0.2.70 → 0.2.71 → 0.2.70；原 /exec 不變，復原後連升級後才新增的貼文也保留。'],
    ['檔案完整性比對一致', '課程 JSON 與 84 bytes 文字附件 SHA-256 一致；29 項工具自動測試通過。']
  ], panel('歷史工具 0.1.0 真人驗收', '0.1.4 的斷線、延遲與開啟失敗測試見最新報告。復原只切回程式，不回溯學生作品；本機程式備份仍不等於完整課程備份。', validation, '閱讀完整實測紀錄'),
  '學生角色使用成人教師帳號，非真實在學學生。驗證既有有效登入跨更新及重整保留，沒有每一版本都登出重授權。附件為一個文字檔；其他版本資料遷移與所有檔案類型不在此次範圍。250 人負載與五秒同步沒有重驗或新承諾。')
];
