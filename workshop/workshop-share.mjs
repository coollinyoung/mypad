// 只在建立簡報時讀取本專案的發行資料，投影、掃碼與翻頁皆可離線使用。
import {readFileSync} from 'node:fs';
const readJSON = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const {cloudVersion, toolVersion} = readJSON('./documentation-release.json');
const installer = JSON.parse(readJSON('../docs/updates/tool-stable.json').payload);
const repo = 'https://github.com/coollinyoung/mypad/releases';
export const toolReleaseURL = `${repo}/tag/cloud-installer-v${toolVersion}`;
export const toolName = `MyPad-Cloud-Installer-${toolVersion}-x64.exe`;
export const toolDownloadURL = installer.url;
if (installer.version !== toolVersion || toolDownloadURL !== `${repo}/download/cloud-installer-v${toolVersion}/${toolName}`) {
  throw Error('請先核對雲端工具的正式版號與下載位置');
}
export const workshopURL = 'https://coollinyoung.github.io/mypad/';
export const installURL = workshopURL + '#cloud-tool';
export const toolGuideURL = workshopURL + 'cloud-installer/';
export const releaseURL = `${repo}/tag/v${cloudVersion}`;
export const zipName = `MyPad-v${cloudVersion}.zip`;
export const zipURL = `${repo}/download/v${cloudVersion}/${zipName}`;
export const versions = `雲端工具 ${toolVersion}　·　看板 v${cloudVersion}`;
const size = `約 ${Math.round(installer.bytes / 1e6)} MB`;
const external = (url, label, cls='') => `<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
export const arrow = '<svg class="download-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';
export const download = external(toolDownloadURL, arrow + '下載 Windows 安裝程式', 'primary exe-link');
const windowsMeta = `Windows 11 x64　·　工具 ${toolVersion}　·　${size}`;
const go = (target,label) => `<button class="lesson-link" data-go="${target}">${label}<span aria-hidden="true"> →</span></button>`;

export const coverBody = `<p class="cover-copy">用自己的 Google 帳號建立共學牆，<br>帶學生分組討論、貼文和投票。</p>
<div class="start-actions">${download}<p class="download-meta">${windowsMeta}</p><button class="start-lesson" data-next>開始研習 <span aria-hidden="true">→</span></button></div>
<div class="lesson-links">${go(85,'Windows 安裝教學')}${go(5,'其他安裝方式')}</div>`;

// 掃碼只開網頁，避免手機直接下載 Windows 執行檔。
export function qrPanel(install=false) {
  const url = install ? installURL : workshopURL;
  const title = install ? '掃碼開啟程式下載頁' : '掃碼取得研習教材';
  return `<div class="workshop-join" data-qr-kind="${install?'install':'workshop'}">
    <strong>${title}</strong>
    <button type="button" class="workshop-qr-trigger" data-workshop-project aria-label="${install?'放大程式下載 QR 碼':'放大研習 QR 碼至全螢幕'}" aria-haspopup="dialog" aria-controls="workshopQrProjector"><span class="workshop-qr" data-${install?'installer':'workshop'}-qr></span></button>
    <p>${install?'請在 Windows 電腦下載並安裝。':'免登入即可看簡報、下載程式。'}</p>
    ${external(url,url.slice(8),'workshop-url')}
    <span class="qr-action-hint">點 QR 碼放大投影</span>
  </div>`;
}

export const routes = `<div class="route">
  <span class="route-label">Windows 11 x64</span><h3>用雲端工具安裝</h3>
  <p>安裝完成後，從桌面開啟「MyPad 雲端安裝與更新」，連接教師的 Google 帳號。</p>
  <small>${toolName} · ${size}</small>
  <div>${download}${go(85,'第 86 頁教學')}</div>
</div><div class="route">
  <span class="route-label">macOS 或手動部署</span><h3>用教師部署包安裝</h3>
  <p>完整解壓縮後，從 START.html 開始。<br>開啟 INSTALL.html 看說明，或用 PREVIEW.html 預覽看板。</p>
  <small>${zipName}</small>
  <div>${external(zipURL,arrow+'下載教師部署包','quiet zip-link')}${go(18,'第 19 頁教學')}</div>
</div>`;

export const downloadPanel = `<div class="download-options">
  <div class="downloads-main">
    <h3>Windows 11 x64</h3>
    <p>${versions}</p>
    ${download}
    <small>${toolName} · ${size}</small>
    <div class="download-tools"><button id="copyInstaller" type="button">複製下載連結</button>${external(toolReleaseURL,'版本與 SHA-256')}</div>
    <input id="manualInstaller" readonly hidden aria-label="安裝程式下載網址"><span id="copyStatus" role="status"></span>
    ${go(85,'查看 Windows 安裝步驟')}
    <hr>
    <h3>macOS 或手動部署</h3>
    <div class="download-tools">${external(zipURL,'下載教師部署包（ZIP）')}${go(18,'手動安裝教學')}</div>
  </div>
  ${qrPanel(true)}
</div>`;
