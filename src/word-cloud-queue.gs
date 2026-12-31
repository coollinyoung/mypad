/**
 * 文字雲可靠收件匣（只使用 Apps Script 與 Drive）。
 * Script Properties 是持久待辦日誌，不是可隨時消失的 CacheService。
 * queued 只表示收到；只有 Drive 寫入成功，或從 Drive 重讀到同一操作憑據，才回 saved。
 * 所有收件／批次保存仍使用既有 Script Lock，避免與老師清空、其他貼文保存互相覆寫。
 */
const CLOUD_QUEUE_PREFIX = 'MYPAD_CLOUD_JOB_', CLOUD_WORKER_KEY = 'MYPAD_CLOUD_WORKER';
const CLOUD_BATCH_MS = 5000, CLOUD_QUEUE_BUDGET = 420000;

/** 安裝一個每分鐘的補送工作。由 initializeMyPad 的擁有者驗證後呼叫，不對學生開放。 */
function ensureWordCloudWorker_() {
  const triggers = ScriptApp.getProjectTriggers();
  if (!triggers.some(t => t.getHandlerFunction() === 'flushWordCloudQueue_'))
    ScriptApp.newTrigger('flushWordCloudQueue_').timeBased().everyMinutes(1).create();
  PropertiesService.getScriptProperties().setProperty(CLOUD_WORKER_KEY, '1');
}

/** 操作編號綁定看板、Google sub 及內容；不同學生不能查詢或覆寫彼此的收件憑據。 */
function cloudJobKey_(config, identity, input) {
  return CLOUD_QUEUE_PREFIX + hash_(JSON.stringify([config.MYPAD_DATA_ID, identity.sub, input.operationId]));
}

/** 正規化並限制日誌大小；只接受固定欄位，不保存 token 或任意前端欄位。 */
function cloudQueueInput_(input) {
  if (!input || !/^[a-f0-9]{64}$/.test(input.operationId || '') ||
      !/^[a-f0-9]{64}$/.test(input.activityId || '') ||
      !Number.isInteger(input.baseRevision) || input.baseRevision < 0 ||
      !Number.isInteger(input.answerEpoch ?? 1) || (input.answerEpoch ?? 1) < 1)
    MyPadCore.fail('INVALID_INPUT', '文字雲回答格式不正確。');
  return { operationId: input.operationId, activityId: input.activityId,
    words: MyPadCore.normalizeCloudWords(input.words), baseRevision: input.baseRevision,
    answerEpoch: input.answerEpoch ?? 1 };
}

/** 以 UTF-8 位元組估算整個 Properties 容量，預留部署設定的空間，滿了就請前端稍後重送。 */
function cloudPropertyBytes_(values) {
  return Object.entries(values).reduce((sum, [k, v]) =>
    sum + Utilities.newBlob(k + v).getBytes().length, 0);
}

/** 只清除已確認的舊憑據；未寫入 Drive 的待辦絕不因容量或期限被丟棄。呼叫者須持鎖。 */
function pruneCloudReceipts_(props, values, needed) {
  let bytes = cloudPropertyBytes_(values);
  const terminal = Object.entries(values).filter(([k]) => k.startsWith(CLOUD_QUEUE_PREFIX))
    .map(([key, raw]) => ({ key, job: JSON.parse(raw) }))
    .filter(({ job }) => job.status !== 'queued').sort((a, b) => a.job.finishedAt - b.job.finishedAt);
  for (const {key, job} of terminal) {
    if (bytes + needed <= CLOUD_QUEUE_BUDGET && Date.now() - job.finishedAt < 6 * 3600000) continue;
    bytes -= Utilities.newBlob(key + values[key]).getBytes().length;
    props.deleteProperty(key); delete values[key];
  }
  if (bytes + needed > CLOUD_QUEUE_BUDGET)
    MyPadCore.fail('BUSY', '待保存答案較多，系統會保留草稿並自動重試。');
}

/** 回覆只含本人的狀態；統計仍來自已保存的看板，排隊答案不冒充已保存答案。 */
// 依班級規模安排合併寫入時間。回傳的是下次查收據的建議間隔，並非已保存。
function cloudBatchDelay_(count) {
  return count<=15?800:count<=30?1300:count<=60?2300:count<=100?3500:CLOUD_BATCH_MS;
}
function cloudJobReply_(job, activity, delay=CLOUD_BATCH_MS) {
  if (job.status === 'rejected') MyPadCore.fail(job.error.code, job.error.message);
  if (job.status === 'saved' && job.input.answerEpoch !== activity.answerEpoch)
    MyPadCore.fail('CLOUD_RESET', '老師已清空結果，舊答案不會重新送出。');
  return { saved: job.status === 'saved', queued: job.status === 'queued',
    retryAfterMs: delay, activity };
}

/**
 * 新版學生填答入口：短時間持鎖收件，後續由讀取、重試或每分鐘工作批次保存。
 * 尚未安裝背景工作時沿用原同步寫入，更新舊部署不會悄悄留下無人處理的收件。
 */
function queueWordCloud(token, rawInput) {
  // 排隊成功只代表收到答案。瀏覽器應以同一操作識別追蹤收據，直到保存或明確拒絕。
  if (PropertiesService.getScriptProperties().getProperty(CLOUD_WORKER_KEY) !== '1')
    return submitWordCloud(token, rawInput);
  return rpc_(() => {
    const identity = session_(token), input = cloudQueueInput_(rawInput), config = requireConfig_();
    const board = readWordCloudForSync_(input.activityId);
    let activity = MyPadCore.publicWordCloud(board, identity, input.activityId);
    const delay=cloudBatchDelay_(board.members?.length??250);
    const key = cloudJobKey_(config, identity, input), signature = hash_(JSON.stringify(input));
    // 同一操作查收據時，不爭用寫入鎖，也不新增工作。
    const receipt = PropertiesService.getScriptProperties().getProperty(key);
    if (receipt) {
      const prior=JSON.parse(receipt);
      if (prior.signature !== signature) MyPadCore.fail('OPERATION_CONFLICT','重試內容不同，請重新載入活動。');
      if(prior.status==='queued'){
        try{drainCloudBoard_(false,delay);}catch{}
        const raw=PropertiesService.getScriptProperties().getProperty(key);
        const latest=raw?JSON.parse(raw):prior;
        if(latest.status==='saved')activity=MyPadCore.publicWordCloud(readWordCloudForSync_(input.activityId),identity,input.activityId);
        return cloudJobReply_(latest,activity,delay);
      }
      return cloudJobReply_(prior,activity,delay);
    }
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(50)) MyPadCore.fail('BUSY', '正在批次保存，系統會自動重試。');
    let job;
    try {
      storageAssertWritable_();
      const props = PropertiesService.getScriptProperties(), raw = props.getProperty(key);
      if (raw) {
        job = JSON.parse(raw);
        if (job.signature !== signature) MyPadCore.fail('OPERATION_CONFLICT', '重試內容不同，請重新載入活動。');
      } else {
        // 驗證以伺服器收件時間為準；真正保存時仍重新核對成員、活動狀態與清空世代。
        const receivedAt = new Date().toISOString();
        // 舊憑據可能已清理；從 Drive 查重，不能把遺失回應的重試當成新的答案。
        const validation = input.baseRevision < activity.myRevision ? readBoard_(config) : JSON.parse(JSON.stringify(board));
        const checked = MyPadCore.submitWordCloud(validation, identity, input, receivedAt);
        if (!checked.changed) return { saved: true, activity: MyPadCore.publicWordCloud(validation, identity, input.activityId) };
        job = { status: 'queued', signature, boardId: MP_BOARD_CONTEXT?.id || '', dataId: config.MYPAD_DATA_ID,
          identity: { sub: identity.sub, email: identity.email, name: String(identity.name || '').slice(0, 80) }, input, receivedAt };
        // 每位學生每個活動最多一筆未確認答案，防止多分頁耗盡全班容量。
        const values = props.getProperties();
        for (const [k, value] of Object.entries(values)) if (k.startsWith(CLOUD_QUEUE_PREFIX)) {
          const other = JSON.parse(value);
          if (other.status === 'queued' && other.dataId === job.dataId && other.identity.sub === identity.sub && other.input.activityId === input.activityId)
            MyPadCore.fail('BUSY', '上一筆答案仍在保存，請先等待保存確認。');
        }
        const text = JSON.stringify(job);
        pruneCloudReceipts_(props, values, Utilities.newBlob(key + text).getBytes().length);
        props.setProperty(key, text);
      }
    } finally { lock.releaseLock(); }
    // 讀取／重試可提前處理；即使所有學生關閉網頁，每分鐘工作仍會接續未完成的收件。
    if (job.status === 'queued') {
      try { drainCloudBoard_(false,delay); } catch (_) { /* 已收件，暫時服務錯誤交給背景工作與重試。 */ }
      job = JSON.parse(PropertiesService.getScriptProperties().getProperty(key) || JSON.stringify(job));
      if (job.status === 'saved') activity = MyPadCore.publicWordCloud(readWordCloudForSync_(input.activityId), identity, input.activityId);
    }
    return cloudJobReply_(job, activity,delay);
  });
}

/** 呼叫者已持有 Script Lock；單次讀取、最多 250 筆套用、單次 Drive 保存。 */
function drainCloudBoardLocked_(config, props, values) {
  // 一批只取同一份資料檔的工作，依收件時間套用。先寫 Drive 再更新收據，才能在部分失敗後安全重試。
  const jobs = Object.entries(values).filter(([k]) => k.startsWith(CLOUD_QUEUE_PREFIX))
    .map(([key, raw]) => ({key, job: JSON.parse(raw)}))
    .filter(({job}) => job.status === 'queued' && job.dataId === config.MYPAD_DATA_ID)
    .sort((a,b) => a.job.receivedAt.localeCompare(b.job.receivedAt)).slice(0, 250);
  if (!jobs.length) return 0;
  const board = readBoard_(config), receipts = {}, touched = new Set();
  let changed = false;
  const permanent = ['INVALID_INPUT','FORBIDDEN','JOIN_REQUIRED','FEATURE_DISABLED','CLOUD_CLOSED',
    'CLOUD_RESET','CLOUD_CONFLICT','NOT_FOUND','OPERATION_CONFLICT','PROTOTYPE_LIMIT','ACTIVITY_TIME_CLOSED'];
  for (const {key, job} of jobs) {
    try {
      const result = MyPadCore.submitWordCloud(board, job.identity, job.input, job.receivedAt);
      changed = changed || result.changed; touched.add(job.input.activityId);
      receipts[key] = JSON.stringify({...job, status: 'saved', finishedAt: Date.now()});
    } catch (e) {
      if (!permanent.includes(e.code)) throw e;
      // 單一過期或撤權答案不拖垮其他同學；回傳原因供本人處理，絕不假報成功。
      receipts[key] = JSON.stringify({...job, status: 'rejected', error: {code:e.code, message:e.message}, finishedAt:Date.now()});
    }
  }
  // 此行若拋錯（包括寫入成功但回應遺失），所有待辦原封不動。下次從 Drive 操作憑據判斷重送。
  if (changed) writeBoard_(board, config, [...touched][0]);
  props.setProperties(receipts);
  const prefix = syncCachePrefix_(config);
  for (const activityId of touched) try { cacheWordCloudSnapshot_(prefix, cache_().get(prefix + 'epoch'), board, activityId); } catch (_) {}
  return jobs.length;
}

/** 依班級規模控制每個看板的批次間隔；讀取遇到鎖定就沿用已保存快照，不占用執行槽等待。 */
function drainCloudBoard_(force, delay=CLOUD_BATCH_MS) {
  const config = requireConfig_(), dueKey = 'cloud-drain:' + config.MYPAD_DATA_ID;
  if (!force && Number(cache_().get(dueKey) || 0) > Date.now()) return 0;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return 0;
  try {
    if (!force && Number(cache_().get(dueKey) || 0) > Date.now()) return 0;
    cache_().put(dueKey, String(Date.now() + delay), 60);
    storageAssertWritable_();
    const props = PropertiesService.getScriptProperties();
    return drainCloudBoardLocked_(config, props, props.getProperties());
  } finally { lock.releaseLock(); }
}

/** 私有排程入口；只依伺服器保存的看板識別碼工作，不接受瀏覽器任意指定資料夾。 */
function flushWordCloudQueue_() {
  const props = PropertiesService.getScriptProperties(), values = props.getProperties(), boards = new Set();
  for (const [key, raw] of Object.entries(values)) if (key.startsWith(CLOUD_QUEUE_PREFIX)) {
    const job = JSON.parse(raw); if (job.status === 'queued') boards.add(job.boardId);
  }
  const previous = MP_BOARD_CONTEXT, started = Date.now();
  try {
    for (const boardId of boards) {
      if (Date.now() - started > 240000) break;
      try {
        MP_BOARD_CONTEXT = boardId ? registeredBoard_(boardId) : null;
        drainCloudBoard_(true);
      } catch (_) { /* 未完成日誌保留；暫時額度或看板刪除後還原，都能在下一輪重新處理。 */ }
    }
  } finally { MP_BOARD_CONTEXT = previous; }
}

// 僅回傳本看板、本活動、同一輪已收件但未寫入 Drive 的數量。
function cloudWaiting_(dataId,activityId,epoch) {
  let count=0;
  for (const [key,value] of Object.entries(PropertiesService.getScriptProperties().getProperties())) {
    if (!key.startsWith(CLOUD_QUEUE_PREFIX)) continue;
    const job=JSON.parse(value);
    if (job.status==='queued' && job.dataId===dataId && job.input.activityId===activityId &&
        (job.input.answerEpoch??1)===epoch) count++;
  }
  return count;
}
