/**
 * 【繁體中文註解版】Classroom 連接與班級選擇畫面
 * 處理額外唯讀授權、分頁班級清單、學生預覽與匯入結果。
 * API 授權失效時重新連接；匯入前顯示目標班級與人數，避免選錯班級。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
/**
 * setupClassroom — 處理額外唯讀授權、分頁班級清單、學生預覽與匯入結果。
 * 相依介面由主控制器注入；註冊事件後回傳同步／重置方法，讓登入切換與資料刷新能統一管理這個功能。
 */
export function setupClassroom({ api, context, id, digest, launch, handle }) {
  const $ = (name) => document.getElementById(name),
    dialog = $('classroomDialog');
  let busy = false,
    generation = 0,
    courses = [],
    next = null,
    preview = null,
    connected = false,
    roster = null,
    pending = null,
    waiting = false,
    identity = null,
    connection = null;
  const allowed = () =>
    context().board?.role === 'teacher' &&
    !context().board?.studentView &&
    !context().board?.deleted &&
    !document.body.dataset.embed;
  const status = (text) => {
    $('classroomStatus').textContent = text;
  };
  function controls() {
    $('classroomConnect').disabled = busy || !allowed();
    $('classroomContinue').hidden = !waiting;
    $('classroomContinue').disabled = busy;
    $('classroomLoad').disabled = busy || !connected || !!pending;
    $('classroomMore').hidden = !next;
    $('classroomMore').disabled = busy || !!pending;
    $('classroomCourse').disabled = busy || !!pending;
    $('classroomPreview').disabled = busy || !connected || !$('classroomCourse').value || !!pending;
    $('classroomImport').disabled = busy || !allowed() || !preview?.students.length || !!pending;
    $('classroomRetry').hidden = !pending;
    $('classroomRetry').disabled = busy || !allowed();
    $('classroomConnection').textContent = connected
      ? '已連接 ' + (context().identity?.email || '目前老師帳號')
      : '使用目前老師帳號授權讀取 Classroom；一般 MyPad 登入不要求這項授權。';
  }
  function rows(container, students, saved = false) {
    container.replaceChildren();
    for (const student of students) {
      const row = document.createElement('div');
      row.className = 'classroom-student';
      const info = document.createElement('div'),
        name = document.createElement('strong'),
        email = document.createElement('small');
      name.textContent = student.name + (saved && student.groupName ? '（' + student.groupName + '）' : '');
      email.textContent = student.email;
      info.append(name, email);
      row.append(info);
      if (saved) {
        const badge = document.createElement('span');
        badge.textContent =
          student.status === 'joined'
            ? '已加入'
            : student.status === 'removed'
              ? '已移出'
              : '尚未加入';
        row.append(badge);
      }
      container.append(row);
    }
  }
  function paintRoster() {
    rows($('classroomSaved'), roster?.students || [], true);
    $('classroomSavedCount').textContent =
      '已匯入名單 · ' + (roster?.students.length || 0) + ' / 250';
    $('classroomSavedEmpty').hidden = !!roster?.students.length;
  }
  function paintCourses() {
    const select = $('classroomCourse'),
      selected = select.value;
    select.replaceChildren(new Option('請選擇老師授課的班級', ''));
    for (const course of courses) {
      select.append(
        new Option(
          course.name +
            (course.section ? ' · ' + course.section : '') +
            (course.state === 'ARCHIVED' ? '（已封存）' : ''),
          course.id,
        ),
      );
    }
    select.value = selected;
    controls();
  }
  function clearPreview() {
    preview = null;
    $('classroomPreviewPanel').hidden = true;
    $('classroomPreviewRows').replaceChildren();
    controls();
  }
  async function work(fn) {
    if (busy || !allowed()) return;
    const run = ++generation,
      token = context().token;
    busy = true;
    controls();
    const current = () => run === generation && token === context().token && allowed();
    try {
      await fn(token, current);
    } catch (e) {
      if (!current()) return;
      if (['CLASSROOM_CONNECT', 'CLASSROOM_CONSENT'].includes(e.code)) connected = false;
      status(e.message || '操作未完成，請重試。');
      if (e.code === 'LOGIN_REQUIRED') handle(e);
    } finally {
      if (run === generation) {
        busy = false;
        controls();
      }
    }
  }
  async function loadPage(token, current, more) {
    const result = await api('listClassroomCourses', token, ...(more ? [next] : []));
    if (!current()) return;
    const existing = new Map((more ? courses : []).map((c) => [c.id, c]));
    for (const course of result.courses) existing.set(course.id, course);
    courses = [...existing.values()];
    next = result.nextPageToken;
    paintCourses();
    status(
      courses.length
        ? '已載入 ' + courses.length + ' 個班級，請選擇一班後預覽名單。'
        : next
          ? '這一頁沒有可匯入班級，可載入更多班級。'
          : '目前帳號沒有授課中的班級或已封存班級。請確認登入的是授課教師帳號。',
    );
  }
  // Prepare the authorization URL before the click. Opening an about:blank tab
  // and navigating it later fails in the hosted entry's credentialless iframe.
  async function load() {
    await work(async (token, current) => {
      connection = null;
      const result = await api('getClassroomRoster', token);
      if (!current()) return;
      roster = result.roster;
      connected = result.connected;
      paintRoster();
      const authorization = await api('beginClassroomConnect', token, await digest(id()));
      if (!current()) return;
      connection = { url: authorization.url, expires: Date.now() + 540000 };
      if (connected && !pending) {
        waiting = false;
        await loadPage(token, current, false);
      } else
        status(
          pending
            ? '上次匯入結果尚未確認，請按「確認／重試匯入」。'
            : '先連接 Google Classroom，即可選擇班級。',
        );
    });
  }
  function connect() {
    if (busy || !allowed()) return;
    if (!connection || connection.expires <= Date.now()) {
      load();
      return;
    }
    try {
      launch(connection.url);
      waiting = true;
      status('請在 Google 分頁完成 Classroom 授權，回到這裡後按「已完成授權，載入班級」。');
      controls();
    } catch (e) {
      status(e.message);
    }
  }
  async function commit() {
    // 確認前顯示來源班級與預覽人數。切換來源課程後，原先的預覽不能再用於提交。
    if (!pending || !allowed()) return;
    await work(async (token, current) => {
      try {
        const result = await api('importClassroomRoster', token, pending);
        if (!current()) return;
        if (!result.saved) throw Error('尚未確認名單已保存，請重試。');
        pending = null;
        roster = result.roster;
        paintRoster();
        clearPreview();
        const s = result.summary;
        status(
          '已匯入「' +
            s.courseName +
            '」：新增 ' +
            s.added +
            ' 名、更新 ' +
            s.updated +
            ' 名、既有相同資料 ' +
            s.unchanged +
            ' 名' +
            (s.skipped ? '，略過教師 ' + s.skipped + ' 名' : '') +
            '；目前名單共 ' +
            s.total +
            ' 名。',
        );
      } catch (e) {
        if (
          current() &&
          [
            'FORBIDDEN',
            'CLASS_FULL',
            'INVALID_INPUT',
            'OPERATION_CONFLICT',
            'CLASSROOM_PREVIEW_EXPIRED',
          ].includes(e.code)
        ) {
          pending = null;
          clearPreview();
        }
        throw e;
      }
    });
  }
  function reset() {
    generation++;
    busy = false;
    courses = [];
    next = null;
    preview = null;
    connected = false;
    roster = null;
    pending = null;
    waiting = false;
    connection = null;
    dialog.close();
    $('classroomButton').hidden = true;
    $('classroomSaved').replaceChildren();
    $('classroomPreviewRows').replaceChildren();
    $('classroomCourse').replaceChildren();
    $('classroomPreviewPanel').hidden = true;
  }
  function sync() {
    if (identity !== context().identity?.sub) {
      reset();
      identity = context().identity?.sub;
    }
    $('classroomButton').hidden = !allowed();
    if (!allowed() && dialog.open) reset();
    controls();
  }
  $('classroomButton').onclick = () => {
    sync();
    if (!allowed()) return;
    $('functionDrawer').close();
    dialog.showModal();
    load();
  };
  $('classroomClose').onclick = () => dialog.close();
  $('classroomConnect').onclick = connect;
  $('classroomContinue').onclick = load;
  $('classroomLoad').onclick = () =>
    work(async (t, c) => {
      clearPreview();
      await loadPage(t, c, false);
    });
  $('classroomMore').onclick = () => work((t, c) => loadPage(t, c, true));
  $('classroomCourse').onchange = clearPreview;
  $('classroomPreview').onclick = () =>
    work(async (token, current) => {
      clearPreview();
      status('正在讀取完整學生名單…');
      const result = await api('previewClassroomRoster', token, $('classroomCourse').value);
      if (!current()) return;
      preview = result;
      $('classroomPreviewTitle').textContent =
        result.course.name + ' · ' + result.students.length + ' 名學生';
      rows($('classroomPreviewRows'), result.students);
      $('classroomPreviewPanel').hidden = false;
      status(
        result.students.length
          ? '確認班級與名單後，按「匯入目前看板」。既有名單會合併保留。'
          : '這個班級目前沒有學生。',
      );
    });
  $('classroomImport').onclick = () => {
    if (busy || !preview || !allowed() || pending) return;
    pending = { operationId: id(), snapshotId: preview.snapshotId };
    commit();
  };
  $('classroomRetry').onclick = commit;
  return { sync, reset };
}
