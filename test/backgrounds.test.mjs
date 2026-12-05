import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as core from '../src/core.js';
import {normalizeBackgroundTheme,appearanceTheme,backgroundStyle,PHOTO_BACKGROUNDS} from '../src/backgrounds.js';
import {shareSnapshot} from '../src/share-data.js';
import {harness} from './harness.mjs';
const teacher={sub:'teacher'},student={sub:'student'},error=code=>e=>e.code===code;
const input=(theme,revision=1,op='background-option-01')=>({title:'我的班級共學牆',description:'測試',backgroundId:null,baseRevision:revision,operationId:op,backgroundTheme:theme});
function setup(){const b=core.createBoard(teacher,'now');core.joinBoard(b,student,'now');return b;}
test('all preset categories save, synchronize to students and survive JSON reload',()=>{
 const b=setup(),themes=[{type:'solid',color:'#0a1b2c'},{type:'texture',preset:'grid'},{type:'gradient',preset:'ocean'},{type:'photo',preset:'alpine-lake'},{type:'default'}];
 for(const [i,theme]of themes.entries()){core.setBoardAppearance(b,teacher,input(theme,i+1,'background-option-'+i));const publicBoard=core.publicBoard(JSON.parse(JSON.stringify(b)),student);assert.deepEqual(publicBoard.appearance.theme,theme);assert.equal(publicBoard.appearance.background,null);assert.deepEqual(shareSnapshot(publicBoard).appearance.theme,theme);}
});
test('theme changes preserve content, require teacher permission, and respect appearance revision conflicts',()=>{
 const b=setup(),before=structuredClone(b);assert.throws(()=>core.setBoardAppearance(b,student,input({type:'solid',color:'#123456'})),error('FORBIDDEN'));assert.deepEqual(b,before);
 core.setBoardAppearance(b,teacher,input({type:'gradient',preset:'dusk'}));for(const k of ['sections','posts','members','locked','moderationRequired'])assert.deepEqual(b[k],before[k]);
 assert.throws(()=>core.setBoardAppearance(b,teacher,input({type:'texture',preset:'grid'},1,'background-stale-01')),error('APPEARANCE_CONFLICT'));
});
test('only hex colors and known preset IDs are accepted, never arbitrary CSS, URL or prototype properties',()=>{
 for(const theme of [null,{},[],{type:'__proto__',preset:'x'},{type:'constructor'},{type:'solid',color:'red'},{type:'solid',color:'#fff;url(https://evil.test)'},{type:'photo',preset:'https://evil.test'},{type:'gradient',preset:'linear-gradient(red,blue)'},{type:'texture',preset:'unknown'}]){
  assert.equal(normalizeBackgroundTheme(theme),null);const b=setup(),before=JSON.stringify(b);assert.throws(()=>core.setBoardAppearance(b,teacher,input(theme)),error('INVALID_INPUT'));assert.equal(JSON.stringify(b),before);
 }
 assert.deepEqual(normalizeBackgroundTheme({type:'solid',color:'#AABBCC',url:'https://evil.test'}),{type:'solid',color:'#aabbcc'});
 assert.equal(backgroundStyle({type:'photo',preset:'alpine-lake'},{'alpine-lake':'https://evil.test/image.jpg'}).backgroundImage,'');
});
test('retry signatures include theme; lost acknowledgements never overwrite a later choice',()=>{
 const b=setup(),first=input({type:'gradient',preset:'mint'});core.setBoardAppearance(b,teacher,first);core.setBoardAppearance(b,teacher,input({type:'solid',color:'#123456'},2,'background-later-01'));
 const before=JSON.stringify(b);assert.equal(core.setBoardAppearance(b,teacher,first).changed,false);assert.equal(JSON.stringify(b),before);
 assert.throws(()=>core.setBoardAppearance(b,teacher,{...first,backgroundTheme:{type:'photo',preset:'alpine-lake'}}),error('OPERATION_CONFLICT'));
});
test('existing uploaded backgrounds and pending old-client operations remain compatible',()=>{
 const b=setup(),asset={id:'a'.repeat(64),source:'background',ownerSub:'teacher',status:'ready',mime:'image/jpeg',size:20,name:'舊背景.jpg'};b.assets=[asset];
 const old={...input(undefined),backgroundId:asset.id};core.setBoardAppearance(b,teacher,old);assert.deepEqual(appearanceTheme(core.publicAppearance(b)),{type:'upload'});
 core.setBoardAppearance(b,teacher,input({type:'photo',preset:'forest-coast'},2,'background-preset01'));assert.equal(core.backgroundAsset(b),null);assert.equal(b.assets.length,1);assert.equal(core.setBoardAppearance(b,teacher,old).changed,false);
 core.setBoardAppearance(b,teacher,{...old,baseRevision:3,operationId:'background-old-again'});assert.equal(core.backgroundAsset(b).id,asset.id);assert.equal(b.backgroundTheme,undefined);
});
test('upload themes require a valid private asset and preset themes cannot retain one',()=>{
 const b=setup();for(const [theme,bg]of [[{type:'upload'},null],[{type:'default'},'a'.repeat(64)],[{type:'solid',color:'#ffffff'},'a'.repeat(64)]])assert.throws(()=>core.setBoardAppearance(b,teacher,{...input(theme),backgroundId:bg}),error('INVALID_INPUT'));
 assert.throws(()=>core.setBoardAppearance(b,teacher,{...input({type:'upload'}),backgroundId:'a'.repeat(64)}),error('INVALID_IMAGE'));
});
test('server persists a theme without uploading another file; a student receives it after cached reads',()=>{
 const h=harness();h.init();const token=h.session('student');h.ctx.joinClass(token,h.properties.get('MYPAD_JOIN_CODE'));const initial=h.ctx.getBoard(token).value;h.session('teacher');const count=h.files.size,first=input({type:'texture',preset:'linen'});
 h.failAfterWrite();assert.equal(h.ctx.setBoardAppearance(token,first).ok,false);assert.equal(h.ctx.setBoardAppearance(token,first).ok,true);assert.equal(h.files.size,count);h.session('student');const result=h.ctx.getBoard(token,initial.version);assert.equal(result.ok,true);assert.equal(result.value.appearance.theme.preset,'linen');assert.equal(result.value.appearance.background,null);assert.equal(h.ctx.setBoardAppearance(token,input({type:'default'},2,'student-bg-test01')).error.code,'FORBIDDEN');
 const stored=JSON.parse(h.files.get(h.properties.get('MYPAD_DATA_ID')));assert.deepEqual(stored.backgroundTheme,{type:'texture',preset:'linen'});
});
test('photo assets are bundled locally, and switching type completely resets previous CSS properties',()=>{
 for(const p of PHOTO_BACKGROUNDS){const data=readFileSync(new URL('../src/assets/backgrounds/'+p.id+'.jpg',import.meta.url));assert.equal(data[0],255);assert.equal(data[1],216);assert.ok(data.length<500000);}
 const photo=backgroundStyle({type:'photo',preset:'alpine-lake'},{'alpine-lake':'data:image/jpeg;base64,YQ=='});assert.match(photo.backgroundImage,/data:image\/jpeg/);
 const texture=backgroundStyle({type:'texture',preset:'grid'});assert.equal(texture.backgroundRepeat,'repeat');assert.equal(texture.backgroundSize,'28px 28px');
 const style={...texture,...backgroundStyle({type:'solid',color:'#000000'})};assert.equal(style.backgroundImage,'none');assert.equal(style.backgroundSize,'cover');Object.assign(style,backgroundStyle({type:'default'}));assert.ok(Object.values(style).every(v=>v===''));
});
