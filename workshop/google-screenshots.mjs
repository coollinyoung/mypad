// 原始 Google UI 截圖保持不變。裁切取景與編號以 SVG 疊圖呈現，
// 不改寫 Google 按鈕文字；viewBox 僅聚焦本頁需要操作的區域。
export const googleScreenshots = {
  4: {file:'google-editor.png',size:[1707,960],view:[0,0,1130,530],pins:[
    [1,460,31,500,46],[2,167,159,210,34],[3,379,83,34,34]
  ]},
  5: {file:'google-add-file.png',size:[1707,960],view:[20,55,780,438],pins:[
    [1,267,83,35,36],[2,311,179,122,48],[3,159,191,185,35]
  ]},
  6: {file:'google-manifest-setting.png',size:[1707,960],view:[0,65,930,523],pins:[
    [1,30,293,44,43],[2,306,427,402,40],[3,29,131,40,39]
  ]},
  7: {file:'google-deploy-form.png',size:[1707,960],view:[472,180,765,604],pins:[
    [1,650,260,37,38],[2,952,470,534,60],[3,952,566,534,60]
  ]},
  8: {file:'google-identity-check.png',size:[1014,851],view:[85,253,844,402],pins:[
    [1,261,477,285,39],[2,710,458,360,58],[3,846,597,95,44]
  ]}
};

const own='實際操作截圖 · 2026.12.06 · 專案與信箱僅供定位';
const sourceNylas=['Nylas：Google Auth 設定實圖','https://developer.nylas.com/docs/provider-guides/google/create-google-app/'];
const sourceMake=['Make：測試使用者實圖','https://help.make.com/connect-to-google-services-using-a-custom-oauth-client'];
const sourceCapgo=['Capgo：新增使用者側欄實圖','https://capgo.app/docs/plugins/social-login/google/general/'];
const sourceGoogle=['Google Codelabs：發布確認實圖','https://codelabs.developers.google.com/codelabs/gpay-api-vibe-code-mcp-servers'];
const shot=(file,view,pins,caption=own,size=[1014,851],source=null)=>({file,size,view,pins,caption,source});
Object.assign(googleScreenshots,{
 10:[
  shot('google-project-picker.png',[107,198,800,576],[[1,805,222,88,38]]),
  shot('google-new-project.png',[0,280,690,430],[[2,296,433,550,55],[2,66,671,76,38]]),
  shot('google-project-picker.png',[107,198,800,350],[[3,461,417,610,36]])
 ],
 11:[
  shot('google-brand.png',[270,270,570,300],[[1,552,419,515,40]],'實際品牌設定 · 首次建立的欄位順序略有不同'),
  shot('google-brand.png',[270,270,570,300],[[2,552,502,515,40]]),
  shot('google-brand-contact.png',[270,572,570,266],[[3,551,742,514,44]])
 ],
 12:[
  shot('google-reference-audience.png',[540,360,1250,895],[[1,800,743,300,65]],'Nylas 文件實際截圖 · External＝外部',[2172,1268],sourceNylas),
  shot('google-reference-audience.png',[560,690,1230,565],[[2,717,1180,116,66]],'Nylas 文件實際截圖 · Next＝下一步',[2172,1268],sourceNylas),
  shot('google-audience.png',[270,290,570,340],[[3,332,545,90,35]],'完成後的實際畫面 · 確認「外部」，不要按「設為內部」')
 ],
 13:[
  shot('google-scopes.png',[270,265,670,475],[[1,371,535,160,40]]),
  shot('google-scopes-manual.png',[263,550,738,297],[[2,629,694,688,61],[2,314,823,75,36]]),
  shot('google-scopes-save.png',[270,400,680,442],[[3,323,813,75,37]])
 ],
 15:[
  shot('google-client-type.png',[270,270,560,480],[[1,547,438,505,40]]),
  shot('google-client-redirect.png',[275,435,530,267],[[2,530,598,467,40]]),
  shot('google-client-redirect.png',[275,505,560,337],[[3,323,811,78,39]],'實際未填寫表單 · 填妥後「建立」才會啟用')
 ],
 17:[
  shot('google-reference-test-list.png',[410,800,860,398],[[1,532,948,190,55]],'Make 文件實際截圖 · Add users＝新增使用者',[1272,1198],sourceMake),
  shot('google-reference-test-user.png',[22,355,1100,259],[[2,559,423,1025,72]],'Capgo 文件實際截圖 · 新版底部按鈕稱「儲存」',[1460,614],sourceCapgo),
  shot('google-reference-test-user.png',[22,355,1100,259],[[3,98,563,102,67]],'Capgo 文件實際截圖 · ADD＝新增；新版為「儲存」',[1460,614],sourceCapgo)
 ],
 18:[
  shot('google-brand-urls.png',[270,295,570,500],[[1,550,470,516,200]]),
  shot('google-official-publish.png',[270,110,574,386],[[2,344,222,104,30],[2,792,466,78,34]],'Google Codelabs 實際截圖 · Publish app／Confirm',[844,496],sourceGoogle),
  shot('google-audience.png',[270,275,570,355],[[3,335,391,85,36]],'正式發布後實際畫面 · 不要再按「返回測試狀態」')
 ],
 20:[
  shot('google-key-menu.png',[265,220,580,250],[[1,438,286,244,43]]),
  shot('google-key-websites.png',[275,260,520,460],[[2,348,394,111,39]]),
  shot('google-key-save.png',[275,450,540,295],[[3,333,515,78,39],[3,490,654,320,95]])
 ],
 21:[
  shot('google-key-api.png',[275,645,370,183],[[1,459,682,326,40]]),
  shot('google-key-save.png',[275,490,550,350],[[2,322,794,80,36]]),
  shot('google-key-api.png',[285,280,520,130],[[3,699,348,112,39]],'僅示出「顯示金鑰」位置 · 未揭露任何金鑰值')
 ],
 23:[
  shot('google-add-file.png',[40,65,760,260],[[1,315,130,123,48]],own,[1707,960]),
  shot('google-editor.png',[40,65,760,360],[[2,379,83,35,34]],'實際編輯器定位 · 請貼到您新增的 Setup.gs',[1707,960]),
  shot('google-editor.png',[325,55,650,200],[[3,617,83,155,35],[3,446,83,65,35]],'工具列實圖 · 請改選 runMyPadSetup 後才按執行',[1707,960])
 ],
 24:[
  shot('google-drive-folders.png',[250,180,725,300],[[1,557,220,560,42]]),
  shot('google-drive-folders.png',[250,295,720,190],[[2,508,415,415,40]]),
  shot('google-drive-board.png',[250,185,720,260],[[3,383,366,163,40]])
 ],
 25:shot('google-editor.png',[35,60,440,225],[[1,172,129,200,32],[2,172,160,200,32],[3,172,192,200,32]],'清理完成的實際檔案清單 · 標示的三個檔案都要保留',[1707,960]),
 26:[
  shot('google-manage-deploy.png',[126,186,761,600],[[1,814,266,40,40]]),
  shot('google-deploy-version.png',[335,280,515,300],[[2,592,391,500,46]]),
  shot('google-edit-deploy.png',[126,186,761,600],[[3,833,756,78,38]],'實際按鈕位置 · 先選「建立新版本」，再按部署')
 ]
});

export function captureSources(number){
 const shots=googleScreenshots[number];return [...new Map((Array.isArray(shots)?shots:[shots]).filter(Boolean).filter(s=>s.source).map(s=>[s.source[1],s.source])).values()];
}

export function captureCaption(spec){return spec.caption||own;}

let captureId=0;
export function realGoogleFigure(spec,title){
  const [width,height]=spec.size,[x,y,w,h]=spec.view;
  const safe=String(title).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
  const radius=Math.max(13,w/43),stroke=Math.max(2,w/320);
  const pins=spec.pins.map(([n,cx,cy,bw,bh])=>{
    const px=Math.max(x+radius+3,cx-bw/2),py=Math.max(y+radius+3,cy-bh/2);
    return `<g class="capture-mark"><rect x="${cx-bw/2}" y="${cy-bh/2}" width="${bw}" height="${bh}" rx="5" fill="none" stroke="#225fd4" stroke-width="${stroke}"/><circle cx="${px}" cy="${py}" r="${radius}" fill="#225fd4" stroke="#fff" stroke-width="${stroke}"/><text x="${px}" y="${py+radius*.36}" text-anchor="middle" fill="white" font-family="Arial,sans-serif" font-weight="700" font-size="${radius*1.18}">${n}</text></g>`;
  }).join('');
  const id='capture-crop-'+(++captureId);
  return `<svg class="real-google-shot" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="${safe}：Google 實際操作截圖，藍色編號對應右側步驟"><defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})"><image width="${width}" height="${height}" data-tutorial-svg-asset="${spec.file}"/>${pins}</g></svg>`;
}

export function captureGallery(number,title){
 const specs=googleScreenshots[number],items=Array.isArray(specs)?specs:[specs];
 const esc=s=>String(s).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
 return `<div class="capture-gallery" data-capture-gallery>${items.map((s,i)=>`<button class="install-figure capture-pane" data-capture-pane="${i}" data-zoom-title="${esc(title)}" data-capture-caption="${esc(captureCaption(s))}" ${i?'hidden':''} aria-label="放大步驟 ${i+1} 的實際畫面">${realGoogleFigure(s,title)}<span class="zoom-label">點圖放大</span></button>`).join('')}${items.length>1?`<div class="capture-selector" aria-label="切換操作截圖">${items.map((s,i)=>`<button data-capture-select="${i}" aria-pressed="${i===0}"><span>${i+1}</span>步驟 ${i+1}</button>`).join('')}<span class="capture-hint">依序點選看實圖</span></div>`:''}<p class="figure-note" data-capture-note>${esc(captureCaption(items[0]))}</p></div>`;
}
