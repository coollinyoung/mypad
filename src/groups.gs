/**
 * 【繁體中文註解版】分組管理的 Apps Script 介面
 * 以 session 取得可信身分，透過鎖與核心規則寫入私人 board.json。
 * 學生與未加入者不能取得全班分組名單；更新後回傳公開看板與教師名單。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.66 的應用程式行為。
 */
function getStudentGroups(token) {
  return rpc_(() => MyPadCore.groupRoster(readBoard_(), session_(token)));
}
/**
 * manageStudentGroups：教師建立組別、配置學生或指定欄位投稿組別。
 * token 必須經 session_ 驗證；瀏覽器傳入的姓名或角色不能作為授權依據。
 * 資料變更在伺服器鎖定內處理，避免同時寫入造成資料遺失。
 * 完成驗證後才寫入 Drive；失敗由 RPC 錯誤回應處理，不先回報保存成功。
 */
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
