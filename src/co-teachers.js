/**
 * 【繁體中文註解版】協同教師名單與權限變更規則
 * 以經 Google 驗證的 Email 對應指定看板的共同管理權限；原部署教師仍是資料擁有者。
 * 名單有獨立版號與重送憑據。移除管理權後更新文字雲版號，讓開啟中的活動也重新取得角色。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
 */
import { requireTeacher, isOwner, teacherEmail, fail } from './core.js';
export function teacherRevision(b) {
  return b.teacherRevision || 1;
}
/**
 * teacherRoster — 只供有管理權限者讀取教師名單，回傳自己的身分旗標與名單版號，供下一次修改使用。
 */
export function teacherRoster(b, identity) {
  requireTeacher(b, identity);
  return {
    revision: teacherRevision(b),
    ownerEmail: b.ownerEmail || null,
    isOwner: isOwner(b, identity),
    teachers: (b.coTeachers || []).map((t) => ({
      email: t.email,
      addedAt: t.addedAt,
      isMe: t.email === teacherEmail(identity),
    })),
  };
}
/**
 * changeCoTeacher — 修改指定看板的協同教師名單，最多 20 位。比對 actor、操作內容及基準版號；不允許重複加入自己或變更原擁有者。
 */
export function changeCoTeacher(b, identity, input, now) {
  requireTeacher(b, identity);
  const email = typeof input?.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ||
    email.length > 254 ||
    !['add', 'remove'].includes(input?.action) ||
    !/^[a-f0-9]{64}$/.test(input?.operationId || '') ||
    !Number.isSafeInteger(input.baseRevision) ||
    input.baseRevision < 1
  )
    fail('INVALID_INPUT', '請輸入正確的 Google 帳號信箱。');
  const signature = JSON.stringify([identity.sub, email, input.action, input.baseRevision]),
    receipt = (b.teacherOperations || []).find((r) => r.id === input.operationId);
  if (receipt) {
    if (receipt.signature !== signature) fail('OPERATION_CONFLICT', '重試的協同教師設定不同。');
    return { changed: false };
  }
  if (input.baseRevision !== teacherRevision(b))
    fail('TEACHER_CONFLICT', '教師名單已更新，請重新查看名單再操作。');
  if (email === teacherEmail(identity) || email === b.ownerEmail)
    fail('TEACHER_SELF', '不能移除或重複加入自己與原授課教師。');
  const teachers = [...(b.coTeachers || [])],
    index = teachers.findIndex((t) => t.email === email);
  if (input.action === 'add' && index < 0) {
    if (teachers.length >= 20) fail('TEACHER_LIMIT', '每個看板最多 20 位協同教師。');
    teachers.push({ email, addedAt: now, addedBy: identity.sub });
  }
  if (input.action === 'remove' && index >= 0) teachers.splice(index, 1);
  if (isOwner(b, identity) && teacherEmail(identity)) b.ownerEmail = teacherEmail(identity);
  b.coTeachers = teachers;
  b.teacherRevision = teacherRevision(b) + 1;
  b.version++;
  // Teacher/student controls must update even when an activity's answers did not change.
  for (const a of b.wordClouds || []) a.revision++;
  b.teacherOperations = [
    ...(b.teacherOperations || []),
    { id: input.operationId, signature },
  ].slice(-50);
  return { changed: true };
}
