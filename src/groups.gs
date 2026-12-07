/**
 * 【繁體中文註解版】分組管理的 Apps Script 介面
 * 以 session 取得可信身分，透過鎖與核心規則寫入私人 board.json。
 * 學生與未加入者不能取得全班分組名單；更新後回傳公開看板與教師名單。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.65 的應用程式行為。
 */
function getStudentGroups(token) {
  return rpc_(() => MyPadCore.groupRoster(readBoard_(), session_(token)));
}
function manageStudentGroups(token, input) {
  return rpc_(() => {
    const identity = session_(token);
    return locked_(() => {
      const board = readBoard_(),
        result = MyPadCore.manageGroups(board, identity, input);
      if (result.changed) writeBoard_(board);
      return {
        saved: true,
        roster: MyPadCore.groupRoster(board, identity),
        board: MyPadCore.publicBoard(board, identity),
      };
    });
  });
}
