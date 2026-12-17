/* 兩版簡報與研習首頁共用。QR 取自原頁，離線 HTML 不會要求網路產圖。 */
(() => {
  const triggers = [...document.querySelectorAll('[data-workshop-project]')];
  if (!triggers.length) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'workshopQrProjector';
  dialog.setAttribute('aria-labelledby', 'workshopQrProjectorTitle');
  dialog.setAttribute('aria-describedby', 'workshopQrProjectorHelp');
  dialog.innerHTML = '<div class="qr-projector-head"><h2 id="workshopQrProjectorTitle">研習公開網址</h2><button type="button" class="qr-projector-close" aria-label="關閉 QR 碼投影並返回原頁" autofocus><span aria-hidden="true">×</span>關閉 <small>Esc</small></button></div><div class="qr-projector-body"><div class="qr-projector-code"></div></div><div class="qr-projector-footer"><div class="qr-projector-info"><p id="workshopQrProjectorHelp">掃碼觀看簡報與下載離線包，免登入</p><a class="qr-projector-link" target="_blank" rel="noopener noreferrer"></a></div><div class="qr-projector-actions"><button type="button" class="qr-projector-action" data-qr-download><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>下載 QR 碼圖片</button><button type="button" class="qr-projector-action" data-qr-copy><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></svg>複製研習網址</button></div><p class="qr-projector-status" role="status" aria-live="polite" aria-atomic="true"></p><input class="qr-projector-manual-copy" type="text" readonly hidden aria-label="研習網址，可手動複製"></div>';
  document.body.append(dialog);
  const closeButton = dialog.querySelector('button');
  const code = dialog.querySelector('.qr-projector-code');
  const link = dialog.querySelector('.qr-projector-link');
  const downloadButton = dialog.querySelector('[data-qr-download]');
  const copyButton = dialog.querySelector('[data-qr-copy]');
  const status = dialog.querySelector('.qr-projector-status');
  const manualCopy = dialog.querySelector('.qr-projector-manual-copy');
  let opener = null;
  let scrollPosition = {left: 0, top: 0};
  let ownsFullscreen = false;
  let hadFullscreen = false;
  let openingId = 0;
  let installLink = false;

  function closeProjection(exitFullscreen = true) {
    if (!dialog.open) return;
    ++openingId;
    dialog.close();
    document.documentElement.classList.remove('qr-projection-open');
    // 只退出本次 QR 開啟的全螢幕，保留老師原本已開啟的簡報全螢幕。
    if (exitFullscreen && ownsFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    ownsFullscreen = false;
    opener?.focus({preventScroll: true});
    window.scrollTo({...scrollPosition, behavior: 'instant'});
  }

  function openProjection(trigger) {
    if (dialog.open) return;
    const source = trigger.querySelector('svg,img');
    const publicLink = trigger.closest('.workshop-join')?.querySelector('a.workshop-url');
    if (!source || !publicLink) return;
    opener = trigger;
    installLink = trigger.closest('.workshop-join').dataset.qrKind === 'install';
    dialog.querySelector('#workshopQrProjectorTitle').textContent = installLink ? 'MyPad 雲端版程式下載' : '研習公開網址';
    dialog.querySelector('#workshopQrProjectorHelp').textContent = installLink ? '掃碼開啟下載頁，請在 Windows 電腦安裝' : '掃碼觀看簡報與下載離線包，免登入';
    copyButton.lastChild.textContent = installLink ? '複製下載頁網址' : '複製研習網址';
    manualCopy.setAttribute('aria-label', installLink ? '下載頁網址，可手動複製' : '研習網址，可手動複製');
    scrollPosition = {left: scrollX, top: scrollY};
    hadFullscreen = !!document.fullscreenElement;
    ownsFullscreen = false;
    const id = ++openingId;
    code.replaceChildren(source.cloneNode(true));
    link.href = publicLink.href;
    link.textContent = publicLink.textContent;
    status.textContent = '';
    manualCopy.hidden = true;
    manualCopy.value = publicLink.href;
    downloadButton.disabled = copyButton.disabled = false;
    dialog.showModal();
    document.documentElement.classList.add('qr-projection-open');
    closeButton.focus({preventScroll: true});
    // 支援時隱藏瀏覽器列；不支援／拒絕時，dialog 仍占滿可用視窗。
    if (!hadFullscreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().then(() => {
        if (id !== openingId || !dialog.open) {
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
          return;
        }
        ownsFullscreen = document.fullscreenElement === document.documentElement;
        hadFullscreen = true;
        // 若使用者在進入動畫完成前就按 Esc，仍立即返回原頁。
        if (!document.fullscreenElement) closeProjection(false);
      }).catch(() => {});
    }
  }

  // 直接把目前的 QR 轉成高解析 PNG，不使用外部產圖網站，也不讀取帳號資料。
  async function createQrPng() {
    const source = code.querySelector('svg,img');
    if (!source) throw new Error('QR 尚未載入');
    // 依 SVG 實際格數整數倍放大，讓兩種網址的 QR 都能清楚列印。
    const size = (source.viewBox?.baseVal.width || 37) * 40;
    let image = source, svgURL = null;
    try {
      if (source.tagName.toLowerCase() === 'svg') {
        const svg = source.cloneNode(true);
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svgURL = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml;charset=utf-8'}));
        image = new Image();
        image.src = svgURL;
      }
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('無法產生圖片');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('無法產生 PNG')), 'image/png'));
    } finally {
      if (svgURL) URL.revokeObjectURL(svgURL);
    }
  }

  downloadButton.addEventListener('click', async () => {
    const id = openingId;
    downloadButton.disabled = true;
    status.textContent = '正在產生 PNG 圖片…';
    try {
      const blob = await createQrPng();
      if (id !== openingId || !dialog.open) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = installLink ? 'MyPad-雲端程式下載-QR.png' : 'MyPad-研習公開網址-QR.png';
      anchor.hidden = true;
      dialog.append(anchor);
      anchor.click();
      anchor.remove();
      // 讓瀏覽器有時間接手下載後再釋放暫存圖片。
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.textContent = '已開始下載 QR 碼圖片（PNG）。';
    } catch (_) {
      if (id === openingId && dialog.open) status.textContent = '圖片下載未成功，請再按一次重試。';
    } finally {
      if (id === openingId) downloadButton.disabled = false;
    }
  });

  function copyWithSelection() {
    // 離線檔案或 Clipboard API 受限時，改用使用者點擊觸發的選取複製。
    // 欄位必須在 modal 內，否則瀏覽器會將它視為不可操作的背景內容。
    manualCopy.hidden = false;
    manualCopy.focus({preventScroll: true});
    manualCopy.select();
    manualCopy.setSelectionRange(0, manualCopy.value.length);
    try { return document.execCommand('copy'); } catch (_) { return false; }
  }

  copyButton.addEventListener('click', async () => {
    const id = openingId;
    copyButton.disabled = true;
    manualCopy.hidden = true;
    status.textContent = '';
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link.href);
        copied = true;
      }
    } catch (_) { /* 改用選取複製，兩者都不可用時提供可手動複製的網址。 */ }
    if (id !== openingId || !dialog.open) return;
    if (!copied) copied = copyWithSelection();
    copyButton.disabled = false;
    if (copied) {
      manualCopy.hidden = true;
      status.textContent = installLink ? '已複製下載頁網址。' : '已複製研習網址。';
      copyButton.focus({preventScroll: true});
    } else {
      status.textContent = '請選取下方網址，手動複製。';
    }
  });

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => openProjection(trigger));
    // 保留按鈕的原生 Enter／Space 操作，避免簡報將 Enter 當成翻頁。
    trigger.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
    });
  });
  document.querySelectorAll('.workshop-url').forEach(anchor => anchor.addEventListener('keydown', event => {
    if (event.key === 'Enter') event.stopPropagation();
  }));
  closeButton.addEventListener('click', () => closeProjection());
  // 將鍵盤焦點留在投影視窗，避免 Tab 跑到被遮住的原頁或瀏覽器列。
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not([hidden])')].filter(element => element.getClientRects().length);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  });
  dialog.addEventListener('cancel', event => {event.preventDefault(); closeProjection();});
  document.addEventListener('keydown', event => {
    if (dialog.open && event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeProjection();
    }
  }, true);
  // 瀏覽器可能先攔截 Esc 退出原生全螢幕，因此也監聽 fullscreenchange。
  document.addEventListener('fullscreenchange', () => {
    if (!dialog.open) return;
    if (document.fullscreenElement) {
      hadFullscreen = true;
      // WebKit 有時把全螢幕文件蓋到對話框上。只在遮住投影時重新置頂。
      if (!dialog.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) {
        dialog.close();
        dialog.showModal();
        closeButton.focus({preventScroll: true});
      }
    }
    else if (hadFullscreen) closeProjection(false);
  });
})();
