/**
 * 【繁體中文註解版】學生分組與欄位投稿資格
 * 可信身分以正規化 Email 或 sub 對應分組。未指定組別的欄位開放全班；受限欄位只允許指定組員，教師另由呼叫者判定。
 * 公開 canPost 僅輔助介面；服務端每次寫入仍重查資格。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.64 的應用程式行為。
 */
import { clientWindow } from './activity-time.js';
// Shared permission primitives. Assignments are private; clients receive only
// the current viewer's permission for each column, never the class roster.
export function studentKey(identity) {
  const email = typeof identity?.email === 'string' ? identity.email.trim().toLowerCase() : '';
  return email ? 'email:' + email : identity?.sub ? 'sub:' + identity.sub : '';
}
export function assignedGroup(board, identity) {
  const key = studentKey(identity);
  return key
    ? (board.studentGroups?.assignments || []).find((a) => a.key === key)?.groupId || null
    : null;
}
export function sectionGroupAllowed(board, identity, sectionId, teacher = false) {
  const section = board.sections.find((s) => s.id === sectionId);
  if (!section) return false;
  if (teacher || !section.postingGroupId) return true;
  return (
    (board.studentGroups?.groups || []).some((g) => g.id === section.postingGroupId) &&
    assignedGroup(board, identity) === section.postingGroupId
  );
}
// A missing permission property is an old unrestricted board, not a denial.
export function mayPostToSection(board, id) {
  return (
    !!board?.sections?.some((s) => s.id === id && s.canPost !== false) &&
    (board.role === 'teacher' || (!board.locked && clientWindow(board, 'posting', id).open))
  );
}
