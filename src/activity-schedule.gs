/**
 * 【繁體中文註解版】活動時間的 Apps Script 讀寫入口
 * 先驗證 session，再使用鎖保護讀取、規則驗證與 Drive 保存。
 * 只有成功保存後回傳 saved；保存結果包含最新時間設定與該身分可讀的看板，前端不可自行假定寫入成功。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.66 的應用程式行為。
 */
function getActivitySchedules(token) {
  return rpc_(() => MyPadCore.activityScheduleState(readBoard_(), session_(token)));
}
/**
 * setActivitySchedule：保存全班或指定活動的起訖與截止後討論設定；衝突時不覆寫其他教師的新設定。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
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
