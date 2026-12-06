/**
 * 【繁體中文註解版】協同教師管理對話框
 * 顯示原教師與協同教師名單，收集 Google Email 並處理新增／移除的保存狀態。
 * 這是 MyPad 內的看板權限，不會直接把私人 Drive 資料夾共用給該 Email。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
 */
/**
 * setupCoTeachers — 顯示原教師與協同教師名單，收集 Google Email 並處理新增／移除的保存狀態。
 * 相依介面由主控制器注入；註冊事件後回傳同步／重置方法，讓登入切換與資料刷新能統一管理這個功能。
 */
export function setupCoTeachers({ api, context, id, store, apply, handle }) {
  const $ = (n) => document.getElementById(n),
    dialog = $('coTeachersDialog'),
    confirm = $('coTeacherConfirm');
  let busy = false,
    roster = null,
    pending = null,
    sub = null,
    generation = 0,
    choice = null;
  const allowed = () =>
    context().board?.role === 'teacher' &&
    !context().board?.studentView &&
    !context().board?.deleted &&
    !document.body.dataset.embed;
  const key = () => 'mypad:co-teacher:' + context().identity?.sub;
  function sync() {
    $('coTeachersButton').hidden = !allowed();
    if (sub !== context().identity?.sub) {
      sub = context().identity?.sub;
      try {
        pending = JSON.parse(store.get(key()) || 'null');
      } catch {
        pending = null;
      }
    }
    if (!allowed() && dialog.open) {
      dialog.close();
      confirm.close();
    }
    controls();
  }
  function controls() {
    $('coTeacherAdd').disabled = busy || !!pending || !roster || !allowed();
    $('coTeacherEmail').disabled = busy || !!pending;
    $('coTeacherRetry').hidden = !pending;
    $('coTeacherRetry').disabled = busy;
    $('coTeacherConfirmYes').disabled = busy;
    $('coTeacherConfirmNo').disabled = busy;
    for (const b of $('coTeachersList').querySelectorAll('button')) b.disabled = busy || !!pending;
  }
  function paint() {
    const list = $('coTeachersList');
    list.replaceChildren();
    const owner = document.createElement('p');
    owner.textContent =
      '原授課教師：' + (roster?.ownerEmail || '看板建立者') + '（永久保留管理權限）';
    list.append(owner);
    for (const t of roster?.teachers || []) {
      const row = document.createElement('div');
      row.className = 'board-list-row';
      const label = document.createElement('span');
      label.textContent = t.email + (t.isMe ? '（您）' : '');
      row.append(label);
      if (!t.isMe) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'secondary small';
        b.textContent = '移除';
        b.onclick = () => ask('remove', t.email);
        row.append(b);
      }
      list.append(row);
    }
    controls();
  }
  async function load() {
    if (!allowed()) return;
    const token = context().token,
      run = ++generation;
    busy = true;
    controls();
    try {
      const [r, share] = await Promise.all([
        api('getCoTeachers', token),
        api('getShareInfo', token),
      ]);
      if (run !== generation || token !== context().token || !allowed()) return;
      roster = r;
      $('coTeacherLink').value = share.url;
      paint();
      $('coTeacherStatus').textContent = pending
        ? '上次設定尚未確認，請接續重試。'
        : '加入後請把看板連結交給協同教師，以指定 Google 帳號登入即可。';
    } catch (e) {
      if (run === generation) {
        $('coTeacherStatus').textContent = e.message || '讀取失敗，請重新開啟。';
        if (e.code === 'LOGIN_REQUIRED') handle(e);
      }
    } finally {
      if (run === generation) {
        busy = false;
        controls();
      }
    }
  }
  function ask(action, email) {
    if (!allowed() || busy || pending || !roster) return;
    choice = { action, email };
    $('coTeacherConfirmText').textContent =
      action === 'add'
        ? '將授予 ' +
          email +
          ' 此看板的完整教師管理功能，包含設定、審核、活動、複製、刪除與還原。是否加入？'
        : '將移除 ' + email + ' 的協同教師權限；其既有作品保留。是否繼續？';
    confirm.showModal();
  }
  async function commit() {
    if (!allowed() || busy || !pending) return;
    const run = ++generation,
      token = context().token;
    busy = true;
    controls();
    $('coTeacherStatus').textContent = '正在保存協同教師設定…';
    try {
      const r = await api('setCoTeacher', token, pending);
      if (run !== generation || token !== context().token || !allowed()) return;
      if (!r.saved) throw Error('尚未確認保存。');
      store.remove(key());
      pending = null;
      roster = r.roster;
      apply(r.board);
      paint();
      $('coTeacherStatus').textContent = '協同教師設定已保存。';
    } catch (e) {
      if (run !== generation) return;
      if (
        [
          'FORBIDDEN',
          'INVALID_INPUT',
          'TEACHER_SELF',
          'TEACHER_CONFLICT',
          'TEACHER_LIMIT',
          'OPERATION_CONFLICT',
        ].includes(e.code)
      ) {
        store.remove(key());
        pending = null;
        roster = null;
      }
      $('coTeacherStatus').textContent =
        (e.message || '尚未確認保存。') +
        (pending ? ' 請重試同一筆設定。' : ' 請關閉後重新開啟名單。');
      if (e.code === 'LOGIN_REQUIRED') handle(e);
    } finally {
      if (run === generation) {
        busy = false;
        controls();
      }
    }
  }
  $('coTeachersButton').onclick = () => {
    sync();
    if (!allowed()) return;
    $('functionDrawer').close();
    dialog.showModal();
    load();
  };
  $('coTeachersClose').onclick = () => dialog.close();
  $('coTeacherForm').onsubmit = (e) => {
    e.preventDefault();
    ask('add', $('coTeacherEmail').value.trim().toLowerCase());
  };
  $('coTeacherConfirmYes').onclick = () => {
    if (!choice || busy || !allowed() || !roster) return;
    pending = { ...choice, baseRevision: roster.revision, operationId: id() };
    store.set(key(), JSON.stringify(pending));
    choice = null;
    confirm.close();
    commit();
  };
  $('coTeacherConfirmNo').onclick = () => {
    choice = null;
    confirm.close();
  };
  $('coTeacherRetry').onclick = commit;
  $('coTeacherCopyLink').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('coTeacherLink').value);
      $('coTeacherStatus').textContent = '已複製協同教師登入連結。';
    } catch {
      $('coTeacherLink').focus();
      $('coTeacherLink').select();
      $('coTeacherStatus').textContent = '請複製已選取的看板連結。';
    }
  };
  return {
    sync,
    reset() {
      generation++;
      busy = false;
      roster = null;
      pending = null;
      sub = null;
      choice = null;
      dialog.close();
      confirm.close();
      $('coTeachersButton').hidden = true;
    },
  };
}
