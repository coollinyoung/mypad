# MyPad Windows 雲端工具 0.1.28

## 自動分組、學生總表與欄位投稿權限

在「功能表」的「班級與資料」中開啟「學生分組與欄位投稿權限」。等學生登入並加入看板，輸入組數，選「順序分組」或「亂數分組」，按「自動分組」。

36 人分 6 組時，每組 6 人。順序分組依首次加入看板的先後排列。學生總表在姓名旁顯示組別，可手動調整。預設補齊各組專屬欄位。學生只能在自己組和全班共用欄位新增貼文，其他組看不到「＋」。教師仍可在各組投稿。

使用 Windows 雲端工具「軟體更新」檢查並下載。下課後確認更新，工具重開後請確認原看板也已更新。工具 0.1.4 或更早版本先用同一 Windows 帳號覆蓋安裝。沿用原部署、網址、課程、附件及授權。

## 以 36 位學生為例

1. 老師開啟「功能表」→「班級與資料」→「學生分組與欄位投稿權限」。學生須登入並加入本看板，總表會在姓名旁顯示組別或「未分組」。教師不列入分組。
2. 輸入 6 組。選「順序分組」時，第 1 到 6 位加入的學生為第一組，第 7 到 12 位為第二組，依此類推。以首次加入本看板為準，重新登入不會改變順序。「亂數分組」會先打亂名單。兩種方式的人數差最多 1 人。
3. 保留「補齊各組專屬欄位」並按「自動分組」。已有分組時請先確認。若只想調整幾人，可勾選學生後手動套用。重新分組保留舊貼文與欄位。
4. 核對各欄的投稿權限。學生可以在自己組和全班共用欄位投稿。別組的「＋」會消失，新增和移動貼文時也不能選擇別組。若原有欄位明確設為全班共用，請依需求改為指定組別。教師仍可跨組投稿。

組數上限為已加入的學生人數，最多 50 組。

[三版本最終交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY-ALL.md) · [安裝與教學](https://coollinyoung.github.io/mypad/) · [Windows 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.28/MyPad-Cloud-Installer-0.1.28-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-Workshop-v0.2.97-docs-r1.zip) · [SHA-256](https://github.com/coollinyoung/mypad/releases/download/v0.2.97/MyPad-Workshop-v0.2.97-docs-r1.zip.sha256) · [本版交付清單](https://github.com/coollinyoung/mypad/blob/main/docs/FINAL-DELIVERY.md) · [發布後公開驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r1-publication.json)

## 驗收範圍

看板自動測試 801 項通過。雲端工具另有 103 項通過。教師部署 ZIP 已核對 35 個檔案。分組測試涵蓋首次加入順序、亂數分配、總表標記及跨組投稿限制。

原 Google 看板從 v0.2.96 第 35 版更新至 v0.2.97 第 36 版。上傳回應中斷後比對已上傳內容並接續原工作。原網址、存取設定、授權範圍與 9 筆課程檔案及資料夾紀錄均一致。原網址回應 HTTP 200，腳本與樣式符合建置檔。

瀏覽器尺寸測試不代表實體 iPad 或 Mac 驗收。學生真人跨裝置測試維持略過，ilovecoollin 測試維持停止。

Windows 安裝程式 SHA-256

39310544790508f61b2ce0e4fd63b9ff81006c592a0bf9999737ee6cb55e3cc8

更新清單已簽章。安裝程式未加 Windows Authenticode 簽章。
