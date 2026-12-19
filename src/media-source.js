/*! MP4Box.js
Copyright (c) 2012. Telecom ParisTech/TSI/MM/GPAC Cyril Concolato
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:
    * Redistributions of source code must retain the above copyright
      notice, this list of conditions and the following disclaimer.
    * Redistributions in binary form must reproduce the above copyright
      notice, this list of conditions and the following disclaimer in the
      documentation and/or other materials provided with the distribution.
    * Neither the name of the copyright holder nor the
      names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
/** 從有權限的 RPC 依序取得 4 MiB。使用 MP4Box 重新分段，不修改 Drive 的原檔。 */
import { createFile } from 'mp4box';
import { CHUNK_BYTES } from './transfer-client.js';
import { mediaType } from './media-policy.js';
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function stream({api,token,post,asset,media,error,progress,active}){
  let ended=false, url, parser;
  const live=()=>!ended&&active();
  const stop=()=>{ended=true;parser?.stop();if(url)URL.revokeObjectURL(url)};
  const video=mediaType(asset)==='video/mp4';
  const Media=window.MediaSource||window.ManagedMediaSource;
  const read=async offset=>{
    for(let n=0;live();n++){
      try{
        const r=await api('getAttachmentChunk',token,post.id,asset.id,offset,'play');
        const data=Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0));
        if(r.offset!==offset||r.size!==asset.size||data.length!==Math.min(CHUNK_BYTES,asset.size-offset))throw Error('影音資料不完整。');
        return data;
      }catch(e){if(n>=2||['FORBIDDEN','LOGIN_REQUIRED'].includes(e.code))throw e;await wait(400*(n+1))}
    }
    throw Error('已停止播放');
  };
  async function fallback(){
    // 不支援 MSE 的瀏覽器以 Blob 分塊暫存，每段皆須通過會員與貼文檢查。
    const parts=[];
    for(let offset=0;offset<asset.size&&live();offset+=CHUNK_BYTES){
      parts.push(new Blob([await read(offset)]));
      progress('瀏覽器正在準備影音 '+Math.min(100,Math.floor(parts.length*CHUNK_BYTES*100/asset.size))+'%');
    }
    if(!live())return;
    media.src=url=URL.createObjectURL(new Blob(parts,{type:mediaType(asset)}));
    media.play().catch(()=>{});
  }
  const fail=e=>{if(live())error(e)};
  if(!Media||(!video&&!Media.isTypeSupported('audio/mpeg'))){
    fallback().catch(fail);return stop;
  }
  const ms=new Media(),tracks=new Map();
  media.disableRemotePlayback=true;
  media.src=url=URL.createObjectURL(ms);
  const idle=async sb=>{while(live()&&sb.updating)await wait(25)};
  // 同一軌逐片附加，控制預讀範圍，讓已播放的片段能被瀏覽器回收。
  const drain=async()=>{
    for(const {sb,queue} of tracks.values()){
      while(queue.length&&live()){
        await idle(sb);
        if(!live())return;
        if(sb.buffered.length&&sb.buffered.start(0)<media.currentTime-90){
          sb.remove(0,media.currentTime-40);await idle(sb);
        }
        sb.appendBuffer(queue.shift());
      }
      await idle(sb);
    }
  };
  ms.addEventListener('sourceopen',async()=>{
    try{
      let ready=!video, pendingSeek=null, parseError;
      if(video){
        parser=createFile();
        parser.onError=()=>{parseError=Error('無法解讀影片，請使用 H.264／AAC MP4。')};
        parser.onReady=info=>{
          const selected=[info.videoTracks[0],info.audioTracks[0]].filter(Boolean);
          if(!selected.length)throw Error('找不到可播放的影音軌道。');
          if(info.duration&&info.timescale)ms.duration=info.duration/info.timescale;
          for(const track of selected){
            const mime=(track.video?'video':'audio')+'/mp4; codecs="'+track.codec+'"';
            if(!Media.isTypeSupported(mime))throw Error('此瀏覽器不支援影片編碼，建議使用 H.264／AAC。');
            tracks.set(track.id,{sb:ms.addSourceBuffer(mime),queue:[]});
            parser.setSegmentOptions(track.id,null,{nbSamples:60,rapAlignement:false});
          }
          for(const part of parser.initializeSegmentation('per-track'))tracks.get(part.id).queue.push(part.buffer);
          ready=true;parser.start();
        };
        parser.onSegment=(id,_,buf,next)=>{tracks.get(id).queue.push(buf);parser.releaseUsedSamples(id,next)};
        media.onseeking=()=>{
          if(!ready)return;
          const b=media.buffered,t=media.currentTime;
          for(let i=0;i<b.length;i++)if(b.start(i)<=t&&t<b.end(i))return;
          pendingSeek=t;
        };
      }else tracks.set(0,{sb:ms.addSourceBuffer('audio/mpeg'),queue:[]});
      let offset=0;
      while(live()&&offset<asset.size){
        if(pendingSeek!=null){
          const pos=parser.seek(pendingSeek,true);pendingSeek=null;
          offset=Math.floor(pos.offset/CHUNK_BYTES)*CHUNK_BYTES;
        }
        const b=media.buffered;
        if(b.length&&b.end(b.length-1)>media.currentTime+55&&b.start(b.length-1)<=media.currentTime){await wait(250);continue}
        const bytes=await read(offset);
        if(!live())return;
        let next=offset+bytes.length;
        if(video){
          bytes.buffer.fileStart=offset;
          const hint=parser.appendBuffer(bytes.buffer);
          if(parseError)throw parseError;
          // moov 在檔尾時先取得索引，再回到第一個媒體區段。
          if(Number.isFinite(hint)&&hint<asset.size&&(hint<offset||hint>=next))next=Math.floor(hint/CHUNK_BYTES)*CHUNK_BYTES;
        }else tracks.get(0).queue.push(bytes);
        offset=next;await drain();
      }
      if(!live())return;
      parser?.flush();await drain();
      if(!ready||parseError)throw parseError||Error('找不到可播放的影片索引。');
      if(live()&&ms.readyState==='open')ms.endOfStream();
    }catch(e){fail(e)}
  },{once:true});
  return stop;
}
