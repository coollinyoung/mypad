// 只有已驗證的教師可以使用站內助教。生成不持有 Drive 寫入鎖。
function aiAssistant(token, input) {
  // 模型呼叫可能耗時。等待生成時不持有看板鎖，回應後須再次確認原教師仍有管理權。
  return rpc_(() => {
    const who = session_(token);
    if (input?.action === 'generate') {
      MyPadCore.requireTeacher(readBoard_(), who);
      const request = MyPadCore.aiProviderRequest(input);
      let result;
      try {
        result = UrlFetchApp.fetch(request.url, {
          method: 'post',
          contentType: 'application/json',
          headers: request.headers,
          payload: JSON.stringify(request.payload),
          followRedirects: false,
          muteHttpExceptions: true,
        });
      } catch (_) {
        MyPadCore.fail('AI_PROVIDER', '模型服務連線失敗，請稍後重試。');
      }
      MyPadCore.requireTeacher(readBoard_(), session_(token));
      return MyPadCore.aiProviderResult(
        input.provider,
        result.getResponseCode(),
        result.getContentText(),
      );
    }
    const work = () => {
      const b = readBoard_(),
        version = b.version,
        props = PropertiesService.getScriptProperties();
      const value = MyPadCore.teacherAi(b, who, input, {
        id: MP_BOARD_CONTEXT?.id || '',
        endpoint: requireConfig_().MYPAD_WEB_APP_URL,
        hash: hash_,
        random: random_,
        get: (k) => JSON.parse(props.getProperty(k) || 'null'),
        set: (k, v) => (v ? props.setProperty(k, JSON.stringify(v)) : props.deleteProperty(k)),
      });
      if (b.version !== version) writeBoard_(b);
      return value;
    };
    return input?.action === 'status' ? work() : locked_(work);
  });
}

// /exec 的 JSON 入口只接受專用金鑰。先驗證再取得鎖，在鎖內重新檢查撤銷狀態。
function doPost(e) {
  // 外部請求依專用金鑰限制看板及動作。請保持與一般瀏覽器的教師 RPC 分開，避免外部工具讀取班級資料。
  const previous = MP_BOARD_CONTEXT;
  const response = rpc_(() => {
    const text = e?.postData?.contents;
    if (typeof text !== 'string' || text.length > 68000 || !/^application\/json\b/i.test(e.postData.type))
      MyPadCore.fail('AI_INPUT', '請傳送 JSON 格式的請求。');
    let body;
    try {
      body = JSON.parse(text);
    } catch (_) {
      MyPadCore.fail('AI_INPUT', '無法讀取 JSON。');
    }
    const props = PropertiesService.getScriptProperties();
    const verify = () =>
      MyPadCore.verifyAiKey(body?.key, (k) => JSON.parse(props.getProperty(k) || 'null'), hash_);
    verify();
    try {
      return locked_(() => {
        const { id, grant } = verify();
        const rate = 'ai:' + grant.source + ':' + Math.floor(Date.now() / 60000);
        const count = Number(cache_().get(rate) || 0);
        if (count >= 30) MyPadCore.fail('BUSY', '請降低請求頻率。');
        cache_().put(rate, String(count + 1), 65);
        MP_BOARD_CONTEXT = id ? registeredBoard_(id, false) : null;
        const b = readBoard_(),
          version = b.version;
        const value = MyPadCore.externalAi(b, grant, body, hash_);
        if (b.version !== version) writeBoard_(b);
        return value;
      });
    } finally {
      MP_BOARD_CONTEXT = previous;
    }
  });
  return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
