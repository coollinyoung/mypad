import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import * as core from '../src/core.js';
import * as cloud from '../src/word-cloud.js';
import {layoutCloud,wordCloudURL} from '../src/word-cloud-layout.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher',name:'老師'},student={sub:'student',name:'學生'},other={sub:'other',name:'同學'},id=n=>n.toString(16).padStart(64,'0'),err=code=>e=>e.code===code;
function setup(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');core.joinBoard(b,other,'now');cloud.createWordCloud(b,teacher,{operationId:id(1),title:'今天的收穫'},'now');return b;}
const answer=(n,words,baseRevision=0)=>({activityId:id(1),operationId:id(n),words,baseRevision});
test('legacy boards start without activities; only teachers create and toggle them',()=>{
 const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');assert.deepEqual(core.publicBoard(b,student).wordClouds,[]);
 assert.throws(()=>cloud.createWordCloud(b,student,{operationId:id(1),title:'x'}),err('FORBIDDEN'));
 cloud.createWordCloud(b,teacher,{operationId:id(1),title:'x'});assert.throws(()=>cloud.setWordCloudOpen(b,student,{activityId:id(1),operationId:id(2),open:false,baseRevision:1}),err('FORBIDDEN'));
 assert.equal(cloud.publicWordCloud(b,student,id(1)).open,true);
});
test('word validation counts Unicode characters, normalizes spaces/fullwidth/case and prevents self-duplication',()=>{
 assert.deepEqual(cloud.normalizeCloudWords([' ＡＩ ','ai','合作  學習']),['AI','合作 學習']);
 assert.equal(cloud.normalizeCloudWords(['😀'.repeat(20)])[0].length,40);
 for(const words of [[],[''],['a','b','c','d'],['字'.repeat(21)],[1],['a\u202eb']])assert.throws(()=>cloud.normalizeCloudWords(words),err('INVALID_INPUT'));
});
test('answers aggregate per person and editing replaces previous counts without exposing respondents',()=>{
 const b=setup();cloud.submitWordCloud(b,student,answer(2,['合作','AI','ai']),'one');cloud.submitWordCloud(b,other,answer(3,['合作','創意']),'two');
 let view=cloud.publicWordCloud(b,student,id(1));assert.equal(view.participants,2);assert.equal(view.terms.find(t=>t.text==='合作').count,2);assert.equal(view.terms.find(t=>t.text==='AI').count,1);
 cloud.submitWordCloud(b,student,answer(4,['創意'],1),'three');view=cloud.publicWordCloud(b,student,id(1));assert.equal(view.terms.find(t=>t.text==='創意').count,2);assert.equal(view.terms.some(t=>t.text==='AI'),false);assert.deepEqual(view.myWords,['創意']);assert.equal(view.myRevision,2);assert.equal(view.answers,undefined);assert.equal(view.operations,undefined);assert.equal(view.sub,undefined);
 assert.equal(core.publicBoard(b,other).wordClouds[0].answers,undefined);assert.deepEqual(cloud.publicWordCloud(b,teacher,id(1)).myWords,[]);
});
test('retries and optimistic concurrency do not duplicate participants or overwrite another edit',()=>{
 const b=setup(),input=answer(2,['合作']);cloud.submitWordCloud(b,student,input,'now');const version=b.version;
 assert.equal(cloud.submitWordCloud(b,student,input,'later').changed,false);assert.equal(b.version,version);
 assert.throws(()=>cloud.submitWordCloud(b,student,{...input,words:['改動']},'now'),err('OPERATION_CONFLICT'));
 assert.throws(()=>cloud.submitWordCloud(b,student,answer(3,['改動']),'now'),err('CLOUD_CONFLICT'));
 assert.equal(cloud.createWordCloud(b,teacher,{operationId:id(1),title:'今天的收穫'}).changed,false);
 assert.throws(()=>cloud.createWordCloud(b,teacher,{operationId:id(1),title:'不同'}),err('OPERATION_CONFLICT'));
});
test('closing preserves results and allows acknowledged retries; reopening permits new answers',()=>{
 const b=setup(),input=answer(2,['合作']);cloud.submitWordCloud(b,student,input,'now');const change={activityId:id(1),operationId:id(3),open:false,baseRevision:1};
 cloud.setWordCloudOpen(b,teacher,change);assert.equal(cloud.setWordCloudOpen(b,teacher,change).changed,false);assert.equal(cloud.submitWordCloud(b,student,input).changed,false);
 assert.throws(()=>cloud.submitWordCloud(b,other,answer(4,['創意'])),err('CLOUD_CLOSED'));
 assert.throws(()=>cloud.setWordCloudOpen(b,teacher,{...change,operationId:id(5),open:true}),err('CLOUD_CONFLICT'));
 cloud.setWordCloudOpen(b,teacher,{...change,operationId:id(6),baseRevision:2,open:true});cloud.submitWordCloud(b,other,answer(7,['創意']));assert.equal(cloud.publicWordCloud(b,teacher,id(1)).participants,2);
});
test('membership is checked before reads, writes, or retries; client-supplied identity cannot impersonate a member',()=>{
 const b=setup();cloud.submitWordCloud(b,student,{...answer(2,['合作']),sub:'teacher'},'now');assert.equal(b.wordClouds[0].answers[0].sub,'student');
 b.members.find(m=>m.sub==='student').status='removed';for(const who of [student,{sub:'outsider'}]){assert.throws(()=>cloud.publicWordCloud(b,who,id(1)),err('JOIN_REQUIRED'));assert.throws(()=>cloud.submitWordCloud(b,who,answer(2,['合作'])),err('JOIN_REQUIRED'));}
});
test('250 students plus the teacher can each contribute once; response size stays bounded',()=>{
 const b=core.createBoard(teacher,'now');cloud.createWordCloud(b,teacher,{operationId:id(1),title:'全班'});
 for(let n=0;n<250;n++){const who={sub:'s'+n,name:'學生'};core.joinBoard(b,who,'now');cloud.submitWordCloud(b,who,answer(n+2,['合作','創意','好奇']),'now');}
 cloud.submitWordCloud(b,teacher,answer(300,['合作']),'now');const view=cloud.publicWordCloud(b,teacher,id(1));assert.equal(view.participants,251);assert.equal(view.terms[0].count,251);assert.ok(JSON.stringify(b).length<4000000);
});
test('activity count and identifiers have enforced limits',()=>{
 const b=setup();for(let n=2;n<=50;n++)cloud.createWordCloud(b,teacher,{operationId:id(n),title:'題目 '+n});assert.throws(()=>cloud.createWordCloud(b,teacher,{operationId:id(51),title:'超額'}),err('PROTOTYPE_LIMIT'));
 assert.throws(()=>cloud.createWordCloud(b,teacher,{operationId:'bad',title:'x'}),err('INVALID_INPUT'));assert.throws(()=>cloud.publicWordCloud(b,student,id(200)),err('NOT_FOUND'));
});
test('real bundled RPC persists privately, invalidates sync cache, and recovers a lost save acknowledgement',()=>{
 const h=harness();h.init();let token=h.session('teacher');const created=h.ctx.createWordCloud(token,{operationId:id(1),title:'測試文字雲'});assert.equal(created.ok,true);assert.equal(created.value.saved,true);
 token=h.session();const joinCode=h.ctx.getJoinCode?.(token);const b=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')));core.joinBoard(b,student,'now');h.files.set(h.properties.get('MYPAD_DATA_ID'),JSON.stringify(b));h.cache.delete('board:sync');
 const input=answer(2,['合作']);h.failAfterWrite();assert.equal(h.ctx.submitWordCloud(token,input).ok,false);assert.equal(h.ctx.submitWordCloud(token,input).ok,true);
 const result=h.ctx.getWordCloud(token,id(1));assert.equal(result.ok,true);assert.equal(result.value.participants,1);assert.deepEqual(Array.from(result.value.myWords),['合作']);assert.equal(h.ctx.getWordCloud(token,id(1),result.value.revision).value.notModified,true);
 assert.equal(JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID'))).wordClouds[0].answers.length,1);
 token=h.session('outsider');assert.equal(h.ctx.getWordCloud(token,id(1)).ok,false);assert.equal(h.ctx.submitWordCloud(token,input).ok,false);
});
test('QR deep links contain only the activity ID and are validated before HTML injection',()=>{
 const url=wordCloudURL('https://script.google.com/macros/s/TEST/exec?old=secret#login=secret',id(1));assert.equal(url,'https://script.google.com/macros/s/TEST/exec?wordcloud='+id(1));
 const qr=QRCode.create(url,{errorCorrectionLevel:'M'}),side=qr.modules.size,scale=6,margin=4,size=(side+margin*2)*scale,data=new Uint8ClampedArray(size*size*4).fill(255);
 for(let y=0;y<side;y++)for(let x=0;x<side;x++)if(qr.modules.get(y,x))for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){const n=(((y+margin)*scale+dy)*size+(x+margin)*scale+dx)*4;data[n]=data[n+1]=data[n+2]=0;}
 assert.equal(jsQR(data,size,size).data,url);const h=harness();assert.ok(h.ctx.doGet({parameter:{wordcloud:id(1)}}).text.includes('<body data-wordcloud="'+id(1)+'">'));assert.ok(h.ctx.doGet({parameter:{wordcloud:'"><script>bad</script>'}}).text.includes('<body>'));
});
test('cloud placement is deterministic, bounded, nonoverlapping and weighted by frequency',()=>{
 const terms=Array.from({length:100},(_,i)=>({text:'想法'+i,count:101-i})),measure=(text,size)=>[...text].length*size,layout=layoutCloud(terms,measure);
 assert.deepEqual(layout,layoutCloud(terms,measure));assert.ok(layout.placed.length>15);assert.equal(layout.placed[0].count,101);
 for(const [i,a]of layout.placed.entries()){assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1000&&a.y+a.h<=560);for(const b of layout.placed.slice(i+1))assert.ok(!(a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y));}
 assert.equal(layout.placed.length+layout.omitted,100);assert.deepEqual(layoutCloud([],measure).placed,[]);
});
