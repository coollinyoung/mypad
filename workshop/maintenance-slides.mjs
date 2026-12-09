// 維護教材：協同教師使用本機實際畫面；自動安裝明確標示版本與驗收範圍。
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
  chapter: 3, type: 'split installation-roadmap', kicker: '安裝簡化 / Windows 工具已提供',
  title: '首次設定一次，日後一鍵更新。',
  lead: '0.1.0 正式版已提供下載；內附 MyPad 雲端 0.2.71。',
  body: `<div><h3>教師親自完成</h3>${steps([
    ['首次 Google 必要設定', '啟用 API，建立電腦版用戶端，匯入 JSON 並授權。'],
    ['新看板登入設定', '依工具給的 URI 建立網頁用戶端，完成私人安裝頁授權。'],
    ['確認帳號與原部署', '選自己的專案；更新既有看板不重跑初始化。']
  ])}</div><div><h3>其餘由工具接手</h3>${steps([
    ['首次建立與發布', '上傳程式、核對 Drive 回條、移除暫存入口，同網址發布。'],
    ['日後一鍵更新', '先加密備份，再核對來源、建立版本與更新原部署。'],
    ['原資料與設定沿用', '保留網址、登入設定與課程；程式備份不是課程備份。']
  ])}<button class="text-button" data-go="85">前往第 86 頁：工具安裝帶做 →</button></div>`,
  notes: '原手動安裝圖解19–46頁保留。Windows工具逐步教學在86–93頁，兩條安裝路線擇一。獨立專案已驗證0.2.70↔0.2.71更新、復原及兩個成人帳號分任師生角色的投稿與刷新。實測限該版本組合與一個文字附件，不宣稱免除Google必要設定。',
  sources: [['Windows 工具下載', 'https://github.com/coollinyoung/mypad/releases/tag/cloud-installer-v0.1.0'], ['實測紀錄', 'https://github.com/coollinyoung/mypad/blob/main/cloud-installer/VALIDATION.md']]
}];
