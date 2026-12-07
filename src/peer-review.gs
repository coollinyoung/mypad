/**
 * 【繁體中文註解版】同儕互評服務端介面
 * 驗證身分後載入目前看板，將活動建立、開關及回饋送出交給共用規則。
 * 寫入在鎖內保存至該板私人 board.json；不把全班私人回饋放入一般學生看板快照。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.64 的應用程式行為。
 */
function getPeerReviews(token) {
  return rpc_(() => MyPadCore.peerReviewState(readBoard_(), session_(token)));
}
function getStudentPeerReviews(token) {
  return rpc_(() => MyPadCore.studentPeerReviewState(readBoard_(), session_(token)));
}
// All writes share the board lock and versioned Drive save. Private feedback
// is returned only through the caller-specific projection, never publicBoard.
function mutatePeerReview_(token, input, method) {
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
function createPeerReview(token, input) {
  return mutatePeerReview_(token, input, 'createPeerReview');
}
function setPeerReviewOpen(token, input) {
  return mutatePeerReview_(token, input, 'setPeerReviewOpen');
}
function submitPeerReview(token, input) {
  return mutatePeerReview_(token, input, 'submitPeerReview');
}
