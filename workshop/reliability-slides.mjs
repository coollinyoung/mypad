// 文字雲教材沿用原簡報配色。數據來自 2026-12-07 的正式 Drive 線上測試。
const source='https://github.com/coollinyoung/mypad/blob/main/docs/WORD-CLOUD-RELIABILITY.md';
const steps=items=>items.map(([title,text],i)=>`<div class="instruction"><span class="step-no">${i+1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
const callout=(title,text)=>`<div class="callout"><strong>${title}</strong><p>${text}</p></div>`;
export const reliabilitySlides=[
 {chapter:3,type:'split',kicker:'文字雲 / 保存狀態',title:'等到「已存入 Drive」，才算完成',lead:'v0.2.67 加入排隊保存、自動重試與背景補送，維持 Apps Script／Drive。',body:`<div>${steps([
 ['送出後保留頁面','系統保留草稿與同一筆操作編號。連線忙碌時會自動重試。'],
 ['等待存入 Drive','已收件仍可能排隊，請等候畫面顯示保存成功。'],
 ['看到確認，再結束活動','「答案已存入 Drive」代表已確認保存。重送不增加第二份答案。']
 ])}</div><div>${callout('重新整理，可以接續','未完成的送出會在同一分頁接續。登入過期時，先完成登入。')}${callout('尚未收件時，請勿關閉分頁','草稿可能仍只在原分頁。關閉分頁、清除網站資料或換裝置可能失去草稿。')}<p class="fine">老師改題保留答案。清空後，舊頁面的重試不會把已清空答案填回。</p></div>`,notes:'不要將「排隊中」解釋成已存入 Drive。伺服器持久收件後可由每分鐘背景工作補送，排程仍受 Google 配額影響。這頁的保存狀態為操作說明，非即時服務畫面。',sources:[['保存狀態與測試報告',source]]},
 {chapter:3,type:'roles reliability-results',kicker:'文字雲 / 250 人線上實測',title:'答案完整保存，同時提交仍需等待',lead:'2026-12-07：250 個虛擬學生連線，實際寫入教師的 Drive。',body:`<div class="role-table"><div class="role-head"><span>測量項目</span><b>中位數</b><b>最慢</b></div><div class="role-row"><span>收到保存確認</span><b>3 分 35 秒</b><b>9 分 48 秒</b></div><div class="role-row"><span>老師改題後，全班讀到更新</span><b>9.1 秒</b><b>25.4 秒</b></div><div class="role-row"><span>老師清空後，全班讀到更新</span><b>8.9 秒</b><b>21.2 秒</b></div></div>${callout('250／250 份答案相符，無缺漏或重複','改題保留全部答案，清空後全班讀到空白結果。5 秒同步未達標。')}<p class="fine">保存確認從測試開始起算；同步從教師操作起算。未含 250 個真實 Google 登入及完整瀏覽器繪圖延遲。</p>`,notes:'保存確認 P95 474.8 秒；改題同步 P95 18.1 秒；清空同步 P95 17.0 秒。這是單次線上虛擬連線結果，不保證其他帳號、配額或網路會有相同時間。正式課堂先按實際班級規模試用，預留等待時間。測試入口及 250 個虛擬身分已移除。',sources:[['去識別化實測紀錄',source]]},
 {chapter:3,type:'split',kicker:'既有老師 / 升級 v0.2.67',title:'更新原部署，啟用背景補送',lead:'保留原網址、登入設定與 Drive 資料，不需重建課程。',body:`<div>${steps([
 ['替換三個正式檔案','將 Code.gs、Index.html、appsscript.json 更新至原專案並儲存。'],
 ['執行 initializeMyPad 一次','老師審閱新增排程授權。成功後會建立每分鐘的背景補送工作。'],
 ['原部署選「新版本」','部署 → 管理部署作業 → 編輯 → 新版本。更新後重新整理看板。']
 ])}</div><div>${callout('新安裝：精靈自動建立','最後的 runMyPadSetup 已包含初始化，完成 Google 必要授權即可。')}${callout('既有資料會保留','不重跑含舊密鑰的 Setup.gs，不刪除 Script Properties 或 board.json。')}<p class="fine">排程權限屬於老師的 Apps Script。學生不必新增授權，不需 Firestore 或信用卡。</p></div>`,notes:'老師可在 Apps Script 的觸發條件頁確認 flushWordCloudQueue_ 每分鐘執行。尚未成功安裝背景工作時保留同步保存，不能把排隊功能視為已啟用。每分鐘是排程頻率，不保證一分鐘內保存。',sources:[['升級步驟', 'https://github.com/coollinyoung/mypad/blob/main/docs/DEPLOYMENT.md#upgrade']]}
];
