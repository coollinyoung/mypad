/**
 * 公開網址與私人附件的縮圖服務。每次先驗證登入、看板資格及貼文可見性，
 * 再查快取；不把私人 Drive 改為公開，也不把教師 token 傳給外部網站。
 */
function getLinkPreview(token, postId, url, commentId) {
  // 預覽只處理已獲准閱讀的貼文或留言所含網址。新增網址來源時也要沿用可見性檢查。
  return rpc_(() => {
    const identity = session_(token), b = readBoard_(), post = b.posts.find(p => p.id === postId);
    if (!post || !MyPadCore.canReadPost(b, identity, post) || !MyPadCore.hasPreviewLink(post, url, commentId))
      MyPadCore.fail('FORBIDDEN', '目前無法預覽這個貼文連結。');
    const key = 'link-preview-v2:' + hash_(url), cached = cache_().get(key);
    if (cached) return JSON.parse(cached);
    let result = {};
    try {
      let current = MyPadCore.previewURL(url);
      // 每次重新導向都重新驗證；不跟隨轉往 IP、內網或非 HTTP(S) 的網址。
      for (let hop = 0; current && hop < 4; hop++) {
        const r = UrlFetchApp.fetch(current, { followRedirects: false, muteHttpExceptions: true,
          headers: { Range: 'bytes=0-511999', Accept: 'text/html,application/xhtml+xml,image/png,image/jpeg,image/webp,image/gif' } });
        const status = r.getResponseCode(), headers = r.getAllHeaders();
        const header = name => String(headers[Object.keys(headers).find(k => k.toLowerCase() === name)] || '');
        if ([301, 302, 303, 307, 308].includes(status)) {
          current = MyPadCore.previewURL(header('location'), current);
          continue;
        }
        if ([200, 206].includes(status) && /^image\/(?:png|jpeg|webp|gif)(?:;|$)/i.test(header('content-type')))
          result = { image: current };
        else if ([200, 206].includes(status) && /(?:text\/html|application\/xhtml\+xml)/i.test(header('content-type')))
          result = MyPadCore.parseLinkMetadata(r.getContentText().slice(0, 512000), current);
        break;
      }
    } catch (_) { /* 預覽失敗不影響貼文或投稿；保留原始連結卡。 */ }
    cache_().put(key, JSON.stringify(result), result.title || result.image ? 21600 : 300);
    return result;
  });
}

/** Drive 縮圖只回傳小型 PNG/JPEG 資料，不回傳有存取權的暫時網址。 */
function getAttachmentThumbnail(token, postId, assetId) {
  return rpc_(() => {
    const asset = readableAttachment_(session_(token), postId, assetId), key = 'file-thumb-v1:' + hash_(asset.fileId);
    const cached = cache_().get(key);
    if (cached) return JSON.parse(cached);
    let result = {};
    try {
      const meta = JSON.parse(drive_('drive/v3/files/' + encodeURIComponent(asset.fileId) + '?fields=thumbnailLink').getContentText());
      // thumbnailLink 由 Google Drive API 提供；只允許 Google 圖片主機，不跟隨任意轉址。
      if (/^https:\/\/[a-z0-9.-]+\.googleusercontent\.com\//i.test(meta.thumbnailLink || '')) {
        const r = UrlFetchApp.fetch(meta.thumbnailLink, { followRedirects: false, muteHttpExceptions: true,
          headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } });
        const bytes = r.getBlob().getBytes();
        const unsigned = i => (bytes[i] + 256) % 256;
        const mime = unsigned(0) === 255 && unsigned(1) === 216 ? 'image/jpeg' :
          unsigned(0) === 137 && unsigned(1) === 80 && unsigned(2) === 78 && unsigned(3) === 71 ? 'image/png' : null;
        if (r.getResponseCode() === 200 && mime && bytes.length <= 60000)
          result = { image: 'data:' + mime + ';base64,' + Utilities.base64Encode(bytes) };
      }
    } catch (_) { /* Drive 尚未產生縮圖時，前端仍顯示檔案類型卡。 */ }
    cache_().put(key, JSON.stringify(result), result.image ? 21600 : 60);
    return result;
  });
}
