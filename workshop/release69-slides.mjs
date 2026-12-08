// Google 直接入口：與既有雙配色主題共用版面，不將模擬測試寫成線上驗收。
const source='https://github.com/coollinyoung/mypad/blob/main/docs/GOOGLE-ONLY-ENTRY.md';
const steps=items=>items.map(([title,text],i)=>`<div class="instruction"><span class="step-no">${i+1}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join('');
const note=(title,text)=>`<div class="callout"><strong>${title}</strong><p>${text}</p></div>`;
export const release69Slides=[
 {chapter:3,type:'split',kicker:'v0.2.69 / Google 直接入口',title:'自己的 Google，就是看板入口',lead:'網頁與程式在 Apps Script，課程與附件在私人 Drive。',body:`<div>${steps([
 ['不需要另外架網站','不需 GitHub Pages、Cloudflare 或學校伺服器。'],
 ['分享與 QR 自動使用 /exec','每位教師使用自己的部署，不借用講師入口。'],
 ['一個瀏覽器設定檔，一個 Google 帳號','不同學生在不同電腦使用；共用電腦請分開設定檔。']
 ])}</div><div>${note('Google 設定仍須完成','OAuth、學校政策與正式發布要求都保留。')}${note('GitHub 只負責分送','下載程式與教材後，看板運作不依賴研習網站。')}<p class="fine">本版完成本機模擬回歸；真實 Google 帳號轉換後仍須實測。</p></div>`,notes:'Apps Script 官方不支援同一瀏覽器多 Google 帳號。使用不同電腦不等於多帳號衝突；不能承諾任何學校政策下都能登入。250 人負載本版略過，5 秒同步未達標。',sources:[['直接入口與限制',source],['Google 多帳號限制','https://developers.google.com/apps-script/guides/support/troubleshooting#issues_with_multiple_google_accounts']]},
 {chapter:3,type:'split',kicker:'既有教師 / 保留原課程',title:'換入口，不重建課程',lead:'先保存備份，再依序切換；原資料與部署 ID 保留。',body:`<div>${steps([
 ['更新原程式與原部署','貼入三個正式檔案，版本選「新版本」。'],
 ['Google 加入原 /exec 回跳','保留舊 URI；精靈第一步複製入口轉換程式。'],
 ['執行轉換、更新、重新分享','擁有者執行後刪除暫存檔，再更新原部署。']
 ])}</div><div>${note('不重跑新安裝','只改入口模式，附件、背景、班級碼與權限保留。')}${note('舊 QR 不會自動改變','從 /exec 登入核對課程後，重新下載 QR 與分享連結。')}<p class="fine">更早版本的背景補送初始化，仍依完整升級指引操作。</p></div>`,notes:'轉換函式會核對部署網址與擁有者，不更換 OAuth 密鑰或 Drive ID。舊外部屬性保留供復原但不再使用。尚未替既有 PCPS 專案執行轉換；不要把教材步驟當成線上已完成。',sources:[['完整升級與復原步驟',source]]}
];
