# MyPad 雲端安裝與更新工具 0.1.29｜安裝說明版號修正

本次雲端看板 801 項、Windows 工具 106 項測試通過。解開 x64 安裝檔後，resources 內的「使用說明.md」與「使用說明.html」分別與 cloud-installer/README.md 及 GUIDE.html 逐位元組相符。內附看板與原 v0.2.97 簽章清單的 SHA-256 相同。

新增三項文件檢查，包含兩種格式各自退回舊版時應中止封裝的測試。Windows 隔離環境驗證 DPAPI 加密重讀、登入取消及逾時、視窗關閉、更新紀錄銜接與 26 個程式檔。未使用真實帳號或重新部署。學生真人跨裝置測試略過，ilovecoollin 測試維持停止。

[Windows x64 安裝程式](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Cloud-Installer-0.1.29-x64.exe) · [完整離線說明包](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip) · [離線包 SHA-256](https://github.com/coollinyoung/mypad/releases/download/cloud-installer-v0.1.29/MyPad-Workshop-v0.2.97-docs-r3.zip.sha256) · [公開下載與更新驗收](https://github.com/coollinyoung/mypad/blob/main/docs/releases/v0.2.97-docs-r3-publication.json)

發布前須執行雲端工具測試及封裝檢查，再從實際安裝檔解出兩份說明，比對工具版號、看板版號、文件修訂、下載連結及來源檔內容。公開後再從 Release 下載驗證，最後才推送 docs/updates/tool-stable.json。整包校驗檔與公開驗收紀錄獨立保存。
