
'use strict'
const $=id=>document.getElementById(id), txt=value=>String(value==null?'':value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fmt=n=>+n.toFixed(1),R=Math.round,clip=x=>Math.min(100,Math.max(0,x)),zero=n=>String(n).padStart(2,'0'),dayKey=d=>`${d.getFullYear()}-${zero(d.getMonth()+1)}-${zero(d.getDate())}`,today=()=>dayKey(new Date()),native=!!window.Pocket
function shift(key,n){const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dayKey(d)}
const icons={
 plus:'M12 5v14M5 12h14',camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 img:'M3 4h18v16H3zM4 16l5-5 5 5 3-3 4 4M18 8a1.7 1.7 0 1 1-3.4 0A1.7 1.7 0 1 1 18 8z',
 code:'M2 7V3h4m12 0h4v4M2 17v4h4m12 0h4v-4M6 7v10M10 7v10M13 7v10M17 7v10',
 home:'M11 2c0 6-6 7-6 13a7 7 0 0 0 14 0c0-4-2-6-3-7 0 2-1 3-2 3 1-4 0-7-3-9ZM10 21c-2-3 1-5 2-7 2 2 4 4 2 7',
 book:'M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2zm0 14a2 2 0 0 1 2-2h12M9 8h6M9 11h4',
 chart:'M3 18l6-7 5 3 6-9M15 5h5v5M5 5V2M3.5 3.5h3',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z',
 drop:'M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13ZM8 15q0 3 3 3',
 x:'M6 6l12 12M6 18L18 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',edit:'M3 21l5-1 13-13-4-4L4 16zM14 6l4 4M4 16l4 4',minus:'M5 12h14',
 fork:'M5 3v6q0 3 3 3t3-3V3M8 3v18M19 21V3q-5 2-4 11h4',shoe:'M4 6l5 4q2-2 5 0l3 4 4 1v4H3V6ZM4 16h11',
 heart:'M12 21C7 17 2 13 2 8a5 5 0 0 1 10 0 5 5 0 0 1 10 0c0 5-5 9-10 13z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 3V1m0 22v-2M1 12h2m18 0h2',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5M12 7h.01',check:'M4 12l5 5L20 6',
 scan:'M3 9V6a3 3 0 0 1 3-3h3m6 0h3a3 3 0 0 1 3 3v3M3 15v3a3 3 0 0 0 3 3h3m6 0h3a3 3 0 0 0 3-3v-3M3 12h18',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 leaf:'M4 20l11-11M6 18C-2 5 14 6 20 3c0 8-1 17-14 15z'
}
function I(n,s=21,color='currentColor',fill='none'){return `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill}" stroke="${color}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[n]}"/></svg>`}
function dish(i,s=43){return `<svg width="${s}" height="${s}" viewBox="0 0 60 60" stroke="#303849" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${[
`<circle cx="29" cy="30" r="25" fill="#e9edf7"/><circle cx="29" cy="30" r="20" fill="#fcfbf9" stroke="#a0aabd"/><path d="M10 24q4-6 8-3l22 22q1 4-5 6L10 24" fill="#ea9796"/><path d="M12 23l24 23" stroke="white"/><path d="M42 12c13 6 10 16 4 19s-7 9-14 5-9-11-6-16 8-11 16-8" fill="#fffefa"/><circle cx="37" cy="24" r="7" fill="#ffca52"/>`,
`<path d="M22 12q-5-5 0-9m8 10q-5-5 0-9m8 12q-5-5 0-9" fill="none" stroke="#7d8ea3"/><path d="M12 30q-1-10 8-11 4-6 13-3 8-1 13 6 5 1 5 8z" fill="#fffefa"/><path d="M19 24l3-1m6-2 2 1m11 2 2 1m-11 1 2 0" stroke="#acb5ca"/><path d="M20 47h20v6H20z" fill="#d2905f"/><path d="M5 29H55Q52 50 30 50Q8 50 5 29Z" fill="#edbd8c"/><path d="M6 33h48" stroke="#fef3df" stroke-width="3"/>`,
`<path d="M9 27C4 20 11 13 16 15q0-9 9-6 6-4 11 5l6 11" fill="#8bc984"/><path d="M23 30l10-15q8-8 15 1l-2 15" fill="#f7aa82"/><path d="M34 17l7 7m-10-2 6 6" stroke="#fff7e2"/><circle cx="46" cy="26" r="7" fill="#e97878"/><path d="M19 45h22v6H19Z" fill="#a3aec4"/><path d="M5 27H55Q53 47 30 47Q7 47 5 27Z" fill="#c4cee4"/><path d="M9 32h42" stroke="white" stroke-width="2.5"/>`,
`<path d="M12 28l5 24h26l5-24" fill="#a9c5e6"/><path d="M20 34l3 15m7-14v14m10-15-3 15" stroke="white" stroke-width="2"/><path d="M14 31c-10-1-6-12 1-12-1-7 7-7 12-9 3-1 3-4 3-5 5 0 14 7 11 12 10-1 16 11 6 14z" fill="#eea9b7"/><path d="M15 19q11 1 20-6m6 4q-4 7-19 8" fill="none"/><circle cx="35" cy="7" r="4" fill="#d1575b"/>`
][i]}</svg>`}
// Older Chromium WebViews support gap only on grids.
const spacer=document.createElement('div')
spacer.style.cssText='position:absolute;display:flex;flex-direction:column;gap:1px;visibility:hidden'
spacer.appendChild(document.createElement('i'));spacer.appendChild(document.createElement('i'));document.body.appendChild(spacer)
if(!spacer.scrollHeight)document.documentElement.classList.add('legacy');spacer.remove()
const mealNames=['早餐','午餐','晚餐','加餐'],macroNames=['蛋白质','碳水','脂肪'],colors=['#4aa44e','#f4a03e','#f1c742'],pastel=['#d9f0d8','#ffead0','#fff2bd'],weekdays='日一二三四五六'
const empty=()=>({version:1,goal:[2000,90,265,65,2000],daily:{},custom:[],products:{},saved:[],pref:[]})
let db=empty(),date=today(),page=0,meal=0,noticeTimer,modalBack,draft=null,tempPhoto='',editing=-1,photoToken=0,selectedCode='',pendingIndex=-1,results=[],picture='',editDate='',activeDays=7
try{db=JSON.parse(native?Pocket.read():localStorage.getItem('shiguang'))||db}catch(e){}
function store(){try{const s=JSON.stringify(db);if(native){if(!Pocket.save(s))throw Error()}else localStorage.setItem('shiguang',s);return true}catch(e){notice('保存失败，空间可能不足，请先导出备份');return false}}
function daily(key=date){return db.daily[key]||{meals:[],activity:[],water:[],weight:null}}
function write(){if(!db.daily[date])db.daily[date]=daily();return db.daily[date]}
function notice(str){$('toast').textContent=str;$('toast').classList.add('open');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').classList.remove('open'),2500)}
function closeSheet(){lookup=null;$('modal').hidden=true;$('modal').innerHTML='';modalBack=null;photoToken++;session={};picture=tempPhoto='';options=[]}
function goBack(){if(!$('modal').hidden){if(modalBack)modalBack();else closeSheet();return true}if(page){switchTab(0);return true}return false}
function sheet(title,body,back=null){modalBack=back;
 if(picture&&/食物|营养明细|营养详情|数据来源|纠正|删除这餐/.test(title)){
   body=`<div class="inlinePhoto"><img src="${txt(picture)}"><div class="grow"><b>${txt(draft.map(f=>f.name).join('、')||'这张照片')}</b><small>${mealNames[meal]} · ${date}</small></div></div>`+body
 }
 let m=$('modal');m.hidden=false;m.onclick=e=>{if(e.target===m)goBack()};m.innerHTML=`<div class="sheet"><div class="sheetHandle"></div><div class="sheetHead">${back?`<button style="margin-right:10px" onclick="goBack()">${I('left')}</button>`:''}<h2>${title}</h2><button aria-label="关闭" onclick="closeSheet()" class="iconbtn">${I('x',18)}</button></div>${body}</div>`}
function tag(t,cb,on=false){return `<button class="tag ${on?'on':''}" onclick="${cb}">${t}</button>`}
function field(title,id,val,type='number',attrs=''){return `<label>${title}<input id="${id}" type="${type}" value="${txt(val)}" ${attrs} ${type==='number'?'step="any" inputmode="decimal"':''}></label>`}
function primary(title,cb,s=''){return `<button class="${s||'primary'}" onclick="${cb}">${title}</button>`}
function opt(title,cb,icon,extra=''){return `<button class="listLine" onclick="${cb}">${I(icon,21)}<span class="grow">${title}</span><span class="dim">${extra}</span>${I('right',16)}</button>`}
function track(v,c){return `<div class="track"><div style="width:${clip(v)}%;background:${c}"></div></div>`}
function total(items){return items.reduce((a,item)=>a.map((n,i)=>n+item.n[i]*item.grams/100),[0,0,0,0])}
function sums(day){return day.meals.reduce((n,m)=>{let t=total(m.items);return n.map((q,i)=>q+t[i])},[0,0,0,0])}
function water(day){return day.water.reduce((n,q)=>n+q.ml,0)}
function burned(day){return day.activity.reduce((n,q)=>n+q.kcal,0)}
function amount(n){return n?fmt(n):'0'}
function activeMeal(){let h=new Date().getHours();return h<5?3:h<11?0:h<15?1:h<21?2:3}
function ring(value,title,arcs){let pos=0;return `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="53" fill="none" stroke="#edf0f3" stroke-width="9"/>${arcs.map(([f,c])=>{let offset=pos;pos+=f;return f>0?`<circle cx="60" cy="60" r="53" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="${arcs.length===1?'round':'butt'}" stroke-dasharray="${f*3.3301} 334" stroke-dashoffset="${-offset*3.3301}" transform="rotate(-90 60 60)"/>`:''}).join('')}</svg><div class="ringValue"><b>${value}</b><small>${title}</small></div></div>`}
function summary(t,b){const g=db.goal,e=R(t[0]),rem=g[0]-e+b;return `<div class="card panel"><div class="summary"><div><div class="kicker">${I('fork',15,'#628d79')}已吃</div><div class="num">${e}</div></div>${ring(Math.abs(rem),rem>=0?'剩余大卡':'超出大卡',[[clip(e/(g[0]+b)*100),rem<0?'#eea253':'#426790']])}<button onclick="activitySheet()"><div class="kicker">${I('home',16,'#df853b','#f8b250')}运动</div><div class="num">${b}</div></button></div><div class="macros">${macroNames.map((name,i)=>`<div><div><span class="bead" style="background:${colors[i]}"></span>${name}</div>${track(t[i+1]/g[i+1]*100,colors[i])}<div class="macroNum"><b>${fmt(t[i+1])}</b><small> / ${g[i+1]} g</small></div></div>`).join('')}</div><button class="scanCTA" onclick="start()">${I('scan',21)}拍照识别食物<small>${native?modeName():'记录饮食'}</small>${I('right',16)}</button></div>`}
function dayPicker(){sheet('选择日期',`<div class="stack">${field('查看或补记','daypick',date,'date')}${primary('查看记录','setDateTo($(&quot;daypick&quot;).value)')}${primary('回到今天','setDateTo(today())','soft')}</div>`)}
function setDateTo(k){if(!k||isNaN(Date.parse(k)))return;date=k;closeSheet();render()}
function home(){
 const d=daily(),t=sums(d),wd=new Date(date+'T12:00:00').getDay(),wgt=water(d)
 return `<div class="top spread"><h1 class="brand">食光<span>Meal Lens</span></h1><div class="row daySwitch"><button aria-label="上一周" onclick="setDateTo(shift(date,-7))">${I('left',17)}</button><button onclick="dayPicker()">${date===today()?'今天':date.slice(5).replace('-',' / ')}</button><button aria-label="下一周" onclick="setDateTo(shift(date,7))">${I('right',17)}</button></div></div>
 <div class="week">${[0,1,2,3,4,5,6].map(i=>{let k=shift(date,i-wd);return `<button class="${k===date?'on':''} ${daily(k).meals.length?'tracked':''}" onclick="setDateTo('${k}')">周${weekdays[i]}<b>${+k.slice(-2)}</b></button>`}).join('')}</div>
 <div class="stack">${summary(t,burned(d))}
 ${mealNames.map((name,i)=>{let eaten=R(sums({meals:d.meals.filter(m=>m.meal===i)})[0]);return `<section class="card meal"><div class="spread"><div class="row gap">${dish(i)}<div><h3>${name}</h3><small>${eaten} / ${R(db.goal[0]*[.25,.35,.3,.1][i])} 大卡</small></div></div><button class="pill" onclick="start(${i})">记录</button></div>${d.meals.map((m,idx)=>m.meal!==i?'':`<button class="entry row gap" onclick="openRecord(${idx})">${m.photo?`<img src="${txt(m.photo)}">`:dish(i,36)}<div class="grow"><div class="trunc">${txt(m.items.map(x=>x.name).join(' · '))}</div><div class="note">${m.items.length} 项 · ${portion(m.items)}</div></div><span class="amount">${R(total(m.items)[0])} 大卡</span>${I('right',15)}</button>`).join('')}</section>`}).join('')}
 <div class="card"><div class="spread"><button class="row gap" onclick="waterSheet()">${I('drop',23,'#4a82b0','#b7def8')}<h3>饮水</h3><small>${wgt} / ${db.goal[4]} ml</small></button><button class="pill" onclick="waterSheet()">记录</button></div>${track(wgt/db.goal[4]*100,'#76a9d7')}</div>
 <div class="card" style="padding:3px 16px">${opt('运动消耗','activitySheet()','shoe',burned(d)+' 大卡')}${opt('体重','weightSheet()','chart',d.weight?d.weight+' kg':'未记录')}</div><p class="endnote">营养与份量均为估算，请按实际食材核对。</p></div>`
}
function switchTab(n){page=n;render();$('main').scrollTop=0}
function render(){$('main').innerHTML=[home,recipes,insights,settings][page]();$('nav').innerHTML=['日记','食谱','趋势','我的'].map((t,i)=>`<button class="${i===page?'active':''}" onclick="switchTab(${i})">${I(['home','book','chart','user'][i],23)}${t}</button>`).join('');$('fab').classList.toggle('hide',page!==0);$('fab').innerHTML=I('plus',29)}
function start(i=activeMeal()){session={};options=[];isCode=false;meal=i;editing=-1;draft=[];tempPhoto='';picture='';selectedCode='';pendingIndex=-1;entryOptions()}
function entryOptions(){sheet(`记录${mealNames[meal]}`,`<div class="shelf">${mealNames.map((n,i)=>tag(n,`meal=${i};entryOptions()`,meal===i)).join('')}</div><div class="grid">${[['相机识别','拍摄一份食物','camera','choosePhoto(true,false)'],['从相册选择','识别已有照片','img','choosePhoto(false,false)'],['文字记录','输入食物及份量','edit','freeText()'],['商品条码','扫描或手动输入','code','barcodeSheet()']].map(([title,sub,icon,cb])=>`<button class="choice" onclick="${cb}">${I(icon,25)}<b>${title}</b><small>${sub}</small></button>`).join('')}</div><div style="margin:9px 0">${opt('搜索或自建食物','searchSheet()','book')}${opt('饮水','waterSheet()','drop')}${opt('运动','activitySheet()','shoe')}</div><p class="tip">${native?privacy():'网页可尝试文字记录和日记；离线照片模型、系统相机和条码在 APK 中。'}</p>`)}


function choosePhoto(camera,barcode){if(!native)return notice('请在安卓安装包里使用相机与本地 AI');Pocket.photo(camera,barcode)}
function codeDone(code,thumb){if(!$('scan'))return;tempPhoto=thumb;barcodeSheet(code)}
const canon=s=>s.trim().toLowerCase().replace(/[. -]+/g,' ')
function exact(s){const key=canon(s);return [...db.custom,...FOODS].find(f=>canon(f.name)===key||f.aliases.some(a=>canon(a)===key))}
function findFood(q){let f=exact(q);if(f)return f;const match=FOODS.reduce((acc,f)=>acc.concat(f.aliases.map(a=>[f,canon(a)])),[]).filter(([f,a])=>a.length>=4&&/^[a-z]/.test(a)&&(' '+canon(q)+' ').includes(' '+a+' ')).sort((a,b)=>b[1].length-a[1].length);return match.length?match[0][0]:null}
function foodCopy(f,g){return {name:f.name,n:f.n,grams:g||f.grams,id:f.id||0,local:!!f.local,desc:f.desc,via:f.via,evidence:f.evidence,unit:f.unit}}
function fromUSDA(row){return {name:row[0],id:row[1],n:row.slice(2,6),grams:100}}
let options=[],lastText='',editingText=false
function barcodeSheet(code=''){
 if(code&&db.products[code]){draft=[foodCopy(db.products[code])];selectedCode=code;detail();return}
 sheet('商品条码',`<div class="stack"><div class="well info">扫描 EAN / UPC 包装条码。新商品需要按外包装登记一次营养，之后可在本机直接匹配。</div><div class="control">${primary('拍摄条码','choosePhoto(true,true)')}${primary('相册选择','choosePhoto(false,true)','soft')}</div>${field('或直接填写数字','barcode',code,'text','inputmode="numeric" maxlength="14"')}${primary('本机查找','queryBarcode()')}${code?'<div class="tip">本机暂无此商品，按包装每 100 克数据添加。</div>'+primary('登记商品','addBarcode()','soft'):''}</div>`,entryOptions)}
function queryBarcode(){let c=$('barcode').value.trim();if(!/^(?:\d{8}|\d{12}|\d{13})$/.test(c))return notice('请输入 8、12 或 13 位条码');barcodeSheet(c)}
function addBarcode(){selectedCode=$('barcode').value.trim();if(!/^(?:\d{8}|\d{12}|\d{13})$/.test(selectedCode))return notice('检查商品条码');customSheet('')}
function dictionary(){return [...db.custom,...FOODS]}
function customSheet(name=''){
 sheet('自建食物',`<div class="stack"><p class="dim">${selectedCode?'条码 '+txt(selectedCode)+' · ':''}请填包装上每 100 g 的数值；能量若为千焦，请除以 4.184。</p>${field('食物名称','customName',name,'text','maxlength="120"')}<div class="control">${field('热量 · 大卡','customK','')}${field('默认份量 · g','customPortion',100)}</div><div class="control">${macroNames.map((n,i)=>field(n+' · g','custom'+i,'')).join('')}</div>${primary('保存并添加','saveCustom()')}</div>`,()=>searchSheet(name,pendingIndex))}
function saveCustom(){const name=$('customName').value.trim(),grams=+$('customPortion').value,n=['K',0,1,2].map(i=>$('custom'+i).value.trim());if(!name||!grams||grams<1||grams>6000||n.some((a,i)=>!a||!isFinite(+a)||+a<0||+a>(i?100:950)))return notice('请核对热量、三项营养和份量');let f={name,grams,n:n.map(Number),aliases:[],local:true};db.custom.unshift(f);if(selectedCode)db.products[selectedCode]=f;store();selectedCode='';results=[f];chooseFood(0)}
function freeText(correct=false){
 editingText=correct
 sheet(correct?'用一句话纠正':'文字记录',`<div class="stack"><textarea id="words" maxlength="260" placeholder="${correct?'不是鸡肉，是牛肉':'鸡蛋2个，牛奶250毫升，吐司1片'}"></textarea><p class="dim">${correct?'可说「鸡肉换成牛肉」，会沿用原先份量。':'用逗号分开，支持克、毫升、份、片、个、杯和碗。未标重量时按模板估算。'}</p><div class="shelf">${(correct?['不是鸡肉，是牛肉','米饭改成糙米饭']:['2个鸡蛋，牛奶250ml','一碗米饭、鸡胸肉120克','寿司150g，味噌汤']).map(s=>tag(s,`$('words').value='${s}'`)).join('')}</div><div id="textMsg" class="dim"></div>${primary(correct?'应用纠正':'拆分并核对份量','parseWords()')}</div>`,correct?detail:entryOptions)}
function parseWords(){let s=$('words').value.trim();if(!s)return notice('请输入食物名称')
 if(editingText){const m=s.match(/^(?:不是)?(.+?)(?:[，, ]*是|换成|改成|替换为)(.+)$/);if(!m)return notice('请用「鸡肉换成牛肉」的格式');const a=exact(m[1]),b=exact(m[2]);let idx=draft.findIndex(f=>f.name===(a?a.name:m[1].trim()));if(idx<0||!b)return notice('请核对原食物和新食物，或手动选择');draft[idx]=foodCopy(b,unitOf(b)===unitOf(draft[idx])?draft[idx].grams:b.grams);detail();return}
 let add=[],unknown=[]
 const nums='零一二三四五六七八九';s=s.replace(/[一二两三四五六七八九](?=[份个片杯只碗枚块根颗])/g,c=>c==='两'?'2':String(nums.indexOf(c)))
 for(const raw of s.split(/[，,、；;+\n和]/).map(x=>x.trim()).filter(Boolean)){
  const m=raw.match(/(\d+(?:\.\d+)?)\s*(千克|公斤|毫升|克|kg|g|ml|份|片|个|杯|碗|枚|只|块|根|颗)?/i),name=raw.replace(/(\d+(?:\.\d+)?)\s*(千克|公斤|毫升|克|kg|g|ml|份|片|个|杯|碗|枚|只|块|根|颗)?/i,'').trim(),f=exact(name)
  if(!f){unknown.push(raw);continue}
  const unit=m?m[2]||'份':'份',g=m?+m[1]*(/^(g|克|ml|毫升)$/i.test(unit)?1:/^(kg|公斤|千克)$/i.test(unit)?1000:f.grams):f.grams
  if(g<=0||g>6000){unknown.push(raw);continue}add.push(foodCopy(f,g))
 }
 if(unknown.length||!add.length){$('textMsg').textContent='未能确定：'+unknown.join('、')+'。请改用常见名称，或手动添加。';return}draft.push(...add);detail()
}
function valid(){return draft.length&&draft.every(f=>f.grams>=1&&f.grams<=6000&&Number.isFinite(f.grams))}
function detailsMacro(){const n=total(draft),weights=[n[1]*4,n[2]*4,n[3]*9],s=weights.reduce((a,b)=>a+b,0)
 return `<div class="detailMacros">${ring(R(n[0]),'大卡 · 估算',weights.map((v,i)=>[s?v*100/s:0,colors[i]]))}<div class="grow">${macroNames.map((name,i)=>`<div class="stripe" style="background:${pastel[i]}"><span>${name}</span><b>${fmt(n[i+1])} g</b></div>`).join('')}</div></div>`}
function basicDetail(){pendingIndex=-1
 if(!draft.length)return searchSheet()
 sheet(editing<0?'核对这份餐食':'餐食详情',`${picture?`<img class="photoResult" src="${txt(picture)}">`:''}<div class="over"><div id="dm">${detailsMacro()}</div><div class="shelf">${mealNames.map((name,i)=>tag(name,`meal=${i};detail()`,meal===i)).join('')}</div>
 <div class="spread" style="margin-top:14px"><h3>食材与份量</h3><button class="pill mini" onclick="searchSheet()">＋ 添加</button></div>
 ${draft.map((f,i)=>`<div class="grams"><button class="grow left" onclick="searchSheet('',${i})">${txt(f.name)} ${I('edit',13)}<br><small>${f.id?'USDA '+f.id:fmt(f.n[0])+' 大卡/100 '+unitOf(f)}</small></button><div class="g"><input type="number" min="1" max="6000" step="any" inputmode="decimal" aria-label="份量${i}" value="${fmt(f.grams)}" onchange="setGrams(${i},this.value)" oninput="setGrams(${i},this.value)"></div>${unitOf(f)}<div class="kcal"><b id="k${i}">${R(f.n[0]*f.grams/100)}</b><br><small>大卡</small></div>${draft.length>1?`<button class="iconbtn red" onclick="draft.splice(${i},1);detail()">${I('x',16)}</button>`:''}</div>${f.evidence?`<button class="source" onclick="showSource(${i})">查看联网来源 ›</button>`:''}`).join('')}
 <div class="shelf">${tag('营养明细','nutrients()')}${tag('一句话纠正','freeText(true)')}${tag('半份','scaleDraft(0.5)')}${tag('双份','scaleDraft(2)')}</div><p class="tip">重量为可修改的参考份量，不是照片称重。点击菜名可改食物。油和酱料请按实际另加。</p>
 ${primary(editing<0?'确认记入日记':'保存修改','saveMeal()')}<div class="control" style="margin-top:10px">${primary('收藏为食谱','bookmark()','soft')}${editing>=0?primary('删除这餐','removeMeal()','soft red'):''}</div></div>`)}
function scaleDraft(scale){draft.forEach(f=>f.grams=Math.max(1,Math.min(6000,fmt(f.grams*scale))));detail()}
function bookmark(){if(!valid())return notice('请确认份量');db.saved.unshift(draft.map(f=>({...f})));if(store())notice('已收藏到食谱');render()}
function done(msg='已保存'){if(!store()){try{db=JSON.parse(native?Pocket.read():localStorage.getItem('shiguang'))||empty()}catch(e){}return}closeSheet();render();notice(msg)}
function confirmAction(title,sub,cb){sheet(title,`<div class="stack"><div class="info">${sub}</div>${primary('确认删除',cb,'soft red')}${primary('取消','closeSheet()')}</div>`)}
function removeMeal(){confirmAction('删除这餐？','此操作将从当天记录中移除这份餐食和缩略图。',"write().meals.splice(editing,1);done('已删除')")}


const drinks=['白水','茶','咖啡','牛奶','豆浆','果汁','气泡水','运动饮料']
let drink=0
function waterSheet(){const d=daily();sheet('饮水记录',`<div class="row gap">${I('drop',31,'#4a82b0','#b7def8')}<div class="grow"><h2>${water(d)} / ${db.goal[4]} ml</h2>${track(water(d)*100/db.goal[4],'#76a9d7')}</div></div><div class="shelf">${drinks.map((name,i)=>tag(name,`drink=${i};waterSheet()`,i===drink)).join('')}</div>${field('容量 · ml','ml',250)}<div class="shelf">${[100,200,250,350,500].map(n=>tag(n+'ml',`$('ml').value=${n}`)).join('')}</div>${primary('记一杯','drinkSave()')}<p class="tip">这里只记录饮品容量。饮品中的热量请另外记入餐食。</p>${d.water.map((w,i)=>opt(txt(w.name),`write().water.splice(${i},1);store();render();waterSheet()`,'trash',w.ml+' ml · 移除')).join('')}`)}
function drinkSave(){const ml=R(+$('ml').value);if(!(ml>0&&ml<=3000))return notice('请输入 1 到 3000 ml');write().water.push({name:drinks[drink],ml});done('已记下 '+ml+' ml')}
function activitySheet(){let d=daily();sheet('记录运动',`<div class="stack"><div class="well">今日已记 <b>${burned(d)}</b> 大卡</div>${field('运动项目','sport','快走','text','maxlength="40"')}<div class="shelf">${['快走','跑步','单车','瑜伽','游泳'].map(t=>tag(t,`$('sport').value='${t}'`)).join('')}</div><div class="control">${field('时长 · 分钟','minutes',30)}${field('实际消耗 · 大卡','burn','')}</div><p class="tip">按运动设备或自己的记录填写，已记消耗会加回当日剩余额度。</p>${primary('保存运动','sportSave()')}${d.activity.map((a,i)=>opt(txt(a.name)+' · '+a.min+' 分钟',`write().activity.splice(${i},1);store();render();activitySheet()`,'trash',a.kcal+' 大卡 · 移除')).join('')}</div>`)}
function sportSave(){let min=R(+$('minutes').value),kcal=R(+$('burn').value),name=$('sport').value.trim();if(!name||!(min>0&&min<=1440&&kcal>0&&kcal<=10000))return notice('请补全项目、时长和消耗');write().activity.push({name,min,kcal});done()}
function weightSheet(){sheet('记录体重',`<div class="stack">${field('日期','weightday',date,'date')}${field('体重 · kg','kg',daily().weight||'')}${primary('记录体重',`saveWeight()`)}${daily().weight?primary('移除当天体重',`write().weight=null;done('已移除')`,'soft red'):''}</div>`)}
function saveWeight(){let w=+$('kg').value;if(!(w>0&&w<700)||!$('weightday').value)return notice('请检查体重和日期');date=$('weightday').value;write().weight=fmt(w);done()}
function bars(title,read,color){let ds=Array.from({length:7},(_,i)=>shift(date,i-6)),a=ds.map(k=>read(daily(k))),max=Math.max(1,...a);return `<div class="card"><div class="spread"><h3>${title} <small>近 7 天</small></h3><span class="dim">大卡</span></div><div class="history">${ds.map((k,i)=>`<button class="bar" onclick="date='${k}';switchTab(0)">${a[i]||''}<i style="background:${a[i]?color:'#e4e6ef'};height:${a[i]/max*100}px"></i><small>${k.slice(5).replace('-','/')}</small></button>`).join('')}</div></div>`}
function insights(){let first=shift(date,-59),keys=Object.keys(db.daily).filter(k=>daily(k).weight&&k>=first&&k<=date).sort(),w=keys.map(k=>daily(k).weight),lo=Math.min(...w)-.5,hi=Math.max(...w)+.5,point=keys.map((k,i)=>[14+(keys.length<=1?138:(Date.parse(k)-Date.parse(keys[0]))/(Date.parse(keys[keys.length-1])-Date.parse(keys[0]))*272),12+(hi-w[i])/(hi-lo)*90])
return `<div class="stack"><div class="spread top"><h1>趋势</h1><button class="dim" onclick="dayPicker()">截至 ${date} ${I('right',14)}</button></div><div class="card"><div class="spread"><h3>体重 <small>近 60 天 · kg</small></h3><button class="pill" onclick="weightSheet()">记录</button></div>${w.length?`<h2>${w[w.length-1]} kg</h2><svg viewBox="0 0 300 120" style="width:100%;height:145px"><path d="M0 28H300M0 60H300M0 92H300" stroke="#eee" stroke-dasharray="5 5"/><polyline points="${point.map(p=>p.join(',')).join(' ')}" stroke="#71bca5" stroke-width="2.6" fill="none"/>${point.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="white" stroke="#71bca5" stroke-width="2"/>${(i===0||i===w.length-1)?`<text x="${x}" y="${y-8}" font-size="11" fill="#527c71" text-anchor="middle">${w[i]}</text>`:''}`).join('')}</svg><div class="dim spread">${keys[0]}<span>${keys.length>1?keys[keys.length-1]:''}</span></div>`:`<div class="empty" style="padding:32px 0;text-align:center">${I('chart',30,'#68a993')}<p>还没有体重记录</p></div>`}</div>${bars('摄入',d=>R(sums(d)[0]),'#446793')}${bars('消耗',burned,'#f0a146')}<div class="card"><h3>记录日历</h3>${Object.keys(db.daily).filter(k=>daily(k).meals.length||daily(k).water.length||daily(k).activity.length||daily(k).weight).sort().reverse().slice(0,60).map(k=>opt(k,`date='${k}';switchTab(0)`,'clock',R(sums(daily(k))[0])+' 大卡')).join('')||'<p class="empty">记录一餐，查看历史变化。</p>'}</div></div>`}
const recipesSeed=[
 ['燕麦蓝莓碗',0,[['燕麦片',40],['蓝莓',80],['酸奶',150],['杏仁',10]],'燕麦按包装说明煮熟，放凉后拌入酸奶，铺上蓝莓与杏仁。'],
 ['番茄鸡蛋饭',1,[['白米饭',160],['鸡蛋',100],['番茄',150],['橄榄油',6]],'番茄切块炒软，加入蛋液炒至完全凝固，盖到熟米饭上。'],
 ['鸡胸藜麦沙拉',2,[['鸡胸肉',120],['藜麦饭',100],['黄瓜',80],['小番茄',75],['橄榄油',5]],'把熟鸡胸肉撕成小块，和煮熟的藜麦、黄瓜与番茄一起拌匀。'],
 ['香蕉花生吐司',3,[['吐司',35],['香蕉',70],['花生酱',12]],'吐司趁热涂上花生酱，再均匀铺上切片香蕉。'],
 ['牛油果三明治',0,[['吐司',70],['牛油果',65],['鸡蛋',50],['生菜',20]],'把牛油果压成泥，夹上煮熟的鸡蛋切片与洗净的生菜。'],
 ['三文鱼糙米饭',1,[['三文鱼',135],['西兰花',100],['糙米饭',150],['橄榄油',5]],'将鱼煎熟，西兰花焯熟，盛在温热糙米饭上。'],
 ['虾仁豆腐汤',2,[['虾仁',80],['豆腐',130],['菠菜',65],['蘑菇',55]],'蘑菇与豆腐先入锅，加水煮开，放虾仁煮透，最后下菠菜。'],
 ['牛奶水果杯',3,[['牛奶',150],['草莓',80],['香蕉',50]],'将洗净切好的水果放入杯中，倒入牛奶搅拌。']
]
function convertRecipe(r){return r[2].map(([name,g])=>foodCopy(exact(name),g))}
function recipes(){let omit=db.pref||[]
 return `<div class="stack"><div class="top spread"><h1>食谱</h1><button class="pill" onclick="prefs()">偏好筛选</button></div>${db.saved.length?`<div class="card"><h3>已收藏</h3>${db.saved.map((r,i)=>opt(txt(r.map(x=>x.name).join('、')),`useRecipe(${i},true)`,'heart',R(total(r)[0])+' 大卡')).join('')}</div>`:''}<p class="dim">日常搭配 · ${omit.length?'已按名称过滤部分食材':'点击卡片查看备料和份量'}</p>${recipesSeed.map((r,i)=>omit.some(word=>r[2].some(food=>food[0].includes(word)))?'':`<button style="width:100%" class="row gap card left" onclick="useRecipe(${i},false)"><div class="recipeArt" style="background:${['#fbf0de','#eef0fd','#e7f6e4','#fbedf2'][r[1]]}">${dish(r[1],55)}</div><div class="grow"><small>${mealNames[r[1]]} · ${r[2].length} 种食材</small><h3 style="margin:3px 0">${r[0]}</h3><span class="dim">${R(total(convertRecipe(r))[0])} 大卡 / 份</span></div>${I('right',17)}</button>`).join('')}<p class="endnote">食谱仅供搭配参考。对食物过敏时须自行核对成分。</p></div>`}
function prefs(){sheet('不想看到的食材',`<div class="stack">${field('使用逗号分隔','pref',db.pref.join('，'),'text','placeholder="例如：鸡蛋，花生，牛奶"')}<p class="tip">只过滤推荐食谱中直接匹配的食材名称，不是过敏原检测。</p>${primary('保存偏好',`db.pref=$('pref').value.split(/[,，、]/).map(w=>w.trim()).filter(Boolean);done()`)}</div>`)}
function useRecipe(i,saved){let r=recipesSeed[i],list=saved?db.saved[i]:convertRecipe(r)
 sheet(saved?'我的收藏':r[0],`<div class="stack">${list.map(f=>`<div class="spread">${txt(f.name)}<b>${f.grams} ${unitOf(f)}</b></div>`).join('')}<div class="well info">${saved?'按收藏的食材和份量重新记一餐，记录前可修改。':r[3]}</div>${primary('核对并记录',`fromRecipe(${i},${saved})`)}${saved?primary('取消收藏',`db.saved.splice(${i},1);done('已移除')`,'soft red'):''}</div>`)}
function fromRecipe(i,saved){meal=saved?activeMeal():recipesSeed[i][1];draft=saved?db.saved[i].map(f=>({...f})):convertRecipe(recipesSeed[i]);tempPhoto=picture=selectedCode='';editing=-1;detail()}
function settings(){return `<div class="stack"><h1 class="top">我的</h1><div class="card"><div class="row gap"><div style="background:#e4f1de;border-radius:18px;padding:13px">${I('leaf',34,'#41805a')}</div><div><h2>食光相机</h2><small>${txt(releaseInfo().version)} · ${native?modeName():'网页预览'} · 无需登录</small></div></div></div><div class="card" style="padding:4px 17px">${opt('AI 模型与热量来源','modelOptions()','scan',modeName())}${opt('检查更新','updatePage()','download',updateLabel())}${opt('每日目标','goals()','target',db.goal[0]+' 大卡')}${opt('我的食物','myFood()','book',db.custom.length+' 项')}${opt('食谱偏好','prefs()','heart')}${opt('导出本机数据','exportLog()','download')}${opt('使用说明与隐私','about()','info')}${opt('清空所有记录','clearLog()','trash')}</div><p class="endnote">每份食物都有差异，估算仅供日常记录，不能替代医学或营养专业意见。</p></div>`}
function myFood(){sheet('我的食物',`<div class="stack"><p class="dim">自建食物和已保存的条码商品</p>${db.custom.map((f,i)=>opt(txt(f.name),`addMine(${i})`,'plus',fmt(f.n[0])+' 大卡/100 '+unitOf(f))).join('')}${primary('新建食物',`meal=activeMeal();editing=-1;pendingIndex=-1;draft=[];tempPhoto=picture=selectedCode='';customSheet()`,'soft')}</div>`)}
function addMine(i){meal=activeMeal();editing=-1;draft=[foodCopy(db.custom[i])];tempPhoto=picture=selectedCode='';detail()}
function goals(){sheet('每日目标',`<div class="stack"><div class="well info">初始数值只用于展示和记账，并非个性化摄入建议。请按自己的需求修改。</div>${['每日热量 · 大卡','蛋白质 · g','碳水 · g','脂肪 · g','每日饮水 · ml'].map((n,i)=>field(n,'goal'+i,db.goal[i])).join('')}${primary('保存目标','saveGoals()')}</div>`)}
function saveGoals(){let goals=db.goal.map((n,i)=>R(+$('goal'+i).value));if(goals.some(n=>!(n>0&&n<=99999)))return notice('目标须为正数');db.goal=goals;done()}
function exportLog(){if(!store())return;if(native)Pocket.exportFile();else{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='meal-journal.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}}
function clearLog(){confirmAction('清空本机数据？','所有饮食、运动、饮水和体重记录及收藏、条码、自建食物和目标都将清除。此操作无法撤销。',`db=empty();date=today();done('已清空')`)}
function about(){sheet('使用说明与隐私',`<div class="info stack"><p><b>拍一份，再确认。</b><br>在日记点击拍照识别，选择系统相机或相册。照片尽量清晰，主体放在中间，单一菜品更容易识别。结果页可点菜名改错，调整克数或补充其他食材再记入。</p><p><b>数值从哪来？</b><br>Google AIY Food v1 提供 2023 种标签和背景类，模型输出候选，不会称重或判断配料。应用将常见标签对应至 ${FOODS.length} 项常用中文食物模板，实际热量按核对后的重量计算。模板为近似示例，可能与实际食谱不同。本地搜索含 ${USDA.length} 项 USDA FoodData Central · SR Legacy 与 FNDDS 数据，可按 FDC 编号回查。不同烹调方法和油盐会造成差异。</p><p><b>本机记录。</b><br>默认离线。系统相机或相册提供图片，日记保存压缩缩略图。可在「我的」自愿配置 DeepSeek，分为仅上传候选菜名、上传压缩照片两个模式，可能产生 API 费用。可以单独开启 DeepSeek 联网查营养：点击查询时会发送商品关键词，不发送照片，搜索和模型整理可能分别计费。网页数据以包装为准。GitHub 更新单独设置，令牌不随日记导出，只在选择更新后下载 APK，验证签名后由系统确认安装。此外可单独启用 USDA 联网查询，只发送食物英文名。切换为离线不会自动删除密钥；可在模型设置中删除。相机或相册本身可能按系统设置保留原图。导出 JSON 含个人记录和缩略图，请妥善保存。清空记录或卸载前可导出，导出文件不会随卸载而删除。</p><p><b>其他功能。</b><br>条码只查本地登记商品，不连接商家数据库。文字输入与纠正使用本地食物词表和规则。趋势以当前选择日期为截止日，未记录的日期不会推算实际摄入量。不要依据此应用判断食物能否安全食用。</p><p>本应用独立制作，与原版 CalScan 无隶属关系。</p>${primary('开源许可与数据来源','licenses()','soft')}</div>`)}
function licenses(){sheet('开源许可与数据来源',`<div class="info"><p>Google AIY Food V1 · Apache 2.0。卷积权重已转换为 FP16，输入和输出仍为 UINT8。模型来源：kaggle.com/models/google/aiy</p><p>LiteRT 1.4.0 © Google LLC / The TensorFlow Authors · Apache 2.0<br>ZXing core 3.5.3 © ZXing authors · Apache 2.0<br>USDA FoodData Central · SR Legacy / FNDDS，fdc.nal.usda.gov。</p><pre style="font-size:10px" class="pre" id="licenseText">${txt(typeof LICENSES==='undefined'?'参见源码包':LICENSES)}</pre></div>`,about)}

