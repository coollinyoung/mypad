/**
 * 【繁體中文註解版】師生共用「我的看板」入口與課程篩選規則
 * 帳號登入後先顯示首頁。已有登入狀態時，保留主動選取的課程或活動。
 * 搜尋與分類只處理服務端已授權的看板摘要，不用前端分類代替權限驗證。排序使用副本，不改動原資料。
 * 程式閱讀順序見 docs/READING-GUIDE.md，版本差異見 docs/releases/。
 */
// 首頁只採用伺服器回傳的可管理／已加入看板；姓名或前端角色不能授予權限。
// 僅用於已登入的導覽。登入回跳帶有 view=home 和原課程的識別碼。
export function wantsTeacherHome({ boardId = '', view = '', wordcloud = '', embed = '' }) {
  return !embed && (view === 'home' || (!boardId && !wordcloud && view !== 'board'));
}
/**
 * filterTeacherBoards — 從已授權摘要中依分類與搜尋條件取出清單，排序不更動原陣列。
 */
// 這層搜尋只篩選已取得的卡片。是否有權看見課程由服務端逐板判定。
export function filterTeacherBoards(boards, { filter = 'all', query = '', sort = 'newest' } = {}) {
  const needle = query.trim().toLocaleLowerCase();
  return boards
    .filter(
      (b) =>
        (filter === 'trash' ? b.deleted : !b.deleted) &&
        (filter !== 'owned' || b.isOwner) &&
        (filter !== 'shared' || (b.canManage && !b.isOwner)) &&
        (filter !== 'joined' || !b.canManage) &&
        (!needle || (b.title + ' ' + (b.description || '')).toLocaleLowerCase().includes(needle)),
    )
    .sort((a, b) =>
      sort === 'title'
        ? a.title.localeCompare(b.title, 'zh-Hant')
        : (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0) ||
          a.title.localeCompare(b.title, 'zh-Hant'),
    );
}
