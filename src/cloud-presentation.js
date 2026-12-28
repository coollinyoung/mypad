import { fail, isTeacher, postVisibleAt, isOwner } from './core.js';
import { postPreviewLinks } from './link-preview.js';

// 資料投影使用白名單。QR 教材不使用教師課程 ZIP，也不傳名冊或 Drive 檔案識別碼。
export function cloudPresentation(board, identity, options, now = Date.now()) {
  if (!isOwner(board, identity)) fail('FORBIDDEN', '僅限看板擁有者匯出。');
  const selected = options?.sections;
  if (!Array.isArray(selected) || !selected.length || selected.length > 50 ||
      selected.some(id => !board.sections.some(s => s.id === id && !s.hidden)))
    fail('PRESENTATION', '請選擇至少一個可見的欄位。');
  const sections = board.sections.filter(s => selected.includes(s.id)).map(({id,name}) => ({id,name}));
  const rows = sections.flatMap(s => board.posts.filter(p =>
    p.sectionId === s.id && p.status === 'published' && !p.deletedAt && !p.hiddenByTeacher &&
    postVisibleAt(p, now) && (options.participants === true || isTeacher(board, {sub:p.authorSub})))
    .sort((a,b) => Number(!!b.pinned) - Number(!!a.pinned)));
  if (!rows.length) fail('PRESENTATION_EMPTY', '目前沒有可匯出的教師教材，請調整欄位或納入學生作品。');
  if (rows.length > 100) fail('PRESENTATION_LIMIT', '請分批選取，每次最多 100 篇。');
  const name = p => options.names === true ? p.authorName || '' : '';
  let count = 0, bytes = 0;
  const posts = rows.map(p => ({
    sectionId:p.sectionId, title:p.title, body:p.body, authorName:name(p),
    links:[...new Set([...(p.links || []), ...((p.body || '').match(/https?:\/\/[^\s<>]+/g) || [])]
      .filter(u => typeof u === 'string' && /^https?:\/\/[^/?#@\s\\]+(?:[/?#]|$)/i.test(u) && !/[\s<>"\\]/.test(u)))],
    attachments:(p.attachments || []).map(ref => {
      const a = board.assets.find(x => x.id === ref.id && x.postId === p.id && x.status === 'ready');
      if (!a) fail('PRESENTATION_FILE', '附件尚未完成儲存，請稍後再試。');
      bytes += a.size;
      return {key:'a'+count++,assetId:a.id,name:a.name,size:a.size,mime:a.mime};
    }),
    comments:options.comments === true ? (p.comments || []).filter(c => !c.deletedAt)
      .map(c => ({body:c.body,authorName:name(c)})) : [],
  }));
  if (bytes > 100 * 1024 ** 2) fail('PRESENTATION_LIMIT','附件超過 100 MB，請分欄位產生。');
  return {version:board.version,previewReferences:rows.map(p => ({postId:p.id, urls:postPreviewLinks(p)})),
    snapshot:{title:board.title,description:board.description,sections,posts,createdAt:new Date(now).toISOString()}};
}

