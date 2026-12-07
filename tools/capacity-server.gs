/**
 * 【繁體中文註解版】選用的模擬容量測試服務端
 * 用於受控測試而非一般教學 RPC；這個檔案不會併入正式 Code.gs。
 * 本註解版沒有執行線上 250 人負載測試，不能因為工具存在就宣稱容量已驗證。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版以 v0.2.66 發行；純註解不改動執行行為。
 */
/**
 * 容量實測專用服務，僅供開發者在隔離測試看板使用。
 * 產生 250 個虛構身分，經實際 RPC 寫入、核對答案並量測同步。
 * HTTP 測試入口限制測試批次、身分與方法；完成後撤銷所有虛擬 session。
 * 一般 build/package 不會包含本檔，亦不可保留在正式部署。
 * 2026-12-07 線上結果未達容量標準，請見 docs/releases/capacity-250-summary.json。
 */
// DEVELOPMENT-ONLY instrumentation. Never include in the release or production deployment.
// Open using Apps Script's editor-only /dev URL; restore the original Code.gs afterwards.
function capacityOwner_() {
  const active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail();
  if (!active || active !== effective)
    throw Error('Only the signed-in script owner may run capacity tests.');
  return requireConfig_();
}
/**
 * capacityRun_：讀取開發用負載測試工作，正式教師包不使用此入口。
 */
function capacityRun_(id) {
  capacityOwner_();
  const raw = PropertiesService.getScriptProperties().getProperty('MYPAD_CAPACITY_RUN');
  const r = raw && JSON.parse(raw);
  if (!r || r.id !== id || r.expires < Date.now()) throw Error('Test run expired.');
  return r;
}
/**
 * capacityWords_：產生可核對的虛構文字雲答案。
 */
function capacityWords_(i) {
  return [
    '合作',
    '虛擬學生' + String(i + 1).padStart(3, '0'),
    '答案' + String(i + 1).padStart(3, '0'),
  ];
}
/**
 * capacityBegin：建立隔離的負載測試資料及工作狀態。
 */
function capacityBegin() {
  const config = capacityOwner_(),
    p = PropertiesService.getScriptProperties(),
    old = p.getProperty('MYPAD_CAPACITY_RUN');
  if (old && JSON.parse(old).expires > Date.now())
    throw Error('A capacity run already exists. Finish it before creating another.');
  const id = random_(),
    activityId = random_(),
    now = new Date().toISOString(),
    owner = { sub: config.MYPAD_OWNER_SUB },
    b = MyPadCore.createBoard(owner, now),
    students = [];
  b.title = 'MyPad 250 人負載測試 ' + now;
  b.description = '獨立虛構資料；不是 250 個真實 Google 登入。';
  const sessions = {};
  for (let i = 0; i < 250; i++) {
    const identity = {
        sub: 'capacity_' + id.slice(0, 16) + '_' + i,
        name: '虛擬學生 ' + (i + 1),
        email: 'virtual-' + i + '@example.invalid',
      },
      token = random_();
    MyPadCore.joinBoard(b, identity, now);
    sessions['session:' + hash_(token)] = JSON.stringify({ identity, expires: now_() + 1800 });
    students.push({ index: i, token });
  }
  MyPadCore.createWordCloud(
    b,
    owner,
    { operationId: activityId, title: '250 人文字雲負載測試' },
    now,
  );
  const rootHash = hash_(storageRead_(config.MYPAD_DATA_ID));
  const folderId = makeDriveFile_({
    name: b.title,
    mimeType: 'application/vnd.google-apps.folder',
    parents: [config.MYPAD_ROOT_ID],
  }).id;
  b.storage = { schema: 2, folderId };
  const dataId = makeDriveFile_({
    name: 'board.json',
    mimeType: 'application/json',
    parents: [folderId],
  }).id;
  drive_('upload/drive/v3/files/' + encodeURIComponent(dataId) + '?uploadType=media', {
    method: 'patch',
    contentType: 'application/json; charset=UTF-8',
    payload: JSON.stringify(b),
  });
  const entry = {
    id,
    dataId,
    folderId,
    title: b.title,
    status: 'ready',
    joinCode: uniqueBoardJoinCode_(),
    sectionCount: b.sections.length,
    postCount: 0,
    createdAt: now,
  };
  saveStorageState_(id, { phase: 'ready', folderId, folderCreated: true, dataId });
  p.setProperty(MP_BOARD_META_PREFIX + id, JSON.stringify(entry));
  p.setProperty('MYPAD_BOARD_' + id + '_MYPAD_JOIN_CODE', entry.joinCode);
  const r = { id, activityId, dataId, folderId, rootHash, expires: Date.now() + 1800000 };
  p.setProperty('MYPAD_CAPACITY_RUN', JSON.stringify(r));
  const keys = Object.keys(sessions);
  for (let i = 0; i < 5; i++)
    p.setProperty('MYPAD_CAPACITY_KEYS_' + i, JSON.stringify(keys.slice(i * 50, (i + 1) * 50)));
  cache_().putAll(sessions, 1800);
  return {
    id,
    activityId,
    students,
    version: MP.VERSION,
    expires: r.expires,
    folderUrl: 'https://drive.google.com/drive/folders/' + folderId,
  };
}
/**
 * capacityInspect：取得測試保存與同步結果供開發者核對。
 */
function capacityInspect(id) {
  return capacityInspectData_(capacityRun_(id));
}
/**
 * capacityInspectData_：計算預期答案與實際保存資料的差異。
 */
function capacityInspectData_(r) {
  const id = r.id,
    b = JSON.parse(drive_('drive/v3/files/' + r.dataId + '?alt=media').getContentText()),
    a = b.wordClouds.find((a) => a.id === r.activityId);
  const expected = new Map(
    Array.from({ length: 250 }, (_, i) => [
      'capacity_' + id.slice(0, 16) + '_' + i,
      capacityWords_(i),
    ]),
  );
  const missing = [...expected.keys()]
    .filter((sub) => !a.answers.some((row) => row.sub === sub))
    .map((sub) => Number(sub.split('_').at(-1)));
  return {
    participants: a.answers.length,
    pendingAnswers: Object.entries(PropertiesService.getScriptProperties().getProperties())
      .filter(([key, raw]) => key.startsWith(CLOUD_QUEUE_PREFIX) &&
        JSON.parse(raw).dataId === r.dataId && JSON.parse(raw).status === 'queued').length,
    uniqueStudents: new Set(a.answers.map((a) => a.sub)).size,
    matchingAnswers: a.answers.filter(
      (a) => JSON.stringify(a.words) === JSON.stringify(expected.get(a.sub)),
    ).length,
    missingStudents: missing,
    answersHash: hash_(JSON.stringify(a.answers.map((a) => [a.sub, a.words]).sort())),
    title: a.title,
    revision: a.revision,
    settingsRevision: a.settingsRevision,
    answerEpoch: a.answerEpoch || 1,
    privateDriveRead: true,
    independentFolder: storageMeta_(r.dataId).parents.includes(r.folderId),
  };
}
/**
 * capacityArchive：封存負載測試狀態以保留驗證結果。
 */
function capacityArchive(id) {
  const r = capacityRun_(id),
    text = storageRead_(r.dataId),
    b = JSON.parse(text),
    a = b.wordClouds.find((a) => a.id === r.activityId);
  if (a.answers.length !== 250) throw Error('Archive requires 250 saved answers.');
  const file = makeDriveFile_({
    name: 'answers-before-clear.json',
    mimeType: 'application/json',
    parents: [r.folderId],
  });
  storageWrite_(file.id, b);
  return { archived: true, answers: 250, sha256: hash_(text) };
}
/**
 * capacitySeedForReadTest：建立同步讀取測試用的虛構答案資料。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function capacitySeedForReadTest(id) {
  const r = capacityRun_(id);
  return locked_(() => {
    const previous = MP_BOARD_CONTEXT;
    try {
      MP_BOARD_CONTEXT = registeredBoard_(id);
      const b = readBoard_(),
        a = b.wordClouds.find((a) => a.id === r.activityId);
      for (let i = 0; i < 250; i++) {
        const identity = b.members[i],
          existing = a.answers.find((a) => a.sub === identity.sub);
        if (!existing)
          MyPadCore.submitWordCloud(
            b,
            identity,
            {
              operationId: random_(),
              activityId: a.id,
              baseRevision: 0,
              answerEpoch: a.answerEpoch || 1,
              words: capacityWords_(i),
            },
            new Date().toISOString(),
          );
      }
      writeBoard_(b, undefined, a.id);
      return { seededForReadBenchmarkOnly: true, participants: a.answers.length };
    } finally {
      MP_BOARD_CONTEXT = previous;
    }
  });
}
/**
 * capacityTeacher：執行隔離測試中的教師改題或清空操作。
 */
function capacityTeacher(id, method, input) {
  return capacityTeacherWork_(capacityRun_(id), method, input);
}
/**
 * capacityTeacherWork_：執行負載測試指定的教師操作並記錄時間。
 */
function capacityTeacherWork_(r, method, input) {
  const id = r.id;
  if (
    !['updateWordCloudTitle', 'clearWordCloudResults'].includes(method) ||
    input.activityId !== r.activityId
  )
    throw Error('Invalid test mutation.');
  const token = random_(),
    key = 'session:' + hash_(token);
  cache_().put(
    key,
    JSON.stringify({ identity: { sub: requireConfig_().MYPAD_OWNER_SUB }, expires: now_() + 60 }),
    60,
  );
  try {
    return boardRpc(id, method, [token, input]);
  } finally {
    cache_().remove(key);
  }
}
/**
 * capacityFinish：結束負載測試並整理結果。
 */
function capacityFinish(id) {
  capacityOwner_();
  const p = PropertiesService.getScriptProperties(),
    r = JSON.parse(p.getProperty('MYPAD_CAPACITY_RUN') || 'null');
  if (!r || r.id !== id) throw Error('Test run not found.');
  return capacityFinishData_(r);
}
/**
 * capacityFinishData_：彙整工作完成狀態與資料完整性。
 */
function capacityFinishData_(r) {
  const p = PropertiesService.getScriptProperties();
  const keys = [];
  for (let i = 0; i < 5; i++) {
    const key = 'MYPAD_CAPACITY_KEYS_' + i;
    for (const sessionKey of JSON.parse(p.getProperty(key) || '[]')) {
      cache_().remove(sessionKey);
      keys.push(sessionKey);
    }
    p.deleteProperty(key);
  }
  p.deleteProperty('MYPAD_CAPACITY_RUN');
  return {
    finished: true,
    testDataRetained: true,
    revokedSessions: keys.length,
    remainingSessions: Object.keys(cache_().getAll(keys)).length,
    rootUnchanged: hash_(storageRead_(requireConfig_().MYPAD_DATA_ID)) === r.rootHash,
  };
}
// This manifest is downloaded locally by the script owner, never included in results.
/**
 * capacityConnections：提供測試用虛構學生連線資訊。
 */
function capacityConnections() {
  capacityOwner_();
  const p = PropertiesService.getScriptProperties(),
    r = JSON.parse(p.getProperty('MYPAD_CAPACITY_RUN') || 'null');
  if (!r) throw Error('Create a capacity run first.');
  for (let i = 0; i < 5; i++)
    for (const key of JSON.parse(p.getProperty('MYPAD_CAPACITY_KEYS_' + i) || '[]'))
      cache_().remove(key);
  const students = [],
    sessions = {},
    entryKey = random_(),
    teacherKey = random_();
  for (let i = 0; i < 250; i++) {
    const token = random_();
    students.push({ index: i, token });
    sessions['session:' + hash_(token)] = JSON.stringify({
      identity: {
        sub: 'capacity_' + r.id.slice(0, 16) + '_' + i,
        name: '虛擬學生 ' + (i + 1),
        email: 'virtual-' + i + '@example.invalid',
      },
      expires: now_() + 2100,
    });
  }
  const keys = Object.keys(sessions);
  for (let i = 0; i < 5; i++)
    p.setProperty('MYPAD_CAPACITY_KEYS_' + i, JSON.stringify(keys.slice(i * 50, (i + 1) * 50)));
  cache_().putAll(sessions, 2100);
  r.entryHash = hash_(entryKey);
  r.teacherHash = hash_(teacherKey);
  r.expires = Date.now() + 1800000;
  p.setProperty('MYPAD_CAPACITY_RUN', JSON.stringify(r));
  return {
    id: r.id,
    activityId: r.activityId,
    endpoint: requireConfig_().MYPAD_WEB_APP_URL,
    expires: r.expires,
    entryKey,
    teacherKey,
    students,
    version: MP.VERSION,
    folderUrl: 'https://drive.google.com/drive/folders/' + r.folderId,
  };
}
// TEMPORARY transport adapter: same production boardRpc, authentication and Drive writes.
// Only the synthetic board/activity is reachable; capability expires in 30 minutes.
/**
 * doPost：接收開發用負載測試 HTTP 要求；正式 build.mjs 不包含此檔。
 */
function doPost(e) {
  let out;
  try {
    out = capacityHttp_(JSON.parse(e.postData.contents));
  } catch (_) {
    out = { ok: false, error: { code: 'TEST_REJECTED', message: 'Test request rejected.' } };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
/**
 * capacityHttp_：路由開發測試的 HTTP 要求並包裝回應。
 */
function capacityHttp_(m) {
  const r = JSON.parse(
    PropertiesService.getScriptProperties().getProperty('MYPAD_CAPACITY_RUN') || 'null',
  );
  if (!r || r.id !== m.id || !equal_(hash_(String(m.entryKey || '')), r.entryHash))
    throw Error('Denied');
  const teacher = equal_(hash_(String(m.teacherKey || '')), r.teacherHash);
  if (m.method === 'finish' && teacher) return { ok: true, value: capacityFinishData_(r) };
  if (r.expires < Date.now()) throw Error('Expired');
  if (teacher) {
    if (m.method === 'inspect') return { ok: true, value: capacityInspectData_(r) };
    if (m.method === 'updateWordCloudTitle' || m.method === 'clearWordCloudResults')
      return capacityTeacherWork_(r, m.method, m.input);
  }
  if (
    !['getWordCloud', 'submitWordCloud', 'queueWordCloud'].includes(m.method) ||
    !Number.isInteger(m.index) ||
    m.index < 0 ||
    m.index >= 250
  )
    throw Error('Denied');
  const identity = session_(m.token);
  if (identity.sub !== 'capacity_' + r.id.slice(0, 16) + '_' + m.index) throw Error('Denied');
  if (
    ['submitWordCloud', 'queueWordCloud'].includes(m.method) &&
    (m.input?.activityId !== r.activityId ||
      JSON.stringify(m.input.words) !== JSON.stringify(capacityWords_(m.index)))
  )
    throw Error('Denied');
  return boardRpc(
    r.id,
    m.method,
    m.method === 'getWordCloud' ? [m.token, r.activityId, m.knownRevision] : [m.token, m.input],
  );
}
