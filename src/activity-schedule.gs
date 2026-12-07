/**
 * 【繁體中文註解版】活動時間的 Apps Script 讀寫入口
 * 先驗證 session，再使用鎖保護讀取、規則驗證與 Drive 保存。
 * 只有成功保存後回傳 saved；保存結果包含最新時間設定與該身分可讀的看板，前端不可自行假定寫入成功。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.64 的應用程式行為。
 */
function getActivitySchedules(token) {
  return rpc_(() => MyPadCore.activityScheduleState(readBoard_(), session_(token)));
}
function setActivitySchedule(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const board = readBoard_(),
        result = MyPadCore.setActivitySchedule(board, identity, input);
      if (result.changed) writeBoard_(board);
      return {
        saved: true,
        state: MyPadCore.activityScheduleState(board, identity),
        board: MyPadCore.publicBoard(board, identity),
      };
    });
  });
}
