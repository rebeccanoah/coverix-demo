import {layouts} from './layouts.mjs';
const $=s=>document.querySelector(s);
const root=$('#app'), dialog=$('#dialog');
const coverFonts=["Noto Sans SC","Ma Shan Zheng","Noto Serif SC"];
const dims=['Colour','Typography','Composition','Mood','Image treatment'];
const presets=[['Warm tones','Purple colour','Vivid accent'],['Large title','Bold type','Editorial serif'],['Centered portrait','Left subject','Right subject','Top title','Collage'],['Playful','Cozy','Quiet'],['Soft light','Film grain','High contrast']];
const sizes=[['Rednote',1080,1440],['TikTok',1080,1920],['Bilibili',1146,717],['WeChat Article',900,383]];
const names=['Headline-led','Warm collage','Editorial'];
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const clone=x=>structuredClone(x);
const state={refs:[],groups:presets.map((tags,i)=>({dimension:dims[i],tags})),tags:[],weights:[40,90,90,70,35],title:'',photo:'',dirs:[],selected:0,layer:'title',tool:'Text',history:[],redo:[],outputs:[0,1,2],sync:true,overrides:{},example:true,notes:'',preferences:[],ai:'',draft:null};
let epoch=0, progressTimer;
const pages=['home','references','breakdown','recipe','generating','directions','edit','export','complete','projects','kits','kit','setup-kit','setup-template','setup-canvas'];
const descriptions={references:['Choose reference covers','Upload 1–3 covers whose visual style you would like to explore.'],breakdown:['Understand the visual style','Review the suggested features and choose what to bring into your own cover.'],recipe:['Build your style recipe','Fine-tune the features you selected and preview how they influence your cover.'],generating:['Creating your cover directions','Your style recipe is being translated into three editable design directions.'],directions:['Choose your favourite direction','Pick one of three designs. Every cover stays editable.'],edit:['Fine-tune your cover','Edit text, images and layout to make it your own.'],export:['Adapt & export your cover','Create platform-specific sizes while keeping your visual style consistent.'],complete:['Your covers are ready','A single style, adapted for wherever you publish.']};
const btn=(label,action,primary=false,disabled=false)=>'<button type="button" data-action="'+action+'" class="'+(primary?'primary':'')+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const card=(body)=>'<section class="card">'+body+'</section>';
const field=(label,body)=>'<label class="field">'+label+body+'</label>';
const chip=(text,name,value,checked=false)=>'<label class="chip"><input type="checkbox" name="'+name+'" value="'+esc(value)+'" '+(checked?'checked':'')+'>'+esc(text)+'</label>';
const preview=(kind,id=0)=>'<div class="preview"><canvas data-kind="'+kind+'" data-id="'+id+'" aria-label="Cover preview"></canvas></div>';
const cover=()=>state.dirs[state.selected];
const go=p=>{if(location.hash==='#'+p)render();else location.hash='#'+p};
const block=()=>'<p class="error" id="error" role="status"></p>';
const footer=(back,next)=>'<footer>'+back+'<div class="row">'+next+'</div></footer>';
const hasPhoto=()=>state.photo||'';
const posters=['1722','1723','1724','1725','1726','1727'].map(id=>'poster-'+id+'.png');
const kyotoLayers=[{"id":"figma-339","name":"Paper base","kind":"image","src":"layer-339.png","x":0,"y":0,"w":1,"h":1,"locked":false,"visible":true,"exact":true,"editableColour":"#efe3d3"},{"id":"figma-340","name":"Paper texture","kind":"image","src":"layer-340.png","x":0,"y":0,"w":1,"h":1,"locked":false,"visible":true,"exact":true},{"id":"figma-344","name":"Kyoto street and cherry blossoms","kind":"image","src":"layer-344.png","x":0.179924237286603,"y":0.05965908898247613,"w":0.820075762713397,"h":0.758522711859809,"locked":false,"visible":true,"exact":true},{"id":"figma-348","name":"Portrait","kind":"image","src":"layer-348.png","x":0.257575762713397,"y":0.2855113559299045,"w":0.445075762713397,"h":0.53125,"locked":false,"visible":true,"exact":true},{"id":"figma-352","name":"Purple torn paper","kind":"image","src":"layer-352.png","x":0,"y":0,"w":1,"h":1,"locked":false,"visible":true,"exact":true,"editableColour":"#482652"},{"id":"figma-354","name":"Torn paper texture","kind":"image","src":"layer-354.png","x":0,"y":0.6931818220350477,"w":1,"h":0.30681817796495225,"locked":false,"visible":true,"exact":true},{"id":"figma-358","name":"Polaroid inset","kind":"image","src":"layer-358.png","x":0,"y":0.539772711859809,"w":0.3219696892632378,"h":0.3721591101752387,"locked":false,"visible":true,"exact":true},{"id":"figma-362","name":"Cream quote paper","kind":"image","src":"layer-362.png","x":0,"y":0,"w":1,"h":1,"locked":false,"visible":true,"exact":true,"editableColour":"#f6dfbc"},{"id":"figma-364","name":"Quote paper texture","kind":"image","src":"layer-364.png","x":0.01325757591812699,"y":0.383522711859809,"w":0.4318181920934607,"h":0.1292613665262858,"locked":false,"visible":true,"exact":true},{"id":"figma-368","name":"WANDER","kind":"image","src":"layer-368.png","x":0.022727272245619032,"y":0.013494318061404758,"w":0.7774621469003183,"h":0.20241476694742838,"locked":false,"visible":true,"exact":true,"editableColour":"#301a31"},{"id":"figma-372","name":"MORE","kind":"image","src":"layer-372.png","x":0.011363636122809516,"y":0.21377841101752387,"w":0.47537881356698497,"h":0.16619317796495225,"locked":false,"visible":true,"exact":true,"editableColour":"#a175a9"},{"id":"figma-376","name":"A little escape","kind":"image","src":"layer-376.png","x":0.018939394421047636,"y":0.383522711859809,"w":0.4261363559299045,"h":0.12784091101752387,"locked":false,"visible":true,"exact":true,"editableColour":"#5f356a"},{"id":"figma-380","name":"KYOTO","kind":"image","src":"layer-380.png","x":0.3314394067834925,"y":0.765625,"w":0.6676136158130787,"h":0.21803976694742838,"locked":false,"visible":true,"exact":true,"editableColour":"#f6dfbc"}];
function posterLayers(){
 const layers=clone(kyotoLayers);
 if(state.backgroundArt)layers.splice(1,2,{id:'uploaded-background',name:'Background image',kind:'image',src:state.backgroundArt,x:0,y:0,w:1,h:1,visible:true,locked:false,clean:true});
 const portrait=layers.find(l=>l.id==='figma-348');
 if(state.photo){portrait.src=state.photo;portrait.exact=false;portrait.contain=true}
 else portrait.visible=false;
 return layers;
}
function makePosterAlternative(i,round){
 const layers=posterLayers();
 const portrait=layers.find(l=>l.id==='figma-348');
 portrait.x=i===1?.5:.08;portrait.y=i===1?.27:.32;
 const inset=layers.find(l=>l.id==='figma-358');
 inset.x=i===1?.03:.65;
 return layers;
}
const illustrationLimit=3;
const uploadNames={};
const illustrations=values=>[values.photo,...(values.extraIllustrations||[])].filter(Boolean);
const illustrationLayers=(sources,prefix,x,y,w,h)=>sources.map((src,i)=>({id:prefix+i,name:uploadNames[src]||'Illustration '+(i+1),kind:'image',src,x:x+i*.17,y:y-i*.08,w,h,contain:true,visible:true,locked:false,illustration:true}));
function makeCover(i,round=0){
 if(state.example&&state.posterDemo){
  if(state.backgroundArt||state.photo!=='task-portrait.png')return {variant:i,round,layered:true,layers:i===0?posterLayers():makePosterAlternative(i,round)};
  const offset=state.tags.includes('Collage')?1:state.tags.includes('Editorial serif')?2:0;
  return {variant:i,round,layers:[{id:'background',name:'Cover artwork',kind:'image',src:i===0&&round%2===0?'kyoto-clear.png':posters[(i+offset+round*3)%posters.length],x:0,y:0,w:1,h:1,visible:true,locked:false,tone:0,poster:true}]};
 }
 const rank=i===0&&state.tags.includes('Collage')?1:i===1&&state.tags.includes('Collage')?0:i;
 const [colour,type,composition,mood,treatment]=state.weights.map(n=>n/100);
 const accent=colour>.2&&state.tags.includes('Purple colour')?'#d5a8f3':colour>.2&&state.tags.includes('Warm tones')?'#fff0b2':'#f8f4ff';
 const base=state.backgroundArt||state.kitArt||(['day.jpg','blossom.jpg','picnic.jpg'][(rank+round)%3]);
 const centred=rank===2||(composition>.55&&state.tags.includes('Centered portrait'));
 return {variant:rank,round,layers:[
  {id:'background',name:'Background',kind:'image',src:base,x:0,y:0,w:1,h:1,visible:true,locked:false,tone:0,clean:!!state.backgroundArt,contrast:state.tags.includes('High contrast')?1+treatment*.4:1,saturation:state.tags.includes('Playful')?1+mood*.18:1},
  ...(rank===1||hasPhoto()?[{id:'photo',name:'Photo',kind:'image',src:state.photo||'picnic.jpg',x:.07,y:.60,w:.31,h:.31,contain:!!state.photo,visible:true,locked:false}]:[]),
  ...illustrationLayers(illustrations(state).slice(1),'recipe-illustration-',.24,.52,.31,.31),
  {id:'title',name:'Main title',kind:'text',text:state.title||'A little escape',x:.08,y:rank===2?.18:.11,w:.84,size:.09+(state.tags.includes('Large title')?type*.045:.022),font:rank===2||type>.55&&state.tags.includes('Editorial serif')?'Georgia':'system-ui',weight:rank===2?600:900,color:accent,align:centred?'center':'left',visible:true,locked:false},
  {id:'subtitle',name:'Subtitle',kind:'text',text:'WEEKEND DIARY',x:.08,y:rank===1?.91:.055,w:.84,size:.034,font:'system-ui',weight:650,color:'#ffffff',align:rank===2?'center':'left',visible:true,locked:false}
 ]};
}
const images=new Map();
function img(src){
 if(!images.has(src))images.set(src,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=src}));
 return images.get(src);
}
async function draw(canvas,design,w,h,boxes){
 await Promise.allSettled(design.layers.filter(l=>l.visible&&l.kind==='text'&&coverFonts.includes(l.font)).map(l=>document.fonts.load((l.font===coverFonts[1]?400:l.weight)+' 24px '+JSON.stringify(l.font),l.text)));
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#eadff7';ctx.fillRect(0,0,w,h);
 if(design.layered){const scale=Math.min(w/1080,h/1440),sw=1080*scale,sh=1440*scale;ctx.translate((w-sw)/2,(h-sh)/2);w=sw;h=sh;ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()}
 for(const layer of design.layers){
  if(!layer.visible)continue;
  if(boxes&&layer.kind!=='text')boxes.set(layer.id,layer);
  const x=layer.x*w,y=layer.y*h, width=layer.w*w;
  if(layer.kind==='shape'){ctx.save();ctx.globalAlpha=layer.opacity??1;ctx.fillStyle=layer.color;const height=layer.h*h;if(layer.shape==='ellipse'){ctx.beginPath();ctx.ellipse(x+width/2,y+height/2,width/2,height/2,0,0,Math.PI*2);ctx.fill()}else ctx.fillRect(x,y,width,height);ctx.restore();continue}
  if(layer.kind==='image'){
   let source;try{source=await img(layer.src)}catch{continue}
   const height=layer.h*h,scale=(layer.poster||layer.contain?Math.min:Math.max)(width/source.width,height/source.height);
   ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();
   ctx.filter=(layer.tone?'brightness(0.62) hue-rotate(17deg) ':'')+'saturate('+(layer.saturation??1)+') contrast('+(layer.contrast??1)+')';
   if(layer.exact){
    if(layer.tint){const buffer=document.createElement('canvas');buffer.width=source.width;buffer.height=source.height;const b=buffer.getContext('2d');b.drawImage(source,0,0);b.globalCompositeOperation='source-in';b.fillStyle=layer.tint;b.fillRect(0,0,buffer.width,buffer.height);source=buffer}
    ctx.drawImage(source,x,y,width,height);ctx.restore();continue;
   }
   ctx.drawImage(source,x+(width-source.width*scale)*(layer.contain?.5:layer.focusX??.5),y+(height-source.height*scale)*(layer.contain?.5:layer.focusY??.5),source.width*scale,source.height*scale);ctx.restore();
   if(layer.poster||layer.clean||layer.contain)continue;
   if(layer.id==='background'){const grad=ctx.createLinearGradient(0,0,0,h*.72);grad.addColorStop(0,'#201128a8');grad.addColorStop(1,'#20112800');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)}
   else{ctx.strokeStyle='#fff7e9';ctx.lineWidth=w*.012;ctx.strokeRect(x,y,width,height)}
  }else{
   const size=w*layer.size;ctx.font=layer.weight+' '+size+'px '+(coverFonts.includes(layer.font)?JSON.stringify(layer.font)+', sans-serif':layer.font);ctx.fillStyle=layer.color;ctx.textBaseline='top';ctx.textAlign=layer.align;
   ctx.shadowColor='#21132ccc';ctx.shadowBlur=size*.15;ctx.shadowOffsetY=size*.045;
   const anchor=layer.align==='center'?x+width/2:layer.align==='right'?x+width:x;
   const lines=layer.text.split('\n').flatMap(paragraph=>{
    const tokens=paragraph.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*|\s+|./gu)||[];
    const result=[];let line='';
    for(const token of tokens){
     if(line.trim()&&token.trim()&&ctx.measureText(line+token).width>width){result.push(line.trim());line=''}
     line+=line?token:token.trimStart();
    }
    return [...result,line.trim()];
   });
   const lineHeight=layer.h?Math.min(size*1.12,layer.h*h/lines.length):size*1.12;
   if(lineHeight<size*1.12)ctx.font=ctx.font.replace(size+'px',(lineHeight/1.12)+'px');
   for(const [i,line] of lines.entries())ctx.fillText(line,anchor,y+i*lineHeight,width);
   if(boxes)boxes.set(layer.id,{...layer,h:lines.length*lineHeight/h});
   ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  }
 }
 return canvas;
}
function outputDesign(index){
 if(state.posterDemo&&(index===2||index===3))return {layers:[{id:'background',kind:'image',src:'wechat-kyoto.png',x:0,y:0,w:1,h:1,visible:true,poster:index===3,clean:true,tone:0}]};
 const design=clone(cover());
 const title=design.layers.find(l=>l.id==='title');
 if(!title)return design;
 if(!design.layout&&sizes[index][1]>sizes[index][2]){title.y=.18;title.w=.55;title.size*=.75}
 if(!state.sync&&index in state.overrides)title.text=state.overrides[index];
 return design;
}
const editFrames=new WeakMap();
async function paintEditor(canvas){
 const token={};editFrames.set(canvas,token);
 const buffer=document.createElement('canvas'),boxes=new Map();
 await draw(buffer,clone(state.draft?.design||cover()),...(state.setupRoute&&state.canvasSize?state.canvasSize:[540,720]),boxes);
 if(editFrames.get(canvas)!==token||!canvas.isConnected)return;
 canvas.width=buffer.width;canvas.height=buffer.height;canvas.getContext('2d').drawImage(buffer,0,0);
 canvas.layerBoxes=boxes;
 const overlay=canvas.parentElement.querySelector('.layer-overlay'),box=boxes.get(state.layer);
 overlay.hidden=!box||!!state.draft;
 if(box){
  Object.assign(overlay.style,{left:box.x*100+'%',top:box.y*100+'%',width:box.w*100+'%',height:box.h*100+'%'});
  overlay.firstElementChild.textContent=box.name+(box.locked?' · Locked':'');
 }
}
function paint(container=root){
 for(const c of container.querySelectorAll('canvas')){
  const i=Number(c.dataset.id),kind=c.dataset.kind;
  if(kind==='output')draw(c,outputDesign(i),...sizes[i].slice(1));
  if(kind==='direction'&&state.dirs[i])draw(c,state.dirs[i],420,560);
  if(kind==='recipe')draw(c,makeCover(0),420,560);
  if(kind==='edit'&&cover())paintEditor(c);
 }
}
async function renderPalettes(){
 for(const [i,ref] of state.refs.entries()){
  const row=document.querySelector('[data-palette="'+i+'"]');if(!row)continue;
  try{
   const source=await img(ref.src),c=document.createElement('canvas');c.width=c.height=72;
   const ctx=c.getContext('2d');ctx.drawImage(source,0,0,72,72);
   const data=ctx.getImageData(0,0,72,72).data,bins=new Map();
   for(let j=0;j<data.length;j+=4){if(data[j+3]<128)continue;const r=data[j],g=data[j+1],b=data[j+2],key=[r>>5,g>>5,b>>5].join(',');const v=bins.get(key)||[0,0,0,0];v[0]++;v[1]+=r;v[2]+=g;v[3]+=b;bins.set(key,v)}
   row.innerHTML=[...bins.values()].sort((a,b)=>b[0]-a[0]).slice(0,5).map(([n,...rgb])=>{const hex='#'+rgb.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');return '<span style="--swatch:'+hex+'" title="'+hex+'" aria-label="'+hex+'"></span>'}).join('');
  }catch{row.textContent='Palette unavailable'}
 }
}
const offeredLayouts=()=>state.refs.length?layouts.filter(item=>state.layoutIds?.includes(item.id)):layouts;
function layoutPicker(){
 const recommended=state.layoutIds||[];
 return '<fieldset class="layout-library"><legend>Composition template</legend><label class="chip"><input type="radio" name="layout" value="" '+(!offeredLayouts().some(item=>item.id===state.layout)?'checked':'')+'>Random</label><div class="composition-grid">'+offeredLayouts().map(item=>{
  const slot=(box,kind)=>'<i class="'+kind+'" style="left:'+box[0]*100+'%;top:'+box[1]*100+'%;width:'+box[2]*100+'%;height:'+box[3]*100+'%"></i>';
  const refs=recommended.flatMap((id,i)=>id===item.id?['Reference '+(i+1)]:[]);
  return '<label class="layout-choice"><input type="radio" name="layout" value="'+item.id+'" '+(state.layout===item.id?'checked':'')+'><span class="layout-diagram" aria-hidden="true">'+slot(item.title,'layout-title')+item.images.map(box=>slot(box,'layout-image')).join('')+'</span><strong>'+item.label+'</strong>'+(refs.length?'<small>'+refs.join(' · ')+'</small>':'')+'</label>';
 }).join('')+'</div></fieldset>';
}
function paletteMarkup(){
 return '<div class="reference-palettes">'+state.refs.map((_,i)=>'<div class="row"><small>Reference '+String(i+1).padStart(2,'0')+'</small><div class="swatches" data-palette="'+i+'"></div></div>').join('')+'</div>';
}
function layerList(){
 return '<div class="stack">'+cover().layers.slice().reverse().map(l=>'<div class="layer '+(l.id===state.layer?'selected':'')+'"><div class="layer-name">'+btn(esc(l.name),'layer:'+l.id)+(l.locked?' <small>Locked</small>':'')+'</div><div class="row layer-actions">'+btn(l.visible?'Hide':'Show','visible:'+l.id)+btn(l.locked?'Unlock':'Lock','lock:'+l.id)+btn('Up','order:'+l.id+':1',false,l.locked)+btn('Down','order:'+l.id+':-1',false,l.locked)+'</div></div>').join('')+'</div>';
}
const editorWidth=()=>state.setupRoute&&state.canvasSize?state.canvasSize[0]:1080;
function inspector(){
 const l=cover().layers.find(x=>x.id===state.layer)||cover().layers.at(-1);
 if(!l&&state.setupRoute==='setup-canvas'){
  const [w,h]=state.canvasSize;
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  const divisor=gcd(w,h);
  return '<div class="blank-settings"><span class="blank-pill">Blank canvas</span><h2>Page settings</h2><p>'+w+' × '+h+' px · '+w/divisor+':'+h/divisor+'</p><h3>Colour palette</h3><div class="blank-swatches">'+['#271f36','#ece6f8','#624ad5'].map(color=>'<span style="background:'+color+'" title="'+color+'"></span>').join('')+'</div><h3>Add your first element</h3><div class="stack">'+btn('✎　Add text','add-text')+''+editorIllustrationUpload()+''+btn('◇　Add shape','add-shape')+'</div><p class="blank-hint">Choose a tool or click an element to start.</p></div>';
 }
 if(!l)return '<p>Add your first element to the canvas.</p>';
 const lock=l.locked?'disabled':'';
 const input=(k,val,type='text',extra='')=>'<input name="property" data-key="'+k+'" type="'+type+'" value="'+esc(val)+'" '+lock+' '+extra+'>';
 const choice=(k,opts)=>'<select name="property" data-key="'+k+'" '+lock+'>'+opts.map(v=>'<option '+(String(l[k])===String(v)?'selected':'')+'>'+v+'</option>').join('')+'</select>';
 return '<h3>'+esc(l.name)+'</h3>'+(l.locked?'<p>Unlock this layer to make changes.</p>':'')+(l.kind==='text'?field('Content',input('text',l.text,'text','maxlength="72"'))+field('Font family',choice('font',[...coverFonts,'system-ui','Georgia','serif','monospace']))+field('Weight',choice('weight',[400,600,650,700,900]))+field('Font size (px)',input('size',Math.round(l.size*editorWidth()),'number','min="8" max="'+Math.round(editorWidth()*.4)+'"'))+field('Alignment',choice('align',['left','center','right']))+field('Text colour',input('color',l.color,'color')):'')+(l.kind==='image'||l.kind==='shape'?field('Scale (%)',input('scale',100,'number','min="10" max="300" step="5"')):'')+(l.kind==='shape'?field('Fill colour',input('color',l.color,'color')):'')+(l.editableColour?field('Layer colour',input('tint',l.tint||l.editableColour,'color')):'')+field('Horizontal position (%)',input('x',Math.round(l.x*100),'number','min="-50" max="100"'))+field('Vertical position (%)',input('y',Math.round(l.y*100),'number','min="-50" max="100"'))+btn('Reset element','reset',false,l.locked);
}
const demoProjects=[['Kyoto cover','Edit · step 4 of 5','kyoto'],['Lisbon cover','Edit · step 4 of 5','lisbon'],['Cherry blossom walk','Edit · step 4 of 5','1724'],['Riverside Kyoto','Edit · step 4 of 5','1725']];
const styleKits=[['Warm Coastal Covers','6 rules · 8 covers','coastal',['Warm tones','Collage'],['#d89862','#3a5550','#dacbb0','#27262b']],['Film Grain Diary','4 rules · 3 covers','film',['Film grain','Editorial serif'],['#cba57d','#f2e9d8','#9dafa9','#423d36']],['Night Market Glow','7 rules · 7 covers','night',['Vivid accent','High contrast'],['#ff6029','#cf2534','#f4c166','#281d30']]];
let selectedKit=0;
function savedDraft(){try{return JSON.parse(localStorage.getItem('coverix-draft'))}catch{return null}}
function projectAsset(asset){return asset==='kyoto'?'kyoto.png':asset==='lisbon'?'lisbon-cover.png':'poster-'+asset+'.png'}
function projectCards(){
 const local=savedDraft();
 const rows=local?.dirs?.length?[[local.title||'Untitled cover','Saved draft · Edit','kyoto','edit'],...demoProjects]:demoProjects;
 return rows.map(([title,sub,asset],i)=>'<button class="project-mini" data-action="open-project:'+((local?.dirs?.length)?i-1:i)+'"><img src="'+projectAsset(asset)+'" alt=""><span><strong>'+esc(title)+'</strong><small>'+sub+'</small></span><span aria-hidden="true">→</span></button>').join('');
}
function kitCards(){
 return styleKits.map(([title,sub,asset,tags,colors],i)=>'<button class="kit-mini" data-action="open-kit:'+i+'"><div class="kit-image"><img src="home-'+asset+'.png" alt=""><div class="mini-palette">'+colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</div></div><strong>'+title+'</strong><small>'+sub+'</small></button>').join('');
}
function homeCollections(){
 return '<div class="home-collections"><section><div class="collection-heading"><h2>Recent projects</h2><a href="#projects">See all projects →</a></div><div class="project-grid">'+projectCards()+'</div></section><section><div class="collection-heading"><h2>Your style kits</h2><a href="#kits">All kits →</a></div><div class="kit-grid">'+kitCards()+'</div></section></div>';
}
function illustrationCount(count){
 return '<small aria-live="polite">'+count+' / '+illustrationLimit+' illustrations uploaded</small>';
}
function imagePicker(id,label,{multiple=false,disabled=false,primary=false}={}){
 return btn(label,'pick-image:'+id,primary,disabled)+'<input hidden type="file" id="'+id+'" accept="image/jpeg,image/png"'+(multiple?' multiple':'')+(disabled?' disabled':'')+'>';
}
function uploadArtwork(values=state,prefix='',remove='remove-art'){
 const files=illustrations(values), locked=values===state&&state.posterDemo;
 const background='<div class="field"><span>Background image</span>'+imagePicker(prefix+'background-upload',values.backgroundArt?'Replace image':'Choose image')+'</div>'+(values.backgroundArt?'<div class="row"><img width="58" src="'+esc(values.backgroundArt)+'" alt="Background image">'+btn('Remove',remove+':backgroundArt')+'</div>':'');
 const upload='<div class="field"><span>Illustrations</span>'+imagePicker(prefix+'illustration-upload',files.length?'Add images':'Choose images',{multiple:true,disabled:locked||files.length>=illustrationLimit})+'</div>';
 return '<div class="asset-upload">'+background+'</div><div class="asset-upload">'+upload+illustrationCount(files.length)+(locked?'<small> · Preloaded for this example</small>':'')+files.map((src,i)=>'<div class="row"><img width="58" src="'+esc(src)+'" alt="Illustration '+(i+1)+'">'+(locked?'':btn('Remove',prefix+'remove-illustration:'+i))+'</div>').join('')+'</div>';
}
const editorIllustrationCount=()=>cover().layers.filter(l=>l.illustration||(l.id==='photo'&&l.contain)||l.id==='setup-illustration').length;
function editorIllustrationUpload(){
 const count=editorIllustrationCount(), disabled=count>=illustrationLimit;
 return imagePicker('canvas-image',disabled?'Illustration limit reached':'Upload images',{multiple:true,disabled})+illustrationCount(count);
}
const templates=[['Travel journal','Travel','kyoto.png'],['Headline focus','Knowledge','home-night.png'],['Photo collage','Lifestyle','sample.png']];
let setupChoice=0, templateFilter='All', setupSize=[1080,1440], setupName='Untitled cover';
const setupArtwork={backgroundArt:'',photo:''};
function setupArtworkLayers(){
 const common={kind:'image',visible:true,locked:false};
 const layers=[];
 if(setupArtwork.backgroundArt)layers.push({...common,id:'setup-background',name:'Background image',src:setupArtwork.backgroundArt,x:0,y:0,w:1,h:1});
 layers.push(...illustrationLayers(illustrations(setupArtwork),'setup-illustration-',.15,.20,.65,.45));
 return layers;
}
function setupScreen(route){
 const kit=route==='setup-kit',blank=route==='setup-canvas';
 const title=kit?'Choose your style kit':blank?'Start with a blank canvas':'Choose a cover template';
 const choices=kit?styleKits.map(([name,,asset])=>[name,'','home-'+asset+'.png']):templates;
 const chosen=choices[setupChoice];
 const list=choices.map(([name,category,src],i)=>!kit&&templateFilter!=='All'&&category!==templateFilter?'':'<button class="setup-choice '+(setupChoice===i?'selected':'')+'" data-action="setup-choice:'+i+'"><img src="'+src+'" alt=""><strong>'+name+'</strong></button>').join('');
 return '<section class="banner"><div><small>CREATE / '+(kit?'FROM A KIT':blank?'BLANK CANVAS':'FROM A TEMPLATE')+'</small><h1>'+title+'</h1></div><div class="steps"><span class="active">01 · Set up</span><span>02 · Edit</span></div></section><div class="grid">'+card(blank?'<h2>Choose a canvas size</h2><div class="row">'+sizes.map(([n,w,h],i)=>btn(n+' · '+w+' × '+h,'setup-size:'+i,setupSize[0]===w&&setupSize[1]===h)).join('')+'</div>'+field('Project name','<input type="text" id="setup-name" value="'+esc(setupName)+'">')+field('Width (px)','<input type="number" id="setup-w" min="64" max="4096" value="'+setupSize[0]+'">')+field('Height (px)','<input type="number" id="setup-h" min="64" max="4096" value="'+setupSize[1]+'">')+block():'<h2>'+(kit?'Your style kits':'Browse templates')+'</h2>'+(!kit?'<div class="row">'+['All','Travel','Lifestyle','Knowledge'].map(t=>btn(t,'template-filter:'+t,t===templateFilter)).join('')+'</div>':'')+'<div class="three">'+list+'</div>')+card(blank?'<h2>Your new canvas</h2><div class="preview blank-preview"><div id="setup-shape" style="aspect-ratio:'+setupSize.join('/')+'">'+setupArtworkLayers().map(layer=>'<img alt="" src="'+esc(layer.src)+'" style="left:'+layer.x*100+'%;top:'+layer.y*100+'%;width:'+layer.w*100+'%;height:'+layer.h*100+'%;object-fit:'+(layer.contain?'contain':'cover')+'">').join('')+'</div></div><p id="setup-dim">'+setupSize.join(' × ')+' px</p><div class="canvas-setup-art"><h3>Upload images</h3>'+uploadArtwork(setupArtwork,'setup-','remove-setup-art')+'</div>':'<h2>'+chosen[0]+'</h2><img class="kit-detail-art" src="'+chosen[2]+'" alt="">'+(kit?'<div class="chips">'+styleKits[setupChoice][3].map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>':'<p>Rednote · 3:4 · 1080 × 1440 px</p>'))+'</div>'+footer(btn('Back to home','home'),btn(kit?'Use this kit':blank?'Create canvas':'Use this template','create-setup',true));
}
function screen(p){
 if(p.startsWith('setup-'))return setupScreen(p);
 if(p==='projects')return '<h1>Projects</h1><div class="project-grid">'+projectCards()+'</div>';
 if(p==='kits')return '<h1>Style kits</h1><div class="kit-grid">'+kitCards()+'</div>';
 if(p==='kit'){const [title,sub,asset,tags]=styleKits[selectedKit];return card('<h1>'+title+'</h1><p>'+sub+'</p><img class="kit-detail-art" src="home-'+asset+'.png" alt=""><div class="chips">'+tags.map(t=>'<span class="chip">'+t+'</span>').join('')+'</div>'+footer('<a class="btn" href="#kits">Back to kits</a>',btn('Use this style kit','use-kit',true)));}
 if(p==='home')return '<section class="hero"><small>YOUR CREATIVE COVER STUDIO</small><h1>Good covers start<br><em>with your style.</em></h1><p>Choose a starting point, add your own content and create a style worth reusing.</p>'+btn('Create a cover','start',true)+' '+btn('Try example images','example')+'</section><h2>Four ways to make it yours.</h2><p>Pick the starting point that fits your creative process.</p><div class="four">'+['From references','From a Kit','From a template','Blank canvas'].map((n,i)=>{const art='<img src="figma-'+['references','kit','template','blank'][i]+'.png" alt="'+n+'">';return '<button class="feature" type="button" data-action="'+['start','setup-kit','setup-template','setup-canvas'][i]+'">'+art+'</button>'}).join('')+'</div>'+homeCollections();
 if(p==='references'){
  const tiles=Array.from({length:3},(_,i)=>state.refs[i]?'<div class="tile"><img src="'+esc(state.refs[i].src)+'" alt="Reference '+(i+1)+'"><div class="row"><b>Reference 0'+(i+1)+'</b>'+btn('×','remove:'+i)+'</div></div>':i===state.refs.length?'<div class="upload"><b>Upload a reference</b><small>JPG / PNG · up to 3 images</small>'+imagePicker('refs','Browse files',{multiple:true,primary:true})+'<small>'+(3-i)+' more image'+(i===2?'':'s')+' allowed</small></div>':'<div class="tile"></div>').join('');
  return '<div class="grid">'+card('<h2>Your reference images</h2><p>'+state.refs.length+' of 3 selected · JPG or PNG</p><div class="tiles">'+tiles+'</div><p class="notice">Choose covers with typography, composition or a mood you want to borrow.</p>'+block())+card('<div class="inspiration-heading"><span aria-hidden="true">✧</span><h2>Make inspiration yours.</h2><p>Help AI understand what caught your eye.</p></div><h3>What do you like?</h3><small>Choose what to analyse. Leave all unchecked to analyse all five.</small><div class="chips">'+dims.map(d=>chip(d,'preference',d,state.preferences.includes(d))).join('')+'</div>'+field('Your notes','<textarea id="notes" rows="4">'+esc(state.notes)+'</textarea>')+'<small>Only the visual style is analysed.</small>')+'</div>'+footer(btn('Back to home','home'),btn('Try example images','example')+btn('Analyse references','analyze',true,!state.refs.length));
 }
 if(p==='breakdown')return '<div class="grid equal">'+card('<h2>Reference covers</h2><div class="tiles">'+state.refs.map(r=>'<img class="photo" src="'+esc(r.src)+'" alt="Reference cover">').join('')+'</div><p class="notice">'+esc(state.analysisNote||'Select only the features you want to reuse.')+'</p>')+card('<h2>Visual breakdown</h2><p>Select the tags you want to keep. You can add your own.</p><small id="count">'+state.tags.length+' features selected</small>'+state.groups.map((g,i)=>'<h3 class="dimension-title">0'+(i+1)+' · '+esc(g.dimension)+'</h3><div class="chips">'+(g.dimension==='Colour'?paletteMarkup():'')+(g.dimension==='Composition'?layoutPicker():g.tags.map(t=>chip(t,'tag',t,state.tags.includes(t))).join(''))+'</div>'+(g.evidence?'<small>'+esc(g.evidence)+'</small>':'')).join('')+'<div class="row"><input id="customTag" type="text" maxlength="30" placeholder="Custom tag">'+btn('Add custom tag','tag')+'</div>')+'</div>'+footer(btn('Back','references'),btn('Build style recipe','recipe',true));
 if(p==='recipe')return '<div class="grid equal recipe-grid">'+card('<h2>Your selected features</h2><small>Edit or remove any tag before generating.</small><div class="chips">'+state.tags.map(t=>chip(t,'recipe-tag',t,true)).join('')+'</div><hr><h2>Influence adjustment</h2><div class="recipe-scale"><small>Subtle inspiration</small><small>Closer to references</small></div>'+dims.map((d,i)=>field(d,'<output>'+state.weights[i]+'%</output><input type="range" name="weight" data-id="'+i+'" min="0" max="100" value="'+state.weights[i]+'">')).join(''))+card('<h2>Style preview</h2><small>Illustrative preview · your own content</small>'+(state.posterDemo?'<div class="preview recipe-art"><img src="poster-1722.png" alt="Wander More — Kyoto"></div>':state.kitArt?'<div class="preview recipe-art kit-recipe-art"><img src="'+esc(state.kitArt)+'" alt="Selected style kit"></div>':preview('recipe'))+'<form id="brief" class="recipe-ready"><h3>✧ Ready to create</h3>'+(state.posterDemo?field('Cover title','<input type="text" name="title" value="WANDER MORE-KYOTO" readonly>'):field('Cover title','<input type="text" name="title" required maxlength="72" value="'+esc(state.title)+'">'))+uploadArtwork()+block()+'</form>')+'</div>'+footer(btn('Back','breakdown'),'<button class="primary" form="brief">Generate covers</button>');
 if(p==='generating')return generationScreen();
 if(p==='directions')return '<div class="three">'+state.dirs.map((d,i)=>'<section class="card '+(i===state.selected?'selected':'')+'">'+preview('direction',i)+'<h3>'+String.fromCharCode(65+i)+' · '+names[d.variant]+'</h3><small>Editable draft · 3:4</small>'+btn(i===state.selected?'Selected':'Select','select:'+i,i===state.selected)+'</section>').join('')+'</div>'+footer(btn('Back to recipe','recipe'),btn('Regenerate','regenerate')+btn('Use '+String.fromCharCode(65+state.selected)+' &amp; edit','edit',true));
 if(p==='edit')return '<div class="grid edit">'+card('<h2>Tools</h2><div class="stack">'+['Layout','Text','Image','Layers','AI edit'].map(n=>btn(n,'tool:'+n,state.tool===n)).join('')+'</div><p class="notice">'+(state.setupRoute?state.canvasSize.join(' × ')+' px':'Rednote · 3:4<br>1080 × 1440 px')+'</p>'+(state.setupRoute&&(state.setupRoute!=='setup-canvas'||cover().layers.length)?'<div class="stack">'+btn('Add text','add-text')+''+editorIllustrationUpload()+''+btn('Add shape','add-shape')+'</div>':'')+'')+card('<div class="row"><h2>Canvas</h2>'+btn('Undo','undo',false,!state.history.length)+btn('Redo','redo',false,!state.redo.length)+'</div>'+'<div class="editor-stage">'+preview('edit').replace('</canvas>','</canvas><div class="layer-overlay" hidden><span></span></div>')+'</div>'+ (state.draft?'<p class="notice">Preview only</p><div class="row">'+btn('Cancel','cancel-preview')+btn('Apply','apply-preview',true)+'</div>':'')+(state.tool==='AI edit'?field('Describe a change','<input type="text" id="ai" value="'+esc(state.ai)+'" placeholder="e.g. change daytime to blue dusk">')+btn('Preview regeneration','ai-preview',true,!!state.draft)+block():'')+'</div></section>'.replace('</div></section>',''))+card('<div class="row inspector-tabs">'+btn('Design','tool:Text',state.tool!=='Layers'&&state.tool!=='History')+btn('Layers','tool:Layers',state.tool==='Layers')+btn('History','tool:History',state.tool==='History')+'</div>'+(state.tool==='Layers'?layerList():state.tool==='History'?'<p>'+state.history.length+' applied edits</p>':state.tool==='Layout'?'<h3>Change layout</h3>'+btn('Headline-led','layout:0')+btn('Editorial','layout:2'):state.tool==='AI edit'?layerList():inspector()))+'</div>'+footer((state.setupRoute?'<a class="btn" href="#'+state.setupRoute+'">Back to setup</a>':btn('Back to directions','directions')),btn('Save draft','save')+btn('Continue to export','export',true,!!state.draft));
 if(p==='export')return '<div class="grid">'+card('<h2>Choose output sizes</h2><div class="stack">'+sizes.map(([n,w,h],i)=>chip(n+' · '+w+' × '+h,'size',i,state.outputs.includes(i))).join('')+'</div>'+(cover().layers.some(l=>l.id==='title')?chip('Sync text across sizes','sync','yes',state.sync):'')+'<p>PNG · Selected sizes export together as a ZIP.</p>')+card('<h2>Your cover set</h2><div class="three">'+state.outputs.map(i=>'<div>'+preview('output',i)+'<h3>'+sizes[i][0]+'</h3><small>'+sizes[i][1]+' × '+sizes[i][2]+'</small>'+(state.sync||!cover().layers.some(l=>l.id==='title')?'':field('Title','<input type="text" name="override" data-id="'+i+'" maxlength="72" value="'+esc(outputDesign(i).layers.find(l=>l.id==='title').text)+'">'))+'</div>').join('')+'</div>'+block())+'</div>'+footer(btn('Back to edit','edit'),btn('Export covers','download',true,!state.outputs.length));
 return card('<h2>Export complete</h2><p>'+state.outputs.length+' PNG covers downloaded as a ZIP.</p><div class="three">'+state.outputs.map(i=>'<div>'+preview('output',i)+'<h3>'+sizes[i][0]+'</h3><small>'+sizes[i][1]+' × '+sizes[i][2]+'</small></div>').join('')+'</div>')+footer(btn('Back to export','export'),btn('Create another','start',true));
}
function render(){
 let p=location.hash.slice(1)||'home';if(!pages.includes(p))p='home';
 if(['directions','edit','export','complete'].includes(p)&&!cover())p='references';
 const [title,desc]=descriptions[p]||[];
 for(const tab of document.querySelectorAll('[data-nav]')){if(tab.dataset.nav===(p==='home'?'home':p==='projects'?'projects':p==='kits'||p==='kit'?'kits':'create'))tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current')}
 const steps=pages.indexOf(p)<4?['Choose references','AI breakdown','Style recipe']:['Directions','Edit','Export'];
 const active=p==='generating'?0:p==='complete'?2:pages.indexOf(p)<4?pages.indexOf(p)-1:pages.indexOf(p)-5;
 root.innerHTML=(title?'<section class="banner"><div><small>CREATE / FROM REFERENCES</small><h1>'+title+'</h1><p>'+desc+'</p></div><div class="steps">'+steps.map((n,i)=>'<span class="'+(i===active?'active':'')+'">0'+(i+1)+' · '+n+'</span>').join('')+'</div></section>':'')+screen(p);
 paint();
 if(p==='breakdown')renderPalettes();
 if(p==='recipe'&&state.resumeDirections?.length)error('Completed directions were saved. Generate covers to continue with the remaining directions.');
 if(p==='generating')updateGeneration();
 scheduleSave();
}
function addCanvasLayer(kind,src){
 const common={id:'custom-'+Date.now(),name:kind==='image'?'Illustration':kind==='shape'?'Shape':'Text',kind,x:.15,y:.20,w:.65,h:.45,visible:true,locked:false};
 const layer=kind==='text'?{...common,text:'Your text',size:.10,font:'system-ui',weight:700,color:'#342851',align:'left'}:kind==='image'?{...common,src,contain:true}:{...common,color:'#ac92eb'};
 state.layer=layer.id;state.tool='Text';mutate(d=>d.layers.push(layer));
}
function mutate(fn){
 state.history.push(clone(cover()));state.redo=[];state.draft=null;fn(cover());render();
}
function generationScreen(){
 const steps=['Apply your style recipe','Build layouts and typography','Adapt the image and title','Prepare editable layers'];
 return '<div class="generation-grid"><section class="card generation-sidebar"><div class="inspiration-heading"><span>✧</span><h2>Your style, taking shape.</h2><p>We will keep your content and selected features.</p></div><h2>Generation progress</h2><strong id="ready-count" aria-live="polite">0 of 3 ready</strong><small>' +'Example mode'+ ' · preparing editable design options</small><p id="generation-detail" role="status"></p><progress id="progress" max="3" value="0"></progress><ol class="generation-checks">'+steps.map((step,i)=>'<li data-check="'+i+'"><span>0'+(i+1)+'</span>'+step+'</li>').join('')+'</ol><small class="generation-note">You can return to your recipe without losing your choices.</small></section><section class="card"><h2>Three directions in progress</h2><p>Different layouts, one creative brief.</p><div class="three generation-cards">'+['Headline-led','Collage','Editorial'].map((n,i)=>'<article class="generation-option"><div class="generation-image"><div class="generation-skeleton" aria-hidden="true"><i></i><i></i><i></i><i></i></div><canvas hidden data-ready="'+i+'" aria-label="Direction '+String.fromCharCode(65+i)+'"></canvas></div><h3>'+String.fromCharCode(65+i)+' · '+n+'</h3><small id="progress-'+i+'" class="generation-status">Queued</small></article>').join('')+'</div><div class="generation-recipe"><h3>Your recipe is applied</h3><div class="chips">'+state.tags.map(t=>'<span class="chip">'+esc(t)+' ✓</span>').join('')+'</div></div></section></div>'+footer('<div class="row">'+btn('Back to recipe','cancel-recipe')+'<small>Generation is in progress. Your choices are saved.</small></div>',btn('Cancel','cancel-generation')+btn('Generating…','waiting',false,true));
}
let generationRun;
function updateGeneration(){
 if(!generationRun)return;
 const {ready,replace,stage,failure}=generationRun;
 const status=$('#ready-count');
 if(!status)return;
 status.textContent=ready.size+' of 3 ready';
 const detail=$('#generation-detail');
 if(detail)detail.textContent=failure||stage||'';
 $('#progress').value=ready.size;
 const active=replace.find(i=>!ready.has(i));
 for(let i=0;i<3;i++){
  const label=$('#progress-'+i), canvas=document.querySelector('[data-ready="'+i+'"]');
  label.textContent=ready.has(i)?'Ready':i===active?'Designing…':'Queued';
  label.dataset.status=ready.has(i)?'ready':i===active?'active':'queued';
  canvas.parentElement.dataset.status=label.dataset.status;
  if(ready.has(i)&&canvas.hidden){canvas.hidden=false;canvas.previousElementSibling.hidden=true;draw(canvas,ready.get(i),210,280)}
 }
 const completed=Math.min(4,1+ready.size);
 for(const [i,li] of [...root.querySelectorAll('[data-check]')].entries()){
  li.dataset.status=i<completed?'ready':i===completed?'active':'queued';
  li.firstElementChild.textContent=i<completed?'✓':i===completed?'···':'0'+(i+1);
 }
}
function applyTemplate(title,sources,template){
 const [x,y,w,h]=template.title;
 Object.assign(title,{x,y,w,h,align:template.align});
 return sources.map((src,index)=>{
  const [px,py,pw,ph]=template.images[index];
  return illustrationLayers([src],'cover-illustration-'+index+'-',px,py,pw,ph)[0];
 });
}
function presetGeneration(replace){
 clearInterval(progressTimer);
 const template=offeredLayouts().find(item=>item.id===state.layout)||layouts.find(item=>item.id===state.resumeLayout)||layouts[Math.floor(Math.random()*layouts.length)];
 state.resumeLayout=null;
 const run={replace,template,ready:new Map(state.dirs.flatMap((d,i)=>d&&!replace.includes(i)?[[i,d]]:[]))};
 generationRun=run;
 go('generating');
 let next=0;
 progressTimer=setInterval(()=>{
  if(location.hash!=='#generating'||generationRun!==run){clearInterval(progressTimer);return}
  if(next<replace.length){
   const i=replace[next++];
   const design=makeCover(i,(state.dirs[i]?.round??-1)+1);
   if(!state.posterDemo){
    const [background]=design.layers;
    const title=design.layers.find(layer=>layer.id==='title');
    title.font=coverFonts[i];
    title.weight=i===1?400:i===0?900:700;
    design.layers=[{...background,clean:!!state.backgroundArt},...applyTemplate(title,illustrations(state),template),title];
    design.layout=template.id;
   }
   run.ready.set(i,design);
   scheduleSave();
   updateGeneration();
   return;
  }
  clearInterval(progressTimer);
  for(const i of replace)state.dirs[i]=run.ready.get(i);
  generationRun=null;
  state.history=[];state.redo=[];state.draft=null;go('directions');
 },460);
}
function showRegenerate(){
 dialog.innerHTML='<h2>Keep any of these covers?</h2><p>Select up to two covers to keep. The rest will be regenerated.</p><div class="three">'+state.dirs.map((_,i)=>'<div>'+preview('direction',i)+chip('Keep '+String.fromCharCode(65+i),'keep',i)+'</div>').join('')+'</div>'+footer(btn('Cancel','close'),btn('Regenerate 3 covers','confirm-regen',true));
 dialog.showModal();paint(dialog);
}
function fileData(file){
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
}
const validFile=f=>['image/png','image/jpeg'].includes(f.type)&&f.size<=8*1024*1024;
function error(message){const node=$('#error');if(node)node.textContent=message;else alert(message)}
async function analyze(button){
 if(!state.refs.length)return;
 const active=state.preferences.length?state.preferences:dims;
 state.layout='';
 state.layoutIds=[];
 if(active.includes('Composition')){
  button.disabled=true;
  try{
   state.layoutIds=await Promise.all(state.refs.map(async ref=>{
    if(ref.src===posters[0])return 'top';
    if(ref.src===posters[1])return 'step';
    try{
     const image=await img(ref.src);
     const ratio=image.width/image.height;
     return ratio>1.15?'left':ratio<.68?'top':'center';
    }catch{return 'center'}
   }));
  }finally{button.disabled=false}
 }
 state.groups=presets.map((tags,i)=>({dimension:dims[i],tags:dims[i]==='Composition'?[]:tags})).filter(group=>active.includes(group.dimension));
 state.tags=state.groups.flatMap(group=>group.tags.slice(0,1));
 state.analysisNote='Example analysis · style tags are preset. Uploaded layouts are estimated from image proportions.';
 go('breakdown');
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b)return;
 const [action,arg,delta]=b.dataset.action.split(':');
 if(action==='pick-image')return document.getElementById(arg)?.click();
 if(action==='remove-illustration'||action==='setup-remove-illustration'){
  if(action==='remove-illustration'&&state.posterDemo)return;
  const values=action==='remove-illustration'?state:setupArtwork;
  const files=illustrations(values);
  files.splice(+arg,1);
  values.photo=files.shift()||'';
  values.extraIllustrations=files;
  return render();
 }
 if(action==='remove-setup-art'){setupArtwork[arg]='';return render()}
 if(action==='remove-art'){state[arg]='';return render()}
 if(['setup-kit','setup-template','setup-canvas'].includes(action)){if(!b.dataset.keep){setupChoice=0;templateFilter='All'}return go(action)}
 if(action==='setup-choice'){setupChoice=+arg;return render()}
 if(action==='template-filter'){templateFilter=arg;setupChoice=Math.max(0,templates.findIndex(t=>arg==='All'||t[1]===arg));return render()}
 if(action==='setup-size'){setupName=$('#setup-name').value;setupSize=sizes[+arg].slice(1);return render()}
 if(action==='create-setup'){
  const route=location.hash.slice(1),blank=route==='setup-canvas',kit=route==='setup-kit';
  if(blank){const fields=[$('#setup-w'),$('#setup-h')];if(fields.some(input=>!input.checkValidity()||!Number.isInteger(+input.value)||+input.value<64))return error('Enter a width and height from 64 to 4096 px.');setupSize=fields.map(input=>+input.value);setupName=$('#setup-name').value.trim()||'Untitled cover'}
  const title=blank?setupName:kit?['Weekend by the sea','A film diary','Night market walk'][setupChoice]:['A little escape','City notes','Little moments'][setupChoice];
  Object.assign(state,{title,setupRoute:route,canvasSize:blank?[...setupSize]:[1080,1440],photo:'',extraIllustrations:[],backgroundArt:'',kitArt:blank?'':kit?'home-'+styleKits[setupChoice][2]+'.png':templates[setupChoice][2],posterDemo:false,example:true,tags:kit?[...styleKits[setupChoice][3]]:[],dirs:[],selected:0,layer:blank?'':'title',tool:'Text',history:[],redo:[],draft:null,overrides:{},sync:true});
  state.dirs=[blank?{variant:0,round:0,layers:setupArtworkLayers()}:makeCover(kit?0:setupChoice)];
  if(blank)state.layer=state.dirs[0].layers.at(-1)?.id||'';
  return go('edit');
 }
 if(action==='add-text')return addCanvasLayer('text');
 if(action==='add-shape')return addCanvasLayer('shape');
 if(action==='open-project'){
  state.setupRoute='';state.canvasSize=null;state.backgroundArt='';
  const local=+arg===-1?savedDraft():null;
  if(local?.dirs?.length){Object.assign(state,local,{draft:null});return go('edit')}
  state.posterDemo=false;
  state.kitArt='';
  const [title,,asset]=demoProjects[+arg];
  Object.assign(state,{title:title.replace(/ cover$/,''),photo:'',dirs:[],selected:0,history:[],redo:[],draft:null,layer:'title',tool:'Text',tags:[],overrides:{}});
  state.dirs=[0,1,2].map(i=>makeCover(i));
  state.dirs[0].layers[0].src=projectAsset(asset);
  return go('edit');
 }
 if(action==='open-kit'){selectedKit=+arg;return go('kit')}
 if(action==='use-kit'){
  const [,,asset,tags]=styleKits[selectedKit];
  Object.assign(state,{refs:[],title:'',photo:'',dirs:[],selected:0,history:[],redo:[],draft:null,tags:[...tags],overrides:{},example:true,posterDemo:false,kitArt:'home-'+asset+'.png'});
  return go('recipe');
 }
 if(action==='start'){state.setupRoute='';state.backgroundArt='';state.kitArt='';state.resumeDirections=null;state.resumeLayout=null;epoch++;state.refs=[];state.title='';state.photo='';state.extraIllustrations=[];state.dirs=[];state.selected=0;state.layer='title';state.tool='Text';state.history=[];state.redo=[];state.outputs=[0,1,2];state.sync=true;state.overrides={};state.notes='';state.preferences=[];state.draft=null;state.example=false;state.posterDemo=false;return go('references')}
 if(action==='example'){Object.assign(state,{resumeDirections:null,backgroundArt:'',setupRoute:'',refs:posters.slice(0,2).map(src=>({src})),title:'',photo:'task-portrait.png',extraIllustrations:[],selected:0,dirs:[],history:[],redo:[],draft:null,layer:'background',posterDemo:true,kitArt:'',example:true,overrides:{},sync:true});return go('references')}
 if(action==='remove'){state.refs.splice(+arg,1);return render()}
 if(action==='analyze')return analyze(b);
 if(action==='tag'){const text=$('#customTag').value.trim();if(text&&!state.groups.some(g=>g.tags.includes(text))){state.groups.at(-1).tags.push(text);state.tags.push(text);render()}return}
 if(action==='remove-photo'){state.photo='';return render()}
 if(action==='cancel-generation'||action==='cancel-recipe'){epoch++;clearInterval(progressTimer);return go(action==='cancel-recipe'||!state.dirs.length?'recipe':'directions')}
 if(action==='select'){if(state.selected!==+arg){state.selected=+arg;state.history=[];state.redo=[];state.draft=null}return render()}
 if(action==='regenerate')return showRegenerate();
 if(action==='close')return dialog.close();
 if(action==='confirm-regen'){const keep=[...dialog.querySelectorAll('[name=keep]:checked')].map(x=>+x.value);dialog.close();return presetGeneration([0,1,2].filter(i=>!keep.includes(i)))}
 if(action==='tool'){state.tool=arg;return render()}
 if(action==='layer'){state.layer=arg;return render()}
 if(action==='layout')return mutate(d=>{const l=d.layers.find(x=>x.id==='title');if(l&&!l.locked){l.align=arg==='2'?'center':'left';l.y=arg==='2'?.18:.11}});
 if(action==='visible'||action==='lock'||action==='order')return mutate(d=>{
  const index=d.layers.findIndex(l=>l.id===arg),l=d.layers[index];
  if(action==='visible')l.visible=!l.visible;
  if(action==='lock')l.locked=!l.locked;
  if(action==='order'&&!l.locked&&d.layers[index+Number(delta)]){[d.layers[index],d.layers[index+Number(delta)]]=[d.layers[index+Number(delta)],d.layers[index]]}
 });
 if(action==='reset')return mutate(d=>{const i=d.layers.findIndex(l=>l.id===state.layer),l=(d.layered?kyotoLayers:makeCover(d.variant,d.round).layers).find(x=>x.id===state.layer);if(i>=0&&l&&!d.layers[i].locked)d.layers[i]=clone(l)});
 if(action==='undo'||action==='redo'){
  const from=action==='undo'?state.history:state.redo,to=action==='undo'?state.redo:state.history;
  if(from.length){to.push(clone(cover()));state.dirs[state.selected]=from.pop();state.draft=null;render()}return
 }
 if(action==='ai-preview'){
  const design=clone(cover()),l=design.layers.find(x=>x.id===state.layer);
  if(!l||l.locked)return error('Select and unlock one layer first.');
  if(!state.ai.trim())return error('Describe the change first.');
  if(l.kind==='text'){if(/bold/i.test(state.ai))l.weight=900;else if(/larger|bigger/i.test(state.ai))l.size=Math.min(.3,l.size*1.25);else{const rewrite=state.ai.match(/^(?:change text to|replace with|rewrite as)\s+(.+)/i);if(!rewrite)return error('Example edit supports “make it bolder”, “make it larger” or “replace with …”.');l.text=rewrite[1].slice(0,72)}}
  else if(l.id==='background'){
   if(/dusk|night|evening|暮色|夜景/i.test(state.ai))l.tone=1;
   else if(/day|bright|白天|明亮/i.test(state.ai))l.tone=0;
   else return error('Example edit supports a daytime or dusk background.');
  }
  else l.src=l.src==='picnic.jpg'?'blossom.jpg':'picnic.jpg';
  state.draft={design,id:state.layer};return render();
 }
 if(action==='cancel-preview'){state.draft=null;return render()}
 if(action==='apply-preview'){const next=state.draft?.design;if(next)return mutate(d=>{d.layers=next.layers});return}
 if(action==='save'){try{localStorage.setItem('coverix-draft',JSON.stringify(state));b.textContent='Draft saved'}catch{error('Browser storage is full.')}return}
 if(action==='download'){b.disabled=true;try{await download();go('complete')}catch{error('Could not export your covers. Please try again.');b.disabled=false}return}
 if(action==='edit'&&state.posterDemo&&cover()?.layers[0]?.src==='kyoto-clear.png'){const d=cover();d.layers=posterLayers();d.layered=true;state.layer='figma-368';state.tool='Text';state.history=[];state.redo=[];}
 if(pages.includes(action)){state.draft=null;go(action)}
});
let dragLayer,positionUndo;
root.addEventListener('pointerdown',event=>{
 const canvas=event.target.closest('canvas[data-kind="edit"]'),design=cover();
 if(!canvas||!design||state.draft||event.button!==0)return;
 const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
 const hit=item=>{
  const box=canvas.layerBoxes?.get(item.id);
  return item.visible&&box&&x>=box.x&&x<=box.x+box.w&&y>=box.y&&y<=box.y+box.h;
 };
 const selected=design.layers.find(item=>item.id===state.layer&&item.id!=='background'&&item.id!=='setup-background');
 const layer=selected&&hit(selected)?selected:design.layers.slice().reverse().find(hit);
 if(!layer)return;
 state.layer=layer.id;
 if(layer.locked){render();return}
 dragLayer={id:event.pointerId,layer,x:event.clientX,y:event.clientY,w:rect.width,h:rect.height,startX:layer.x,startY:layer.y,snapshot:clone(design),moved:false};
 canvas.setPointerCapture(event.pointerId);paintEditor(canvas);
});
root.addEventListener('pointermove',event=>{
 const d=dragLayer;if(!d||d.id!==event.pointerId)return;
 const dx=(event.clientX-d.x)/d.w,dy=(event.clientY-d.y)/d.h;
 if(!d.moved&&Math.abs(dx)+Math.abs(dy)<.004)return;
 d.moved=true;d.layer.x=d.startX+dx;d.layer.y=d.startY+dy;
 for(const key of ['x','y']){const input=root.querySelector('[data-key="'+key+'"]');if(input)input.value=Math.round(d.layer[key]*100)}
 paintEditor(root.querySelector('canvas[data-kind="edit"]'));
});
function finishDrag(event){
 const d=dragLayer;if(!d||d.id!==event.pointerId)return;
 dragLayer=null;
 if(d.moved){state.history.push(d.snapshot);state.redo=[]}
 render();
}
root.addEventListener('pointerup',finishDrag);
root.addEventListener('pointercancel',finishDrag);
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.name==='property'&&['x','y'].includes(t.dataset.key)&&t.value!==''&&t.checkValidity()){
  const layer=cover()?.layers.find(l=>l.id===state.layer);
  if(layer&&!layer.locked){if(!positionUndo)positionUndo=clone(cover());layer[t.dataset.key]=Number(t.value)/100;paint()}
 }
 scheduleSave();
 if(t.id==='setup-name')setupName=t.value;
 if(t.id==='setup-w'||t.id==='setup-h'){if(t.checkValidity()&&+t.value>=64){setupSize[t.id==='setup-w'?0:1]=+t.value;$('#setup-shape').style.aspectRatio=setupSize.join('/');$('#setup-dim').textContent=setupSize.join(' × ')+' px'}}
 if(t.id==='notes')state.notes=t.value;
 if(t.id==='ai')state.ai=t.value;
 if(t.name==='title'){state.title=t.value;state.resumeDirections=null;paint()}
 if(t.name==='weight'){state.weights[+t.dataset.id]=+t.value;t.closest('label').querySelector('output').value=t.value+'%'}
});
document.addEventListener('change',scheduleSave);
document.addEventListener('change',async e=>{
 const t=e.target;
 if(['refs','photo','background-upload','illustration-upload','setup-background-upload','setup-illustration-upload','canvas-image'].includes(t.id)){
  const files=[...t.files];if(!files.length)return;
  const illustrationUpload=t.id.endsWith('illustration-upload');
  const values=t.id.startsWith('setup-')?setupArtwork:state;
  if(illustrationUpload&&values===state&&state.posterDemo)return;
  const room=t.id==='refs'?3-state.refs.length:t.id==='canvas-image'?illustrationLimit-editorIllustrationCount():illustrationUpload?illustrationLimit-illustrations(values).length:1;
  if(files.length>room||files.some(f=>!validFile(f))){t.value='';return error('Choose up to '+room+' JPG or PNG file(s), max 8 MB each.')}
  try{const urls=await Promise.all(files.map(fileData));if(illustrationUpload||t.id==='canvas-image')urls.forEach((src,i)=>{uploadNames[src]=files[i].name});if(t.id==='refs'){state.example=false;state.posterDemo=false;state.refs.push(...urls.map(src=>({src})))}else if(t.id==='canvas-image'){
   if(urls.length>illustrationLimit-editorIllustrationCount())return error('You can upload up to 3 illustrations.');
   const layers=illustrationLayers(urls,'custom-'+Date.now()+'-',.15,.20,.65,.45);
   state.layer=layers.at(-1).id;state.tool='Text';
   return mutate(d=>d.layers.push(...layers));
  }else if(illustrationUpload){
   const current=illustrations(values);
   if(urls.length>illustrationLimit-current.length)return error('You can upload up to 3 illustrations.');
   const all=current.concat(urls);
   values.photo=all.shift();
   values.extraIllustrations=all;
  }else if(t.id.startsWith('setup-'))setupArtwork[t.id==='setup-background-upload'?'backgroundArt':'photo']=urls[0];else state[t.id==='background-upload'?'backgroundArt':'photo']=urls[0];render()}catch{error('Could not read the image.')}return
 }
 if(t.name==='layout'){state.layout=t.value;state.resumeDirections=null;state.resumeLayout=null;}
 if(t.name==='preference')state.preferences=t.checked?[...state.preferences,t.value]:state.preferences.filter(d=>d!==t.value);
 if(t.name==='tag'||t.name==='recipe-tag'){state.tags=t.checked?[...new Set([...state.tags,t.value])]:state.tags.filter(x=>x!==t.value);if($('#count'))$('#count').textContent=state.tags.length+' features selected';if(t.name==='recipe-tag'){state.resumeDirections=null;render()}}
 if(t.name==='keep'){const checked=[...dialog.querySelectorAll('[name=keep]:checked')];if(checked.length>2)t.checked=false;const n=3-dialog.querySelectorAll('[name=keep]:checked').length;dialog.querySelector('[data-action=confirm-regen]').textContent='Regenerate '+n+' cover'+(n===1?'':'s')}
 if(t.name==='size'){state.outputs=t.checked?[...state.outputs,+t.value].sort():state.outputs.filter(i=>i!==+t.value);render()}
 if(t.name==='sync'){state.sync=t.checked;render()}
 if(t.name==='override'){state.overrides[+t.dataset.id]=t.value;paint()}
 if(t.name==='property'){const key=t.dataset.key,val=t.value;if(positionUndo&&['x','y'].includes(key)){state.history.push(positionUndo);state.redo=[];positionUndo=null;render();return}if(t.type==='number'&&!t.checkValidity()){render();return}mutate(d=>{const l=d.layers.find(x=>x.id===state.layer);if(l&&!l.locked&&key==='scale'){const factor=Number(val)/100;l.w*=factor;l.h*=factor}else if(l&&!l.locked)l[key]=key==='size'?Number(val)/editorWidth():['x','y'].includes(key)?Number(val)/100:key==='weight'?Number(val):val})}
});
document.addEventListener('submit',e=>{if(e.target.id==='brief'){e.preventDefault();if(!state.posterDemo&&!state.title.trim()){error('Enter a cover title first.');return}const replace=state.resumeDirections?.length?state.resumeDirections:[0,1,2];state.resumeDirections=null;presetGeneration(replace)}});
window.addEventListener('hashchange',()=>{epoch++;if(location.hash!=='#generating'){clearInterval(progressTimer);generationRun=null;}render();window.scrollTo(0,0)});
async function download(){
 const files=[];
 for(const i of state.outputs){const [name,w,h]=sizes[i],c=document.createElement('canvas');await draw(c,outputDesign(i),w,h);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));files.push([name+'.png',new Uint8Array(await blob.arrayBuffer())])}
 const url=URL.createObjectURL(zip(files)),a=document.createElement('a');a.href=url;a.download='Coverix-covers.zip';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function zip(files){
 const chunks=[],central=[];let offset=0,centralSize=0;
 const bytes=(n)=>new Uint8Array(n),view=b=>new DataView(b.buffer);
 const crc=data=>{let n=-1;for(const x of data){n^=x;for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0)}return (n^-1)>>>0};
 for(const [name,data] of files){const key=new TextEncoder().encode(name),sum=crc(data),h=bytes(30),v=view(h),ch=bytes(46),cv=view(ch);
 v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,key.length,true);
 cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint32(16,sum,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,key.length,true);cv.setUint32(42,offset,true);
 chunks.push(h,key,data);central.push(ch,key);offset+=h.length+key.length+data.length;centralSize+=ch.length+key.length}
 const end=bytes(22),d=view(end);d.setUint32(0,0x06054b50,true);d.setUint16(8,files.length,true);d.setUint16(10,files.length,true);d.setUint32(12,centralSize,true);d.setUint32(16,offset,true);
 return new Blob([...chunks,...central,end],{type:'application/zip'});
}
let saveTimer;
const draftDB=new Promise((resolve,reject)=>{
 const request=indexedDB.open('coverix-demo-drafts',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
 request.onsuccess=()=>resolve(request.result);
 request.onerror=()=>reject(request.error);
});
draftDB.catch(()=>{});
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(saveSession,200)}
async function saveSession(){
 try{
  const db=await draftDB,route=location.hash.slice(1)||'home';
  const snapshot={...state,dirs:[...state.dirs],draft:null,history:state.history.slice(-10),redo:state.redo.slice(-10)};
  if(route==='generating'&&generationRun){
   for(const [i,design] of generationRun.ready)snapshot.dirs[i]=design;
   snapshot.resumeLayout=generationRun.template.id;
   snapshot.resumeDirections=generationRun.replace.filter(i=>!generationRun.ready.has(i));
  }
  db.transaction('drafts','readwrite').objectStore('drafts').put({state:snapshot,route,setupArtwork,setupSize,setupName,uploadNames},'current');
 }catch{}
}
window.addEventListener('pagehide',saveSession);
async function restoreSession(){
 try{
  const db=await draftDB;
  const draft=await new Promise((resolve,reject)=>{const r=db.transaction('drafts').objectStore('drafts').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  if(draft){
   Object.assign(state,draft.state);Object.assign(setupArtwork,draft.setupArtwork);Object.assign(uploadNames,draft.uploadNames);
   setupSize=draft.setupSize;setupName=draft.setupName;
   const route=location.hash.slice(1)||draft.route;
   if(route==='generating')history.replaceState(null,'',state.dirs.filter(Boolean).length===3&&!state.resumeDirections?.length?'#directions':'#recipe');
   else if(!location.hash&&route!=='home')history.replaceState(null,'','#'+route);
  }
 }catch{}
 render();
}
restoreSession();
