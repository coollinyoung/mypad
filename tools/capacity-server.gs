/**
 * 【繁體中文註解版】選用的模擬容量測試服務端
 * 用於受控測試而非一般教學 RPC；這個檔案不會併入正式 Code.gs。
 * 本註解版沒有執行線上 250 人負載測試，不能因為工具存在就宣稱容量已驗證。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.62 的應用程式行為。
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
function capacityRun_(id) {
  capacityOwner_();
  const raw = PropertiesService.getScriptProperties().getProperty('MYPAD_CAPACITY_RUN');
  const r = raw && JSON.parse(raw);
  if (!r || r.id !== id || r.expires < Date.now()) throw Error('Test run expired.');
  return r;
}
function capacityWords_(i) {
  return [
    '合作',
    '虛擬學生' + String(i + 1).padStart(3, '0'),
    '答案' + String(i + 1).padStart(3, '0'),
  ];
}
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
  const dataId = makeDriveFile_({
    name: b.title + '.json',
    mimeType: 'application/json',
    parents: [config.MYPAD_ROOT_ID],
  }).id;
  drive_('upload/drive/v3/files/' + encodeURIComponent(dataId) + '?uploadType=media', {
    method: 'patch',
    contentType: 'application/json; charset=UTF-8',
    payload: JSON.stringify(b),
  });
  const entry = {
    id,
    dataId,
    title: b.title,
    status: 'ready',
    joinCode: uniqueBoardJoinCode_(),
    sectionCount: b.sections.length,
    postCount: 0,
    createdAt: now,
  };
  p.setProperty(MP_BOARD_META_PREFIX + id, JSON.stringify(entry));
  p.setProperty('MYPAD_BOARD_' + id + '_MYPAD_JOIN_CODE', entry.joinCode);
  const r = { id, activityId, dataId, expires: Date.now() + 1800000 };
  p.setProperty('MYPAD_CAPACITY_RUN', JSON.stringify(r));
  const keys = Object.keys(sessions);
  for (let i = 0; i < 5; i++)
    p.setProperty('MYPAD_CAPACITY_KEYS_' + i, JSON.stringify(keys.slice(i * 50, (i + 1) * 50)));
  cache_().putAll(sessions, 1800);
  return { id, activityId, students, version: MP.VERSION, expires: r.expires };
}
function capacityInspect(id) {
  const r = capacityRun_(id),
    b = JSON.parse(drive_('drive/v3/files/' + r.dataId + '?alt=media').getContentText()),
    a = b.wordClouds.find((a) => a.id === r.activityId);
  const expected = new Map(
    Array.from({ length: 250 }, (_, i) => [
      'capacity_' + id.slice(0, 16) + '_' + i,
      capacityWords_(i),
    ]),
  );
  return {
    participants: a.answers.length,
    uniqueStudents: new Set(a.answers.map((a) => a.sub)).size,
    matchingAnswers: a.answers.filter(
      (a) => JSON.stringify(a.words) === JSON.stringify(expected.get(a.sub)),
    ).length,
    answersHash: hash_(JSON.stringify(a.answers.map((a) => [a.sub, a.words]).sort())),
    title: a.title,
    revision: a.revision,
    settingsRevision: a.settingsRevision,
    answerEpoch: a.answerEpoch || 1,
    privateDriveRead: true,
  };
}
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
function capacityTeacher(id, method, input) {
  const r = capacityRun_(id);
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
function capacityFinish(id) {
  capacityRun_(id);
  const p = PropertiesService.getScriptProperties();
  for (let i = 0; i < 5; i++) {
    const key = 'MYPAD_CAPACITY_KEYS_' + i;
    for (const sessionKey of JSON.parse(p.getProperty(key) || '[]')) cache_().remove(sessionKey);
    p.deleteProperty(key);
  }
  p.deleteProperty('MYPAD_CAPACITY_RUN');
  return { finished: true, testDataRetained: true };
}
