// OWNER: app agent. Interface used by main.js: progress, ready, fail, frame. player.js uses bind and the small notices.
import {goTo as goPlace,place} from '../place.js'
import {placeLines,placeNames,placeWords} from './place-words.js'
import {createGovernor} from './quality.js'
const words={
  zh:{title:'雨夜騎樓',lead:'晚上九點四十分，雨還在下。一百年後，這條街還在。',go:'點一下畫面，走進雨裡',street:'榕蔭街',roman:'Rongyin St.',
    load:{wait:'等電來',buildings:'砌起騎樓',shops:'掛上招牌',props:'停好機車',nature:'種下榕樹',atmosphere:'開始下雨',transit:'捷運進站',shaders:'調整燈光'},
    to:'往一百年後',back:'回到現在',crossing:'穿越中',roc:n=>`民國 ${n} 年`,
    tools:{mute:'靜音',photo:'拍照',stats:'地點',help:'操作',crouch:'蹲下',restart:'起點',hide:'隱藏'},
    hints:[['WASD','走路'],['滑鼠','看四周'],['Shift','跑步'],['C','蹲下'],['滾輪・右鍵','拉近'],['T','穿越'],['F','拍照'],['R','回起點'],['Esc','放開滑鼠']],
    pad:[['左搖桿','走路'],['右搖桿','看四周'],[0,'使用'],[1,'蹲下'],['RT','跑步'],['LT','拉近'],[3,'穿越'],[2,'拍照']],
    focus:'對焦',auto2:'自動',blur:'景深',none:'無',metres:n=>`${n} 公尺`,retry:n=>`有些檔案沒送到，正在自動重新載入（第 ${n} 次）`,
    muted:'已靜音',unmuted:'聲音已開啟',hidden:'介面已隱藏，再按 H 顯示',saved:'照片已儲存',notSaved:'照片無法儲存',shoot:'拍照',leave:'離開',choose:'要去哪裡？',stay:'留在老街',
    stats:'地點與設定',frame:'每幀時間',res:'解析度',draws:'繪製次數',tris:'三角形',quality:'畫質',where:'地點',thanks:'技術啟發自 ',auto:'自動',free:'按 Esc 放開滑鼠後可以調整',slowGpu:'畫面不順？瀏覽器可能在用內建顯示卡。到 Windows「設定 > 系統 > 顯示器 > 圖形」把瀏覽器設為「高效能」，再重開瀏覽器。',
    canvas:'雨夜的騎樓老街。點一下開始，用 WASD 走路，用滑鼠看四周，按 T 穿越到一百年後。',reload:'重新整理',
    errors:{webgpu:['今日公休','這個瀏覽器打不開 WebGPU，所以街上的燈亮不起來。',['改用新版 Chrome 或 Edge','到瀏覽器設定開啟「硬體加速」','更新顯示卡驅動程式']],
      lost:['突然停電','跟顯示卡的連線中斷了。重新整理就能回到街上。',['如果一直發生，請關掉其他吃顯示卡的程式','或把畫質調低']],
      load:['貨還沒到','有些檔案沒有載入成功。',['檢查網路連線','重新整理頁面']],
      other:['臨時休息','場景啟動時出了問題。',['重新整理頁面','更新瀏覽器後再試一次']]}},
  en:{title:'RAINY NIGHT ARCADE',lead:'It is 9:40 at night and still raining. A hundred years from now, the street is still here.',go:'Click to walk into the rain',street:'榕蔭街',roman:'Rongyin St.',
    load:{wait:'Waiting for power',buildings:'Raising the arcades',shops:'Hanging the signs',props:'Parking the scooters',nature:'Planting the banyans',atmosphere:'Starting the rain',transit:'Calling the train',shaders:'Adjusting the lights'},
    to:'100 years later',back:'Back to today',crossing:'Crossing',roc:n=>`ROC ${n}`,
    tools:{mute:'Mute',photo:'Photo',stats:'Places',help:'Keys',crouch:'Crouch',restart:'Restart',hide:'Hide'},
    hints:[['WASD','Walk'],['Mouse','Look'],['Shift','Run'],['C','Crouch'],['Wheel / right button','Zoom'],['T','Travel'],['F','Photo'],['R','Restart'],['Esc','Free mouse']],
    pad:[['Left stick','Walk'],['Right stick','Look'],[0,'Use'],[1,'Crouch'],['RT','Run'],['LT','Zoom'],[3,'Travel'],[2,'Photo']],
    focus:'Focus',auto2:'Auto',blur:'Blur',none:'Off',metres:n=>`${n} m`,retry:n=>`Some files did not arrive. Reloading by itself (try ${n})`,
    muted:'Sound off',unmuted:'Sound on',hidden:'Controls hidden. Press H to show them',saved:'Photo saved',notSaved:'The photo could not be saved',shoot:'Take photo',leave:'Leave',choose:'Where to?',stay:'Stay here',
    stats:'Places and settings',frame:'Frame time',res:'Resolution',draws:'Draw calls',tris:'Triangles',quality:'Quality',where:'Place',thanks:'Technically inspired by ',auto:'Auto',free:'Press Esc to free the mouse and change this',slowGpu:'Not smooth? The browser may be using integrated graphics. In Windows Settings > System > Display > Graphics, set your browser to High performance, then restart it.',
    canvas:'An old Taiwanese arcade street on a rainy night. Click to start, walk with WASD, look with the mouse, press T to travel 100 years ahead.',reload:'Reload',
    errors:{webgpu:['Closed today','This browser cannot start WebGPU, so the street lights stay dark.',['Use a current version of Chrome or Edge','Turn on hardware acceleration in the browser settings','Update your graphics driver']],
      lost:['Power cut','The connection to the graphics card was lost. Reload to return to the street.',['If it keeps happening, close other programs that use the graphics card','Or choose a lower quality']],
      load:['Delivery delayed','Some files did not load.',['Check your connection','Reload the page']],
      other:['Closed for now','Something went wrong while starting the scene.',['Reload the page','Update your browser and try again']]}}}
// Words of the mountain tea house, over those of the street.
const teaWords={
  zh:{title:'山城茶屋',lead:'晚上九點四十分，霧比雨還濃。一百年後，山還在這裡。',go:'點一下畫面，走上石階',street:'霧嶺巷',roman:'Wuling Ln.',
    load:{wait:'等霧散開','tea-ground':'整好山坡','tea-terrain':'砌起石階','tea-house':'蓋好茶屋','tea-props':'擺上茶具','tea-nature':'種下芒草','tea-vista':'鋪開山谷','tea-water':'接好水溝','tea-air':'開始起霧',shaders:'調整燈光'},
    hints:[['WASD','走路'],['滑鼠','看四周'],['E','使用'],['Shift','跑步'],['C','蹲下'],['滾輪・右鍵','拉近'],['T','穿越'],['F','拍照'],['R','回起點'],['Esc','放開滑鼠']],
    canvas:'霧雨中的山城茶屋。點一下開始，用 WASD 走路，用滑鼠看四周，按 E 使用眼前的東西，按 T 穿越到一百年後。'},
  en:{title:'MOUNTAIN TEA HOUSE',lead:'It is 9:40 at night and the fog is thicker than the rain. A hundred years from now, the mountain is still here.',go:'Click to climb the steps',street:'霧嶺巷',roman:'Wuling Ln.',
    load:{wait:'Waiting for the fog','tea-ground':'Shaping the slope','tea-terrain':'Laying the steps','tea-house':'Raising the tea house','tea-props':'Setting the table','tea-nature':'Planting the silvergrass','tea-vista':'Opening the valley','tea-water':'Clearing the drains','tea-air':'Letting the fog in',shaders:'Adjusting the lights'},
    hints:[['WASD','Walk'],['Mouse','Look'],['E','Use'],['Shift','Run'],['C','Crouch'],['Wheel / right button','Zoom'],['T','Travel'],['F','Photo'],['R','Restart'],['Esc','Free mouse']],
    canvas:'A tea house on a foggy mountain at night. Click to start, walk with WASD, look with the mouse, press E to use what you look at, press T to travel 100 years ahead.'}}
// Labels of things to use are written in Chinese where they are made; English visitors get these.
const useWords={'climb':['選擇要去的地方','Choose where to go'],'回老街':'Back to the street','拉開門':'Open the door','關門':'Close the door','推開窗':'Open the window','關上窗':'Close the window'}
export const translate=o=>Object.assign(useWords,o)
const store={get(k){try{return localStorage.getItem('qilou.'+k)}catch{return null}},set(k,v){try{localStorage.setItem('qilou.'+k,v)}catch{}}}
const levels=['auto','0.5','0.75','1','1.25','1.5']
const el=(tag,props={},...kids)=>{const {data,...rest}=props,e=Object.assign(document.createElement(tag),rest);for(const k in data)e.setAttribute(k,data[k]);e.append(...kids);return e}
const two=n=>String(n).padStart(2,'0')
const short=n=>n>=1e6?(n/1e6).toFixed(2)+' M':n>=1e3?(n/1e3).toFixed(1)+' K':String(n)

export function createUI(){
  const root=document.getElementById('ui'),body=document.body,query=new URLSearchParams(location.search)
  const zh=/^zh/i.test(query.get('lang')||navigator.language||'zh'),L=zh?'zh':'en',t={...words[L],...(place.tea?teaWords[L]:{}),...placeWords[place.id]?.[L]},named=id=>placeNames[id][zh?0:1]
  const pinned=query.get('uitest')==='1'?query.get('uistate'):null
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=named(place.id)
  const title=document.getElementById('title'),status=document.getElementById('status'),canvas=document.getElementById('view')
  const chars=[...title.querySelectorAll('.chars text')]
  if(place.tea)[...placeNames[place.id][0]].forEach((c,i)=>{chars[i].textContent=c})
  for(const e of title.querySelectorAll('[data-t]'))e.textContent=t[e.dataset.t]
  // Break lines between sentences, not inside them.
  title.querySelector('.lead').replaceChildren(...t.lead.split(/(?<=[。.] ?)(?=\S)/).map(x=>el('span',{textContent:x})))
  canvas.setAttribute('aria-label',t.canvas);canvas.setAttribute('role','application')

  // Loading: the tube draws itself around the sign and the characters strike one by one.
  let goal=2,shown=0,step='wait',failed=false,isReady=false
  function paintProgress(){
    title.style.setProperty('--p',(shown/100).toFixed(3))
    chars.forEach((c,i)=>c.classList.toggle('lit',shown>=[16,38,62,86][i]))
    status.textContent=`${t.load[step]||t.load.wait}… ${Math.floor(shown)}%`
  }
  // Creep a little past the last report, so that a long step does not look frozen.
  const creep=setInterval(()=>{if(pinned)return;shown=Math.max(shown,Math.min(99,shown+(goal+5-shown)*.06));paintProgress()},120)
  paintProgress()

  // Permanent plates
  const year=el('span'),clock=el('span'),roc=el('small')
  const plates=el('div',{id:'place',className:'hud'},el('div',{className:'plate name'},el('b',{textContent:t.street}),el('span',{textContent:t.roman})),el('div',{id:'led'},el('span',{},clock,' ',year),roc))
  const goTo=el('b'),goYear=el('span'),bar=el('i')
  const travelBtn=el('button',{type:'button',id:'travel',className:'plate hud',onclick:travel,data:{'aria-keyshortcuts':'T'}},goTo,goYear,el('kbd',{textContent:'T',ariaHidden:'true'}),bar)
  const tool=(name,key,fn,cls='')=>el('button',{type:'button',className:'tool '+cls,onclick:()=>{fn();if(!body.classList.contains('touch'))canvas.focus({preventScroll:true})},data:key?{'aria-keyshortcuts':key}:{}},t.tools[name],...(key?[el('kbd',{textContent:key,ariaHidden:'true'})]:[]))
  const buttons={mute:tool('mute','M',mute),photo:tool('photo','F',()=>photo(true)),stats:tool('stats','P',toggleStats),help:tool('help','',()=>help(),'desk'),
    crouch:tool('crouch','C',()=>link?.player.toggleCrouch(),'thumb'),restart:tool('restart','R',()=>link?.player.restart()),hide:tool('hide','H',hide,'desk')}
  for(const k of ['mute','stats','crouch'])buttons[k].setAttribute('aria-pressed','false')
  const tools=el('div',{id:'tools',className:'hud'},...Object.values(buttons))
  const hints=el('div',{id:'hints',className:'hud'})
  const fps=el('b',{textContent:'–'}),cells={frame:el('dd'),res:el('dd'),draws:el('dd'),tris:el('dd')},graph=el('canvas',{width:252,height:34,data:{'aria-hidden':'true'}})
  const quality=el('select',{id:'quality'},...levels.map(v=>el('option',{value:v,textContent:v==='auto'?t.auto:v+'×'})))
  // Another place: loads its page, in the year one is in.
  const where=el('select',{id:'where',onchange(){if(where.value!==place.id){link?.player.release();root.classList.add('leaving');goPlace(where.value,!!link?.actions.later)}}},...Object.keys(placeNames).map(k=>el('option',{value:k,textContent:named(k)})));where.value=place.id
  const stats=el('section',{id:'stats',className:'hud',hidden:true,data:{'aria-label':t.stats}},el('h2',{},t.stats,fps),graph,
    el('dl',{},...Object.entries(cells).flatMap(([k,dd])=>[el('dt',{textContent:t[k]}),dd])),el('label',{},t.where,where),el('label',{},t.quality,quality),el('p',{className:'note'},t.thanks,el('a',{href:'https://github.com/norio/tokyo-platform',target:'_blank',rel:'noopener',textContent:'norio/tokyo-platform'})),el('p',{className:'note desk',textContent:t.free}))
  const stick=el('div',{id:'stick',className:'hud'}),toast=el('div',{id:'toast',data:{role:'status'}}),cutter=el('div',{id:'cut'})
  // Photo mode. The focus slider runs over log(distance); far left hands it back to whatever is in the centre.
  const back=e=>{e.target.blur();canvas.focus({preventScroll:true})}   // so that the keys walk again
  const focusAt=el('input',{type:'range',min:-.02,max:1,step:.005,value:-.02,data:{'aria-label':t.focus},oninput(){focusTo(+this.value)},onpointerup:back}),focusText=el('b')
  const blurAt=el('input',{type:'range',min:0,max:1,step:.05,data:{'aria-label':t.blur},oninput(){blurTo(+this.value)},onpointerup:back}),blurText=el('b')
  const shootKey=el('kbd',{textContent:'Enter'}),leaveKey=el('kbd',{textContent:'F'}),focusKey=el('kbd',{textContent:'Z X'}),blurKey=el('kbd',{textContent:'B'})
  const frameBox=el('div',{id:'photo',onpointermove:()=>wake(),onpointerdown:()=>wake()},el('div',{className:'corners'}),el('div',{className:'spot'}),el('div',{className:'bar'},
    el('button',{type:'button',className:'tool',onclick:()=>{wantPhoto=true}},t.shoot,shootKey),
    el('label',{className:'dial'},el('span',{},t.focus,focusText,focusKey),focusAt),el('label',{className:'dial'},el('span',{},t.blur,blurText,blurKey),blurAt),
    el('button',{type:'button',className:'tool',onclick:()=>photo(false)},t.leave,leaveKey)))
  const prompt=el('button',{type:'button',id:'use',className:'plate',hidden:true,onclick:()=>{ui.onUse?.();if(!body.classList.contains('touch'))canvas.focus({preventScroll:true})}},el('span'),el('kbd',{textContent:'E',ariaHidden:'true'})),travelKey=travelBtn.querySelector('kbd')
  // The sign at the temple: where to go from here. Keys 1-4, arrows, click, tap or gamepad; Esc and E close it.
  const go=id=>{link?.player.release();root.classList.remove('choosing');root.classList.add('leaving');setTimeout(()=>goPlace(id,!!link?.actions.later),350)}
  const roads=Object.keys(placeNames).filter(k=>k!==place.id).map((k,i)=>el('button',{type:'button',className:'plate road',onclick:()=>go(k)},el('kbd',{textContent:i+1,ariaHidden:'true'}),el('b',{textContent:named(k)}),el('span',{textContent:placeLines[k][zh?0:1]})))
  const signpost=el('div',{id:'signpost',hidden:true,data:{role:'dialog','aria-modal':'true','aria-label':t.choose},onpointerdown(e){if(e.target===signpost)choose(false)}},el('section',{},el('h2',{textContent:t.choose}),...roads,el('button',{type:'button',className:'tool',onclick:()=>choose(false)},t.stay,el('kbd',{textContent:'Esc'}))))
  function choose(on=true){
    if(on===!signpost.hidden)return
    signpost.hidden=!on;root.classList.toggle('choosing',on);link?.player.release()
    if(on){document.exitPointerLock?.();roads[0].focus({preventScroll:true})}else{canvas.focus({preventScroll:true});link?.player.resume()}
  }
  const stepRoad=n=>{const i=roads.indexOf(document.activeElement);roads[(i<0?0:i+n+roads.length)%roads.length].focus({preventScroll:true})}
  // Heard before everything else on the page, so that nobody walks or travels behind the sign.
  addEventListener('keydown',e=>{
    if(signpost.hidden||e.ctrlKey||e.metaKey||e.altKey)return
    e.stopImmediatePropagation();if(e.code==='Tab'||e.code==='Enter'||e.code==='Space')return
    e.preventDefault();if(e.repeat)return
    const n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1]
    if(n)roads[n-1]?.click();else if(e.code==='Escape'||e.code==='KeyE')choose(false)
    else if(e.code==='ArrowDown'||e.code==='KeyS')stepRoad(1);else if(e.code==='ArrowUp'||e.code==='KeyW')stepRoad(-1)
  },true)
  root.append(signpost,plates,prompt,tools,stats,hints,stick,travelBtn,toast,frameBox,cutter)

  // The device used last decides which keys the plates name. Nothing pops up when another one is plugged in.
  let device='',letters=null
  function input(kind,pad){
    if(kind===device&&(kind!=='pad'||pad.letters===letters))return
    device=kind;letters=pad?.letters;body.classList.toggle('touch',kind==='touch');body.classList.toggle('pad',kind==='pad')
    const on=kind==='pad',key=k=>typeof k==='number'?letters[k]:k
    prompt.lastChild.textContent=on?letters[0]:'E';travelKey.textContent=on?letters[3]:'T';shootKey.textContent=on?letters[0]:'Enter';leaveKey.textContent=on?letters[1]:'F';focusKey.textContent=on?'◀ ▶':'Z X';blurKey.textContent=on?'▲ ▼':'B'
    hints.replaceChildren(...(on?t.pad:t.hints).map(([k,w])=>el('span',{},el('kbd',{textContent:key(k)}),w)))
  }
  input(matchMedia('(pointer:coarse)').matches?'touch':'key')
  addEventListener('pointerdown',e=>input(e.pointerType==='touch'?'touch':'key'),true)
  addEventListener('pointermove',e=>{if(device==='pad'&&e.pointerType==='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>4)input('key')},true)
  addEventListener('keydown',()=>input('key'),true)

  let link=null,age=0,later=false,walked=0,wantPhoto=false,toastTimer=0,photoTimer=0,hintTimer=0
  function say(text,ms=2400){toast.textContent=text;toast.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('on'),ms)}
  function restartAnimation(e,name){e.classList.remove(name);void e.offsetWidth;e.classList.add(name)}
  function help(show=hints.classList.contains('gone')){hints.classList.toggle('gone',!show);walked=0;clearTimeout(hintTimer);if(show)hintTimer=setTimeout(()=>hints.classList.add('gone'),30000)}
  function mute(){const m=!!link?.audio.toggleMute();buttons.mute.setAttribute('aria-pressed',String(m));say(m?t.muted:t.unmuted)}
  function hide(){const h=root.classList.toggle('bare');if(h)say(t.hidden)}
  function travel(){
    link?.player.begin()
    if(age>0&&age<1){restartAnimation(travelBtn,'refuse');return}
    root.classList.remove('bare');link?.actions.travel()
  }
  function photo(on){
    root.classList.toggle('photo',on);wantPhoto=false;frameBox.classList.remove('flash');wake()
    if(on){link?.player.begin();seen=0;focusTo(-1);blurTo(blur)}
  }
  function wake(){clearTimeout(photoTimer);frameBox.classList.remove('quiet');if(root.classList.contains('photo')&&device!=='touch')photoTimer=setTimeout(()=>frameBox.classList.add('quiet'),3500)}
  // Lens of the photo mode, read by the renderer as shared.lens. Without blur there is no lens, and it costs nothing.
  const NEAR=.4,FAR=60,metres=v=>NEAR*(FAR/NEAR)**v,slot=m=>Math.min(1,Math.max(0,Math.log(m/NEAR)/Math.log(FAR/NEAR)))
  let focus=0,seen=0,blur=Math.min(1,Math.max(0,+(store.get('blur')??.4)||0)),lens={focus:4,blur:0},told=''
  function focusTo(v){focus=v<0?0:metres(v);focusAt.value=Math.max(-.02,v);told='';wake()}
  function blurTo(v){blur=Math.min(1,Math.max(0,Math.round(v*20)/20));blurAt.value=blur;blurText.textContent=blur?Math.round(blur*100)+'%':t.none;store.set('blur',blur);wake()}
  // Both by keys or pad: focus starts from the distance in view, then moves in even steps.
  const nudge=d=>focusTo(Math.min(1,Math.max(0,slot(focus||seen||4)+d*.04)))
  function look(shared,dt){
    if(!root.classList.contains('photo')){shared.lens=null;return}
    // Automatic focus travels like a hand on the ring, so that it never jumps between near and far.
    const aim=Math.min(FAR,Math.max(NEAR,link?.player.ahead?.()||12));seen=seen?seen*(aim/seen)**(1-Math.exp(-5*dt)):aim
    lens.focus=focus||seen;lens.blur=blur;shared.lens=blur?lens:null
    const m=lens.focus,s=(focus?'':t.auto2+' ')+(m>=FAR*.97?'∞':t.metres(m.toFixed(m<10?1:0)));if(s!==told)focusText.textContent=told=s
  }
  // Buttons of the gamepad. Returns true when the press is spent here.
  function padKey(k){
    if(!signpost.hidden){if(k==='use')document.activeElement?.click?.();else if(k==='crouch')choose(false);else if(k==='up'||k==='left')stepRoad(-1);else if(k==='down'||k==='right')stepRoad(1);return true}
    const inPhoto=root.classList.contains('photo')
    if(inPhoto){if(k==='use')wantPhoto=true;else if(k==='crouch'||k==='photo')photo(false);else if(k==='left'||k==='right')nudge(k==='left'?-1:1);else if(k==='up'||k==='down')blurTo(blur+(k==='up'?.1:-.1));else return false;return true}
    if(k==='travel')travel();else if(k==='photo')photo(true);else if(k==='help')help();else return false
    return true
  }
  // Runs in the same task as the render, while the canvas still holds the picture.
  function capture(){
    wantPhoto=false
    const c=el('canvas',{width:canvas.width,height:canvas.height})
    c.getContext('2d').drawImage(canvas,0,0)
    c.toBlob(b=>{
      if(!b)return say(t.notSaved)
      const d=new Date(),a=el('a',{href:URL.createObjectURL(b),download:`qilou-${2026+Math.round(age*100)}-${d.getFullYear()}${two(d.getMonth()+1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}.png`})
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);say(t.saved)
    },'image/png')
    restartAnimation(frameBox,'flash')
  }

  // Quality. Auto is decided in quality.js.
  let hinted=false,mode=store.get('quality'),stuck=0
  // What was found last time is where one starts: no visible change after loading. A weak GPU starts low at once.
  let known=null;try{const k=JSON.parse(store.get('auto')||'null');if(k&&Date.now()-k.at<12096e5&&k.level>=.5&&k.level<=1)known=k}catch{}
  let governor=null
  if(!levels.includes(mode))mode='auto'
  quality.value=mode
  function setQuality(q){if(!link||link.actions.quality===q)return;link.actions.quality=q;link.actions.layout?.()}
  quality.onchange=()=>{mode=quality.value;store.set('quality',mode);governor?.ignore(2);setQuality(mode==='auto'?governor.level:+mode);quality.blur();canvas.focus({preventScroll:true})}
  function adapt(ms,speed){
    if(mode!=='auto'||!governor)return
    // The title, a crossing and a photograph are no measure of the walk.
    if(!body.classList.contains('started')||age>0&&age<1||root.classList.contains('photo')){governor.ignore();return}
    // Once, and only when nothing else helps.
    if(!hinted&&governor.level<=.5&&ms<400){stuck=ms>30?stuck+ms:Math.max(0,stuck-ms);if(stuck>6000){hinted=true;say(t.slowGpu,14000)}}
    const l=governor.frame(ms,speed>.5);if(!l)return
    setQuality(l);store.set('auto',JSON.stringify({level:l,slow:governor.slow,at:Date.now()}))
  }
  document.addEventListener('visibilitychange',()=>governor?.ignore(2));addEventListener('focus',()=>governor?.ignore(1))
  let area=innerWidth*innerHeight;addEventListener('resize',()=>{const a=innerWidth*innerHeight,k=a/area;if(k>1.3||k<.77){area=a;governor?.forget()}else governor?.ignore()})

  const history=new Float32Array(84),pen=graph.getContext('2d');let head=0,sum=0,count=0,lastFrame=0,lastPaint=0,autoReset=true
  function toggleStats(show=stats.hidden){
    stats.hidden=show!==true;buttons.stats.setAttribute('aria-pressed',String(!stats.hidden));sum=count=0
  }
  buttons.stats.onclick=()=>toggleStats(stats.hidden)
  function paintStats(renderer,calls,tris){
    const ms=sum/Math.max(1,count);sum=count=0
    fps.textContent=Math.round(1000/ms)+' FPS';cells.frame.textContent=ms.toFixed(1)+' ms'
    cells.res.textContent=`${canvas.width}×${canvas.height}`;cells.draws.textContent=calls;cells.tris.textContent=short(tris)
    pen.clearRect(0,0,252,34);pen.fillStyle='#b3261e';pen.fillRect(0,34-16.7*.68,252,1)
    for(let i=0;i<84;i++){const v=history[(head+i)%84],h=Math.min(33,v*.68);pen.fillStyle=v>21?'#b3261e':'#134b86';pen.fillRect(i*3,34-h,2,h)}
  }

  let yearShown=-1,minute=-1,wasLater=null,wasCross=null
  function paintTime(a,isLater,time){
    const y=2026+Math.round(a*100),cross=a>0&&a<1,m=Math.floor(time/60)+(a<.5?21*60+40:6*60+10)
    if(y!==yearShown){yearShown=y;year.textContent=y;roc.textContent=t.roc(y-1911);body.classList.toggle('later',a>=.5)}
    if(m!==minute){minute=m;clock.textContent=`${two(Math.floor(m/60)%24)}:${two(m%60)}`}
    if(isLater!==wasLater||cross!==wasCross){
      wasLater=isLater;wasCross=cross;root.classList.toggle('crossing',cross);travelBtn.setAttribute('aria-disabled',String(cross))
      goTo.textContent=cross?t.crossing:isLater?t.back:t.to;goYear.textContent=isLater&&!cross?'2126 → 2026':cross?(isLater?'→ 2126':'→ 2026'):'2026 → 2126'
    }
    bar.style.transform=`scaleX(${cross?(isLater?a:1-a):0})`
  }
  paintTime(0,false,0)

  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat&&!(e.code==='KeyZ'||e.code==='KeyX')||!isReady||failed||e.target.closest?.('select'))return
    const inPhoto=root.classList.contains('photo')
    if(inPhoto&&e.code==='KeyZ')nudge(-1);else if(inPhoto&&e.code==='KeyX')nudge(1);else if(inPhoto&&e.code==='KeyB')blurTo(blur>=1?0:blur<.4?.4:blur<.7?.7:1)
    else if(e.code==='KeyT'){e.preventDefault();travel()}
    else if(e.code==='KeyM'){link?.player.begin();mute()}
    else if(e.code==='KeyH')hide()
    else if(e.code==='KeyP')toggleStats(stats.hidden)
    else if(e.code==='KeyF')photo(!inPhoto)
    else if(e.key==='?')help()
    else if(e.code==='Escape'&&inPhoto)photo(false)
    else if(e.code==='Enter'){
      if(inPhoto){if(e.target.closest?.('button'))return;e.preventDefault();wantPhoto=true}
      else if(!body.classList.contains('started')){e.preventDefault();link?.player.begin()}
    }
  })

  function fail(e,kind){
    if(failed)return
    failed=true;clearInterval(creep)
    const m=String(e?.message||e)
    kind??=/中斷|lost/i.test(m)?'lost':!navigator.gpu||/webgpu|adapter/i.test(m)?'webgpu':/fetch|import|network|module script|worker failed/i.test(m)?'load':'other'
    const n=kind==='load'&&window.__retry?.()
    if(n){status.textContent=t.retry(n);return}
    const [head,text,tips]=t.errors[kind],again=el('button',{type:'button',className:'plate',textContent:t.reload,onclick:()=>window.__again?window.__again():location.reload()})
    if(document.pointerLockElement)document.exitPointerLock()
    root.className='';root.replaceChildren(el('section',{className:'shutter',data:{role:'alert'}},el('div',{className:'notice'},el('h1',{textContent:head}),el('p',{textContent:text}),el('ul',{},...tips.map(s=>el('li',{textContent:s}))),again,
      el('pre',{textContent:kind==='webgpu'||kind==='lost'?'':m}))))
    again.focus()
  }
  function ready(){isReady=true;clearInterval(creep);shown=100;paintProgress();body.classList.add('ready')}
  let offered=null
  const ui={
    onUse:null,
    text:k=>Array.isArray(useWords[k])?useWords[k][zh?0:1]:k,
    used(it){ui.onUsed?.(it);prompt.classList.remove('hit');void prompt.offsetWidth;prompt.classList.add('hit')},
    prompt(s){if(s===offered)return;offered=s;prompt.hidden=!s;if(s)prompt.firstChild.textContent=zh?s:useWords[s]||s},
    leave(){link?.player.release();root.classList.add('leaving')},
    progress(p,name){if(pinned)return;goal=Math.max(goal,p);if(p>shown)shown=p;if(t.load[name])step=name;paintProgress()},
    ready(){if(!pinned||pinned==='title')ready()},
    fail(e){if(!pinned)fail(e)},
    frame({dt,renderer,shared,player,later:l}){
      if(failed)return
      const now=performance.now(),ms=now-lastFrame;lastFrame=now
      age=shared.age;later=l;paintTime(age,later,shared.time)
      if(wantPhoto)capture()
      look(shared,dt)
      const info=renderer.info
      if(ms<1000){
        adapt(ms,player.speed)
        if(!stats.hidden){
          history[head]=ms;head=(head+1)%84;sum+=ms;count++
          if(!info.autoReset&&now-lastPaint>300){lastPaint=now;paintStats(renderer,info.render.drawCalls,info.render.triangles)}
        }
      }
      // Count every pass of a frame while the panel is open, not only the last one.
      if(!stats.hidden){if(info.autoReset){autoReset=true;info.autoReset=false}info.reset()}
      else if(!info.autoReset&&autoReset){info.autoReset=true;autoReset=false}
    },
    // Called by player.js
    bind(l){
      link=l;if(l.actions.fixed)return
      governor=createGovernor(known||{level:l.actions.weak?.625:1});l.actions.quality=mode==='auto'?governor.level:+mode
    },
    choose,input,pad:padKey,get device(){return device},
    started(){body.classList.add('started');help(true)},
    walked(d){walked+=d;if(walked>9&&!hints.classList.contains('gone'))help(false)},
    locked(on){root.classList.toggle('locked',on)},
    crouched(on){buttons.crouch.setAttribute('aria-pressed',String(on))},
    cut(){restartAnimation(cutter,'on')},
    stick(x,y,dx,dy,run){
      if(x==null){stick.style.cssText='';stick.classList.remove('run');return}
      stick.style.left=x+'px';stick.style.top=y+'px';stick.style.setProperty('--x',dx+'px');stick.style.setProperty('--y',dy+'px');stick.classList.toggle('run',!!run)
    }
  }
  // Fixed states for checking the page: ?uitest=1&uistate=loading|title|hud|stats|photo|error (&uierr=webgpu|lost|load|other)
  if(pinned==='loading'){shown=+query.get('uip')||55;step='shops';paintProgress()}
  else if(pinned==='error')fail(Error('uitest'),query.get('uierr')||'webgpu')
  else if(pinned&&pinned!=='title'){ready();ui.started();if(pinned==='stats')toggleStats(true);if(pinned==='photo')photo(true)}
  return ui
}
