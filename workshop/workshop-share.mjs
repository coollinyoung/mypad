// 研習 QR 固定使用公開首頁，線上與離線簡報都能分享同一個免登入入口。
// 此網址與教師部署包下載頁、老師自己的班級看板入口各有不同用途。
export const workshopURL = 'https://coollinyoung.github.io/mypad/';
export const workshopShare = `<div class="workshop-join"><button type="button" class="workshop-qr-trigger" data-workshop-project aria-label="放大研習 QR 碼至全螢幕" aria-haspopup="dialog" aria-controls="workshopQrProjector"><span class="workshop-qr" data-workshop-qr></span></button><span class="workshop-join-copy"><small>公開研習教材</small><strong>掃碼開啟研習網站</strong><span>觀看簡報與下載離線包<br>免登入即可使用</span><small class="qr-action-hint">點 QR 碼放大投影</small><a class="workshop-url" href="${workshopURL}" target="_blank" rel="noopener noreferrer">coollinyoung.github.io/mypad/</a></span></div>`;
