/**
 * 【繁體中文註解版】文字雲較密集的讀取排程器
 * 允許最多兩個短讀取交錯進行，降低單次 RPC 回傳延遲造成的畫面等待；不在 Apps Script 執行中長時間等待。
 * 停止排程不代表已發出的網路請求被取消，使用端仍需核對活動／身分及回應版號。
 * 閱讀索引：README.md、docs/READING-GUIDE.md；本版保留 v0.2.58 的應用程式行為。
 */
// Stagger short reads while the previous response is travelling back to the browser.
// Never keep an Apps Script execution waiting, and never allow more than two reads.
export function createCloudPolling({
  run,
  enabled,
  failures,
  interval,
  now = () => Date.now(),
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) {
  let timer = null,
    started = null,
    stopped = false;
  const flights = new Set();
  function clear() {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
  }
  function schedule() {
    clear();
    if (!enabled()) {
      stopped = true;
      return;
    }
    stopped = false;
    if (flights.size >= 2) return;
    const base = interval(),
      count = failures(),
      delay = count
        ? Math.min(60000, base * 2 ** Math.min(count, 5))
        : Math.max(50, base - (started === null ? 0 : now() - started));
    timer = setTimer(() => {
      timer = null;
      request();
    }, delay);
  }
  function request() {
    clear();
    if (!enabled()) return Promise.resolve();
    stopped = false;
    if (flights.size >= 2) return [...flights].at(-1);
    started = now();
    const result = Promise.resolve().then(run);
    flights.add(result);
    schedule();
    const finish = () => {
      flights.delete(result);
      if (!stopped) schedule();
    };
    result.then(finish, finish);
    return result;
  }
  function stop() {
    stopped = true;
    clear();
  }
  return { request, schedule, stop };
}
