/**
 * 【繁體中文註解版】同儕互評服務端介面
 * 驗證身分後載入目前看板，將活動建立、開關及回饋送出交給共用規則。
 * 寫入在鎖內保存至該板私人 board.json；不把全班私人回饋放入一般學生看板快照。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
function getPeerReviews(token) {
  return rpc_(() => MyPadCore.peerReviewState(readBoard_(), session_(token)));
}
/**
 * getStudentPeerReviews：提供教師唯讀學生檢視用的互評資料投影。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 */
function getStudentPeerReviews(token) {
  return rpc_(() => MyPadCore.studentPeerReviewState(readBoard_(), session_(token)));
}
// All writes share the board lock and versioned Drive save. Private feedback
// is returned only through the caller-specific projection, never publicBoard.
/**
 * mutatePeerReview_：統一處理互評寫入的 session、鎖定、讀取及保存流程。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
function mutatePeerReview_(token, input, method) {
  // 指派與繳交共用同一份看板。要在鎖內使用最新任務狀態，避免關閉後仍接受先前開啟的表單。
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const board = readBoard_(),
        result = MyPadCore[method](board, identity, input, new Date().toISOString());
      if (result.changed) writeBoard_(board);
      return {
        saved: true,
        activityId: result.activityId || input.activityId,
        state: MyPadCore.peerReviewState(board, identity),
        board: MyPadCore.publicBoard(board, identity),
      };
    });
  });
}
/**
 * createPeerReview：教師建立互評活動與受派對象。
 */
function createPeerReview(token, input) {
  return mutatePeerReview_(token, input, 'createPeerReview');
}
/**
 * setPeerReviewOpen：教師切換互評活動是否接受回饋，既有內容保留。
 */
function setPeerReviewOpen(token, input) {
  return mutatePeerReview_(token, input, 'setPeerReviewOpen');
}
/**
 * submitPeerReview：只接受有資格的互評者送出自己的回饋。
 */
function submitPeerReview(token, input) {
  return mutatePeerReview_(token, input, 'submitPeerReview');
}
