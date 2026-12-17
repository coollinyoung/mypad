/** 系統瀏覽器 OAuth + PKCE；只監聽 loopback，不在 Electron 內收取 Google 密碼。 */
import http from 'node:http';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
export const SCOPES=['openid','email','https://www.googleapis.com/auth/script.projects','https://www.googleapis.com/auth/script.deployments','https://www.googleapis.com/auth/drive.metadata.readonly'];
const equal=(a,b)=>{
  if(typeof a!=='string'||typeof b!=='string')return false;
  const left=Buffer.from(a),right=Buffer.from(b);
  return left.length===right.length&&timingSafeEqual(left,right);
};
export async function exchange(client,params,fetcher=fetch) {
  const r=await fetcher('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:client.client_id,client_secret:client.client_secret,...params}),signal:AbortSignal.timeout(30000)});
  const result=await r.json();
  if(!r.ok||!result.access_token) throw Error('Google 授權未完成或已撤銷，請重新登入。');
  return {...result,expiresAt:Date.now()+Number(result.expires_in || 3600)*1000};
}
export async function identity(token,fetcher=fetch) {
  const r=await fetcher('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(30000)});
  const value=await r.json();
  if(!r.ok||!value.sub||!value.email||value.email_verified!==true) throw Error('無法確認 Google 已驗證教師帳號。');
  return {sub:value.sub,email:value.email.toLowerCase(),name:value.name || value.email};
}
// 一次授權對應一個本機回呼接收器。成功、取消與逾時均須走收尾流程，避免舊回呼影響下一次登入。
export function authorize(client,open,{fetcher=fetch,timeoutMs=120000,signal}={}) {
  return new Promise((resolve,reject)=>{
    const state=randomBytes(32).toString('hex'), verifier=randomBytes(48).toString('base64url');
    const controller=new AbortController();
    const request=(url,options)=>fetcher(url,{...options,signal:AbortSignal.any([controller.signal,options.signal])});
    let consumed=false, settled=false, timer, redirect,expectedHost;
    const cancel=()=>finish(Error('已取消登入，原帳號與看板設定保留。'),null,true);
    const finish=(error,value,interrupt=false)=>{
      if(settled)return;
      settled=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
      controller.abort();
      server.close();
      if(interrupt)server.closeAllConnections();
      error?reject(error):resolve(value);
    };
    const server=http.createServer(async(req,res)=>{
      if(settled){res.end();return;}
      res.setHeader('Connection','close');
      res.setHeader('Content-Type','text/html; charset=utf-8'); res.setHeader('Cache-Control','no-store');
      res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
      if(req.headers.host!==expectedHost||req.method!=='GET'){res.writeHead(400);res.end('無效的登入回應。');return;}
      let u;try{u=new URL(req.url,redirect);}catch{res.writeHead(400);res.end('無效的登入網址。');return;}
      if(u.pathname!=='/oauth/callback'){res.writeHead(404);res.end();return;}
      if(consumed||!equal(u.searchParams.get('state'),state)){res.writeHead(400);res.end('登入請求不符，請回到安裝工具重試。');return;}
      consumed=true;
      if(u.searchParams.has('error')){res.end('您已取消 Google 授權，可回到安裝工具。');finish(Error('Google 授權已取消，尚未變更任何專案。'));return;}
      try {
        const code=u.searchParams.get('code'); if(!code||code.length>8192) throw Error('Google 回應缺少授權碼。');
        const tokens=await exchange(client,{code,code_verifier:verifier,redirect_uri:redirect,grant_type:'authorization_code'},request);
        if(settled)return;
        const granted=new Set(String(tokens.scope || '').split(' '));
        if(SCOPES.filter(s=>s.startsWith('https://')).some(s=>!granted.has(s))) throw Error('尚未允許部署所需權限，請回到工具重新登入並審閱授權。');
        const account=await identity(tokens.access_token,request);
        if(settled){res.end('登入等待已結束，請回到安裝工具重新登入。');return;}
        res.end('<!doctype html><meta charset="utf-8"><style>body{background:#edf3fa;font:20px system-ui;color:#17395d;padding:12vh 8vw}main{background:white;border-radius:28px;padding:50px;max-width:650px;margin:auto}h1{font-size:36px}</style><main><h1>已連接 Google</h1><p>請回到「MyPad 雲端安裝與更新工具」，接續安裝或更新。</p><p>此分頁可以關閉。</p></main>');
        finish(null,{tokens,account});
      }catch(error){
        if(settled)return;
        res.end('登入未完成，請回到安裝工具查看處理方式。');
        finish(error instanceof TypeError||error instanceof SyntaxError||['TimeoutError','AbortError'].includes(error.name)
          ?Error('無法完成 Google 連線，請檢查網路後重新登入。原帳號與看板設定保留。'):error);
      }
    });
    if(signal?.aborted){cancel();return;}
    signal?.addEventListener('abort',cancel,{once:true});
    timer=setTimeout(()=>finish(Error('登入等待逾時，原帳號與看板設定保留。請重新登入。'),null,true),timeoutMs);
    server.on('error',()=>finish(Error('無法開啟本機登入回跳，請關閉其他安裝工具後重試。')));
    server.listen(0,'127.0.0.1',async()=>{
      if(settled){server.close();return;}
      expectedHost='127.0.0.1:'+server.address().port;redirect='http://'+expectedHost+'/oauth/callback';
      const url='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:client.client_id,redirect_uri:redirect,response_type:'code',scope:SCOPES.join(' '),state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',access_type:'offline',prompt:'consent select_account'});
      try{await open(url);}catch{finish(Error('無法開啟系統瀏覽器，請檢查預設瀏覽器設定。'));}
    });
  });
}
