// Windows 連結只允許檢查。不可傳入登入資訊、下載網址或安裝指令。
function boardRequest(argv) {
  const urls = argv.filter(x => /^mypad-cloud:/i.test(x));
  if (urls.length !== 1) return null;
  const match = /^mypad-cloud:\/\/updates\/check(?:\/([A-Za-z0-9_-]{8,256}))?$/.exec(urls[0]);
  return match ? { deployment: match[1] || '' } : null;
}
function checkTarget(request, target) {
  if (!request) return;
  if (!request.deployment || !target?.deploymentId || request.deployment !== target.deploymentId)
    throw Error('請連接原 Google 帳號並選擇與上課網址相同的看板，再按「檢查更新」。未變更任何部署。');
}
module.exports = {boardRequest, checkTarget};
