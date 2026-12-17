/**
 * 【繁體中文註解版】Classroom 唯讀 OAuth 與班級讀取
 * 使用目前教師的授權列出授課班級，重新驗證該教師是選定班級的教師後才讀取名單。
 * 短期授權及匯入快照綁定 session、帳號與看板；不向前端傳回 token。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
/* Optional, read-only Classroom integration. OAuth tokens stay in expiring
 * server cache; the browser receives only teacher-authorized course/roster data. */
function beginClassroomConnect(token, verifierHash) {
  return beginOAuth_(verifierHash, token, 'classroom');
}
/**
 * classroomTeacher_：確認此看板教師身分，阻擋學生使用 Classroom 管理入口。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function classroomTeacher_(token) {
  const identity = session_(token);
  MyPadCore.requireTeacher(readBoard_(), identity);
  return identity;
}
/**
 * classroomGrant_：取得目前教師已同意的 Classroom 唯讀授權。
 */
function classroomGrant_(token, identity) {
  const grant = jsonCache_('classroom:' + hash_(token));
  if (!grant || grant.sub !== identity.sub || grant.expires <= now_())
    MyPadCore.fail('CLASSROOM_CONNECT', '請先連接目前老師帳號的 Google Classroom。');
  return grant;
}
/**
 * getClassroomRoster：讀取目前看板保存的名單快照，僅教師可見。
 */
function getClassroomRoster(token) {
  return rpc_(() => {
    const identity = classroomTeacher_(token);
    let connected = false;
    try {
      classroomGrant_(token, identity);
      connected = true;
    } catch (e) {
      if (e.code !== 'CLASSROOM_CONNECT') throw e;
    }
    return { connected, roster: MyPadCore.classroomRoster(readBoard_(), identity) };
  });
}
/**
 * classroomGet_：發出 Classroom 唯讀請求並處理 API 回應與錯誤。
 */
function classroomGet_(grant, path, params) {
  const query = Object.keys(params || {})
    .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]))
    .join('&');
  const response = UrlFetchApp.fetch(
    'https://classroom.googleapis.com/v1/' + path + (query ? '?' + query : ''),
    {
      method: 'get',
      headers: { Authorization: 'Bearer ' + grant.accessToken },
      muteHttpExceptions: true,
      followRedirects: false,
    },
  );
  const status = response.getResponseCode();
  let data;
  try {
    data = JSON.parse(response.getContentText());
  } catch (_) {
    MyPadCore.fail('CLASSROOM_ERROR', 'Classroom 回傳內容不完整，請稍後重試。');
  }
  if (status === 401) MyPadCore.fail('CLASSROOM_CONNECT', 'Classroom 授權已過期，請重新連接。');
  if (status === 403) {
    const reasons = (data.error?.details || []).map((d) => d.reason);
    if (
      reasons.includes('SERVICE_DISABLED') ||
      String(data.error?.message || '').includes('has not been used')
    )
      MyPadCore.fail(
        'CLASSROOM_SETUP',
        '請在 MyPad 登入用戶端的 Google Cloud 專案啟用 Google Classroom API，再重新載入班級。',
      );
    if (reasons.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT'))
      MyPadCore.fail('CLASSROOM_CONNECT', '請重新連接 Classroom，允許讀取班級、名單與 Email。');
    MyPadCore.fail(
      'CLASSROOM_FORBIDDEN',
      '無法讀取這個班級。請確認目前帳號是班級教師，且學校允許 MyPad 存取 Classroom。',
    );
  }
  if (status === 404)
    MyPadCore.fail('CLASSROOM_COURSE', '找不到班級或您已不是此班教師，請重新選擇。');
  if (status === 429 || status >= 500)
    MyPadCore.fail('CLASSROOM_BUSY', 'Classroom 暫時忙碌，請稍後重新載入；名單尚未更動。');
  if (status !== 200 || !data || typeof data !== 'object')
    MyPadCore.fail('CLASSROOM_ERROR', '暫時無法讀取 Classroom，請稍後再試。');
  return data;
}
/**
 * listClassroomCourses：取得授課教師可選的 Classroom 班級清單。
 */
function listClassroomCourses(token, pageToken) {
  return rpc_(() => {
    const identity = classroomTeacher_(token),
      grant = classroomGrant_(token, identity);
    // Apps Script / JSON RPC converts undefined array arguments to null.
    // Both null and an omitted token mean the first page, never a malformed cursor.
    if (pageToken != null && (typeof pageToken !== 'string' || pageToken.length > 2048))
      MyPadCore.fail('INVALID_INPUT', '班級分頁不正確。');
    const data = classroomGet_(grant, 'courses', {
      teacherId: 'me',
      pageSize: 100,
      ...(pageToken ? { pageToken } : {}),
    });
    if (data.courses !== undefined && !Array.isArray(data.courses))
      MyPadCore.fail('CLASSROOM_DATA', '班級清單不完整，請重新載入。');
    return {
      courses: (data.courses || [])
        .filter((c) => ['ACTIVE', 'ARCHIVED'].includes(c.courseState))
        .map(MyPadCore.classroomCourse),
      nextPageToken: data.nextPageToken || null,
    };
  });
}
/**
 * previewClassroomRoster：載入選定班級的學生供確認，尚不寫入 MyPad 名單。
 */
function previewClassroomRoster(token, courseId) {
  // 先讓教師預覽來源班級與名單。預覽成功不代表已匯入，也不會讓學生直接取得看板投稿權。
  return rpc_(() => {
    const identity = classroomTeacher_(token),
      grant = classroomGrant_(token, identity);
    if (typeof courseId !== 'string' || !/^\d{1,100}$/.test(courseId))
      MyPadCore.fail('INVALID_INPUT', '請選擇 Classroom 班級。');
    // Recheck the requesting teacher on the chosen course, not merely the UI list.
    classroomGet_(grant, 'courses/' + courseId + '/teachers/me');
    const course = MyPadCore.classroomCourse(classroomGet_(grant, 'courses/' + courseId)),
      rows = [];
    let pageToken = '',
      seen = [];
    for (let page = 0; page < 30; page++) {
      const data = classroomGet_(grant, 'courses/' + courseId + '/students', {
        pageSize: 100,
        ...(pageToken ? { pageToken } : {}),
      });
      if (data.students !== undefined && !Array.isArray(data.students))
        MyPadCore.fail('CLASSROOM_DATA', '學生名單不完整，請重新載入。');
      rows.push(...(data.students || []));
      if (rows.length > 1000)
        MyPadCore.fail('CLASS_FULL', '班級名單超過可匯入範圍，尚未保存任何資料。');
      if (!data.nextPageToken) {
        pageToken = '';
        break;
      }
      if (
        typeof data.nextPageToken !== 'string' ||
        data.nextPageToken.length > 2048 ||
        seen.includes(data.nextPageToken)
      )
        MyPadCore.fail('CLASSROOM_DATA', 'Classroom 分頁內容異常，尚未匯入。');
      pageToken = data.nextPageToken;
      seen.push(pageToken);
    }
    if (pageToken)
      MyPadCore.fail('CLASSROOM_DATA', 'Classroom 未完成傳回全部名單，請稍後重新載入。');
    const students = MyPadCore.classroomStudents(rows),
      id = random_(),
      sessionKey = hash_(token),
      expires = now_() + 600;
    // Chunked cache avoids the 100 KB per-value limit for 250 long names/emails.
    const chunks = Math.ceil(students.length / 75),
      prefix = 'classroom-preview:' + id + ':';
    for (let i = 0; i < chunks; i++)
      cache_().put(prefix + i, JSON.stringify(students.slice(i * 75, (i + 1) * 75)), 600);
    cache_().put(
      prefix + 'meta',
      JSON.stringify({
        id,
        sub: identity.sub,
        sessionKey,
        boardId: storageBoardId_(),
        course,
        chunks,
        count: students.length,
        expires,
      }),
      600,
    );
    return { snapshotId: id, course, students, expiresAt: expires * 1000 };
  });
}
/**
 * importClassroomRoster：把選定班級快照合併至本看板，不修改 Classroom。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function importClassroomRoster(token, input) {
  // 匯入名單與實際加入的成員有不同生命週期。只修改 MyPad 端資料，不回寫來源班級名單。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const board = readBoard_();
      MyPadCore.requireTeacher(board, identity);
      if (
        !input ||
        !/^[a-f0-9]{64}$/.test(input.operationId || '') ||
        !/^[a-f0-9]{64}$/.test(input.snapshotId || '')
      )
        MyPadCore.fail('INVALID_INPUT', '匯入識別碼不正確。');
      const previous = (board.classroomRoster?.operations || []).find(
        (o) => o.operationId === input.operationId,
      );
      let snapshot = null;
      if (!previous) {
        classroomGrant_(token, identity);
        const prefix = 'classroom-preview:' + input.snapshotId + ':',
          meta = jsonCache_(prefix + 'meta');
        if (
          !meta ||
          meta.sub !== identity.sub ||
          meta.sessionKey !== hash_(token) ||
          meta.boardId !== storageBoardId_() ||
          meta.expires <= now_()
        )
          MyPadCore.fail(
            'CLASSROOM_PREVIEW_EXPIRED',
            '名單預覽已過期或不屬於這個看板，請重新預覽。',
          );
        const students = [];
        for (let i = 0; i < meta.chunks; i++) {
          const part = jsonCache_(prefix + i);
          if (!Array.isArray(part))
            MyPadCore.fail('CLASSROOM_PREVIEW_EXPIRED', '名單預覽已過期，請重新預覽。');
          students.push(...part);
        }
        if (students.length !== meta.count)
          MyPadCore.fail('CLASSROOM_PREVIEW_EXPIRED', '名單預覽不完整，請重新預覽。');
        snapshot = { ...meta, students };
      }
      const result = MyPadCore.mergeClassroomRoster(
        board,
        identity,
        snapshot,
        input,
        new Date().toISOString(),
      );
      if (result.changed) writeBoard_(board);
      return {
        saved: true,
        summary: result.summary,
        roster: MyPadCore.classroomRoster(board, identity),
      };
    });
  });
}
