'use strict'
/* Dynamic session, never persisted until the person confirms a meal. */
let session={}, callbacks=new Map(), callIndex=0, isCode=false
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const defaultMode={mode:'offline',model:'deepseek-flash',url:'https://api.deepseek.com',key:false,online:false,research:false}
function config(){try{return {...defaultMode,...JSON.parse(Service.status())}}catch(e){return {...defaultMode}}}
function modeName(c=config()){return c.mode==='vision'?'DeepSeek 识图':c.mode==='text'?'本机 + DeepSeek':'本机识别'}
function privacy(){let c=config();return (c.mode==='offline'?'照片仅在本机分析。':c.mode==='vision'?'已开启 DeepSeek 识图，将上传压缩照片，可能计费。':'照片留在本机，仅发送候选食物名给 DeepSeek，可能计费。')+(c.online?'已开启 USDA 在线检索，将发送食物英文名。':'优先查本机食物库。')+(c.research?'手动联网查营养时，只发送查询词。':'')}
function networkReply(id,out){if(callbacks.has(id))callbacks.get(id)(out)}
function sendRequest(kind,args){
 return new Promise((resolve,reject)=>{
  let id=++callIndex,timer=setTimeout(()=>networkReply(id,'请求超时，请稍后重试'),kind==='fdc'?23500:kind==='research'?120000:61000)
  callbacks.set(id,out=>{clearTimeout(timer);callbacks.delete(id);if(typeof out==='string')reject(new Error(out));else resolve(out)})
  try{Service.send(id,kind,JSON.stringify(args))}catch(e){networkReply(id,'仅安卓安装包支持联网')}
 })
}
let afterConfig=null
function modelOptions(after=null){
 afterConfig=after
 let c=config(), vision=c.mode==='vision'
 sheet('识别与热量来源',`<div class="stack">
 <label>识别模式<select id="modelMode" onchange="toggleModel(true)"><option value="offline">本机 AI · 免费离线</option><option value="vision">DeepSeek Flash · 直接识图</option><option value="text">本机识图 + DeepSeek 整理菜名</option></select></label>
 <div class="well info" id="modeDescription"></div>
 <label class="checkLine"><input type="checkbox" id="research" ${c.research||after?'checked':''} onchange="toggleModel(false)"><span><b>DeepSeek 联网查营养</b><br>找不到食物时，点选后按名称查网页，核对来源后再添加。搜索与 Flash 整理可能分别计费，不另外发送照片。</span></label>
 <div id="cloudSection" class="stack">
 <label id="modelIdLabel">模型 ID<input id="modelID" type="text" maxlength="64" autocomplete="off" value="${txt(c.model)}" list="presetIDs"></label>
 <datalist id="presetIDs"><option value="deepseek-flash"><option value="deepseek-v4-pro"></datalist>
 <label id="urlLabel">官方服务地址<select id="modelURL"><option>https://api.deepseek.com</option><option>https://api.deepseek.com/v1</option></select></label>
 <label>DeepSeek API Key<input type="password" id="secret" placeholder="${c.key?'已加密保存，留空不变':'粘贴自己的 API Key'}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="260"></label>
 <p class="dim">密钥由 Android 密钥库加密，不进入日记或导出文件。官方接口可能按用量收费。</p>
 <label id="scanAgreement" class="checkLine"><input type="checkbox" id="agree"> <span id="askConsent"></span></label>
 </div>
 <h3>热量检索</h3>
 <p class="dim">内置 ${USDA.length.toLocaleString()} 条美国农业部（USDA）食物营养数据，另有 ${FOODS.length} 份中文食物参考。查不到时可手动添加或选择联网查营养。</p>
 <label class="checkLine"><input type="checkbox" id="online" ${c.online?'checked':''}><span>允许将食物英文名发至 USDA FoodData Central 在线搜索，不发送照片和密钥。</span></label>
 <p class="dim">在线搜索使用公共测试额度，可能限流。未能联网会明确提示，仅参考本地数据。</p>
 ${primary('保存设置','saveConfig()')}${c.key||c.online||c.research?primary('删除 DeepSeek 密钥并关闭食物联网','forgetConfig()','soft red'):''}
 </div>`,after)
 $('modelMode').value=c.mode;$('modelURL').value=c.url;toggleModel(false)
}
function toggleModel(changed){
 let m=$('modelMode').value,on=m!=='offline',v=m==='vision'
 $('cloudSection').hidden=!on&&!$('research').checked;
 $('modelIdLabel').hidden=$('urlLabel').hidden=$('scanAgreement').hidden=!on
 if(changed)$('agree').checked=false
 $('modelID').readOnly=v
 if(v)$('modelID').value='deepseek-flash'
 $('modeDescription').textContent=!on?'照片和识别均留在本机。单一菜品更容易识别，组合餐可手动拆分。':v?'适合多菜拼盘。上传去除元信息、最长边 1024 像素的压缩照片，按可见食材分项检索热量。':'只上传本机模型的候选词，不发照片。DeepSeek 只做菜名归一化，不能识别本机漏掉的食材。'
 $('askConsent').textContent='使用此模式时，我同意把'+(v?'每次选取的餐食照片':'候选食物名')+'发送给 DeepSeek，了解可能产生费用。'
}
function saveConfig(){
 if(!window.Service)return notice('请使用安卓安装包')
 let args={research:$('research').checked,mode:$('modelMode').value,agree:$('agree').checked,online:$('online').checked,model:$('modelID').value.trim(),url:$('modelURL').value,key:$('secret').value.trim()}
 if(args.mode==='offline'){if(!args.research)args.key='';args.model=config().model}
 const err=Service.save(JSON.stringify(args));if(err)return notice(err)
 $('secret').value='';const target=afterConfig;afterConfig=null;
 if(target)target();else{closeSheet();render()}notice('已保存 · '+modeName())
}
function forgetConfig(){if(!Service.clear())return notice('清除失败，请重试');closeSheet();render();notice('食物联网已关闭，DeepSeek 密钥已删除')}

/* Inverted index, conservative matching. Nutrients come only from food records. */
const words=s=>[...new Set(s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/ +/).filter(w=>w.length>1&&!['and','of','the','with','without','in','or','not','unspecified'].includes(w)).map(w=>w.length>=5&&w.endsWith('s')?w.slice(0,-1):w))]
let foodIndex
function makeIndex(){
 if(foodIndex)return
 foodIndex=new Map()
 USDA.forEach(row=>words(row[0]).forEach(w=>{if(!foodIndex.has(w))foodIndex.set(w,[]);foodIndex.get(w).push(row)}))
}
function matches(q,networkRows){
 const ts=words(q);if(!ts.length)return []
 if(!networkRows)makeIndex()
 let list=networkRows||foodIndex.get(ts[0])||[]
 return list.map(row=>{
  const d=words(row[0]),full=ts.every(w=>d.includes(w))
  if(!full)return null
  let score=(d[0]===ts[0]?15:0)+(row[0].toLowerCase().startsWith(q.toLowerCase())?30:0)-d.length
  const bad=['raw','fried','powder','salted','oil','sauce','sweetened','babyfood','infant','dried','mix','juice','candy','sandwich','soup','salad','cereal','dry','chips','flavored','cake','dressing','bread','butter','snack','cookie','chocolate']
  score-=bad.filter(w=>d.includes(w)&&!ts.includes(w)).length*15
  if(!ts.includes('raw')&&d.includes('cooked'))score+=3
  return {row,score}
 }).filter(Boolean).sort((a,b)=>b.score-a.score)
}
function record(row,zh,grams,online=false){
 return {...fromUSDA(row),name:zh||row[0],desc:row[0],via:online?'online':'db',grams:grams||100}
}
function normalized(f,g){
 if(f.id||f.local)return {...f,grams:g||f.grams}
 let r=foodById.get(refs[f.name]);return r?record(r,f.name,g||f.grams):foodCopy(f,g)
}
function pickFood(item){
 let f=exact(item.zh)||exact(item.en)
 // Prefer manually checked bilingual mappings for staples.
 if(f&&(f.local||refs[f.name]))return f.local?foodCopy(f,unitOf(f)==='ml'?item.ml:item.grams):normalized(f,item.grams)
 const rows=matches(item.en)
 if(rows.length&&rows[0].score>=-5)return record(rows[0].row,f?f.name:item.zh,item.grams||(f&&f.grams))
 if(f)return normalized(f,item.grams)
 return null
}
function describe(f){
 if(f.evidence)return '联网营养表 · '+host(f.evidence.url)
 if(f.id)return (f.via==='online'?'USDA 在线':'USDA 本地')+' · '+f.id
 return f.local?'自建食物':'中文参考份量'
}
function offlineItems(){
 return options.slice(0,1).map(o=>({zh:o.food?o.food.name:o.label,en:o.label.replace(/_/g,' '),grams:0}))
}
function busyPhoto(code){
 isCode=code;session={};options=[];picture=tempPhoto='';photoToken++;draft=[]
 sheet(code?'识别商品条码':'读取照片',`<div class="scan" id="scan"><div>正在读取照片…</div></div>`)
}
function showScan(uri){
 if(!$('scan'))return
 picture=uri
 if(isCode){$('scan').innerHTML=`<img src="${txt(uri)}"><div class="brackets"></div><div class="laser"></div>`;return}
 scanStage('辨认盘里的食物','本机 AI 正在分析照片',0)
}
function backdrop(loading=false){
 return `<div class="imageTop scan"><img src="${txt(picture)}" alt="本餐照片"><div class="brackets"></div>${loading?'<div class="laser"></div>':''}
 <div class="topTools spread"><button class="ic" aria-label="退出" onclick="closeSheet()">${I('x',19)}</button><span>${txt(mealNames[meal])} · ${date.slice(5).replace('-',' / ')}</span>
 <button class="ic" aria-label="${editing>=0?'营养明细':'重新拍摄'}" onclick="${editing>=0?'nutrients()':'choosePhoto(true,false)'}">${I(editing>=0?'info':'camera',19)}</button></div></div>`
}
function photoFrame(body,actions='',cls='',loading=false){
 let m=$('modal');m.hidden=false;modalBack=null;m.onclick=null
 m.innerHTML=`<div class="framePhoto ${cls}">${backdrop(loading)}
 <article class="rise sheet"><div class="sheetHandle"></div><div class="innerContent">${body}</div>
 ${actions?'<footer>'+actions+'</footer>':''}</article></div>`
}
function scanStage(name,sub,stage){
 const steps=['识别菜名','查热量','核对份量']
 let content=`<div class="row gap"><div class="scanOrb">${I(stage===1?'book':'scan',25)}</div>
 <div class="grow"><h2>${txt(name)}</h2><div class="dim">${txt(sub)}</div></div></div>
 <div class="steps">${steps.map((x,i)=>`<div class="${i===stage?'now':i<stage?'past':''}"><i></i>${x}</div>`).join('')}</div>`
 if($('scan')&&$('scan').closest('.framePhoto')){$('scan').innerHTML=content;return}
 photoFrame('<div id="scan">'+content+'</div>',primary('取消','closeSheet()','soft'),'reading',true)
}
function photoError(msg){
 if($('modal').hidden)return
 if(!picture||isCode){entryOptions();notice(msg);return}
 failPhoto(msg)
}
function failPhoto(reason){
 const candidates=options.map((o,i)=>`<button class="searchRow" onclick="useChoice(${i})"><span class="grow left">${txt(o.food?o.food.name:o.label)}</span><small>候选 · ${R(o.score*100)}%</small>${I('right',14)}</button>`).join('')
 photoFrame(`<h2>还需要你确认</h2><p class="tip">${txt(reason)}</p>${researchLinks()}${candidates}<p class="tip">候选分数仅用于排序，不代表准确率。不会自动记入日记。</p>${config().mode!=='offline'?primary('重新请求 DeepSeek（可能计费）','recognize()','soft'):''}`,`<div class="control">${primary('重拍','choosePhoto(true,false)','soft')}${primary('手动查找','searchSheet()')}</div>`,'failed')
}
function photoDone(scores,thumb){
 if(!$('scan')||isCode)return
 tempPhoto=thumb
 const groups=new Map()
 for(const [i,p] of scores){let name=NAMES[i];if(!i||!name||name[0]==='/')continue;let f=findFood(name),k=f?f.name:name
 if(!groups.has(k))groups.set(k,{food:f,label:name,score:0})
 groups.get(k).score+=p}
 options=Array.from(groups.values()).sort((a,b)=>b.score-a.score).filter((o,i)=>i<2||o.score>=.015).slice(0,6)
 recognize()
}
async function recognize(){
 const seq=++photoToken,c=config(),live=()=>seq===photoToken&&!$('modal').hidden
 session={title:modeName(c),warnings:[],pending:[],queried:[],uncertain:false}
 const tip=s=>{if(!session.warnings.includes(s))session.warnings.push(s)}
 let items=offlineItems(),local=true
 scanStage('辨认盘里的食物','本机 AI · 食物分类',0)
 await wait(530);if(!live())return
 if(c.mode==='vision'||(c.mode==='text'&&items.length)){
  scanStage(c.mode==='vision'?'DeepSeek 正在看图':'正在整理候选菜名',c.model,0)
  try{
   let resp=await sendRequest('scan',c.mode==='vision'?{photo:picture}:{labels:options.map(o=>o.label)})
   if(!live())return
   if(!resp.items.length)return failPhoto('未能确定这张照片里有哪些食物，请选择候选或改用手动搜索。')
   items=resp.items;local=false
  }catch(e){
   if(!live())return
   session.title='本机识别';tip('DeepSeek 未完成：'+e.message+'。下方改用本机识别。')
  }
 }
 if(!items.length||(local||c.mode==='text')&&(!options.length||options[0].score<.18))return failPhoto(session.warnings.join(' ')+' 本机候选分散，请点选与照片相符的食物。')
 session.uncertain=(local||c.mode==='text')&&options[0].score<.54
 if(session.uncertain)tip('候选分数较接近，请核对菜名。')
 session.estimated=items.some(x=>x.grams>0)
 scanStage('正在查热量',items.map(x=>x.zh).join('、'),1)
 await wait(420);if(!live())return
 const picks=items.map(pickFood)
 if(c.online){
  const count=Math.min(3,items.length)
  if(items.length>count)tip('前三项尝试在线检索，其余使用本地库。')
  for(let i=0;i<count;i++){
   if(!live())return
   let x=items[i],q=x.en
   scanStage('USDA 在线检索 · '+(i+1)+'/'+count,x.zh,1)
   try{
    let result=await sendRequest('fdc',{query:q})
    if(!live())return
    let found=matches(q,result.rows),prev=picks[i]
    const same=prev&&prev.id&&result.rows.find(a=>a[1]===prev.id)
    let best=same||(!prev||!prev.id)&&found.length&&found[0].score>=-5&&found[0].row
    if(prev&&prev.local)continue
    if(best)picks[i]=record(best,x.zh,x.grams||(prev&&prev.grams),true)
    else tip('在线库未匹配到更合适的食物，已保留本地结果。')
   }catch(e){if(!live())return;tip('USDA 联网未完成：'+e.message+'。使用本地库。');break}
  }
 }
 if(!live())return
 draft=picks.filter(Boolean);session.pending=items.filter((x,i)=>!picks[i])
 if(!draft.length)return failPhoto(session.warnings.join(' ')+' 没查到可确认的食物：'+items.map(x=>x.zh).join('、')+'。可联网查营养，或手动添加。')
 detail()
}
function useChoice(i){
 const o=options[i],f=pickFood({zh:o.food?o.food.name:o.label,en:o.label.replace(/_/g,' '),grams:0})
 if(!f)return searchSheet(o.label,draft.length?0:-1)
 if(draft.length)draft[0]=f;else draft=[f]
 session.title='已选候选';session.estimated=false;session.pending=[];session.warnings=[]
 detail()
}
Object.assign(refs,{寿司:2708959,牛排:2705824,牛肉:2705822,拉面:2709153,米粉:2708356,炒面:2708798,蛋炒饭:2708951,汉堡:2706920,薯条:2709456,薯片:2709421,馄饨:2709160,水饺:2708708,煎饺:2708705,披萨:2708614,泡菜:2710077,三明治:2706880,意大利面:2708357,热狗:2707056,宫保鸡丁:2706796,华夫饼:2708325,甜甜圈:2708062,冰淇淋:2705629,味噌汤:2707455,水:2710707,花生酱:2707537,小番茄:170457})
function detail(){
 pendingIndex=-1
 if(!picture)return basicDetail()
 if(!draft.length)return searchSheet()
 let labels=draft.map(x=>x.name).join('、')
 let alternates=editing<0&&options.length&&draft.length===1?options.map((o,i)=>o.food&&o.food.name===draft[0].name?'':tag(txt(o.food?o.food.name:o.label),'useChoice('+i+')')).join(''):''
 let state=editing>=0?'已记录':session.title||'待确认'
 let pending=session.pending||[]
 let body=`<div class="spread titleLine"><h2>${txt(labels)}</h2><button class="plainEdit" aria-label="更正食物" onclick="searchSheet('',0)">${I('edit',17)}</button></div>
 <div class="spread subline"><span class="engine">${I('check',13)} ${txt(state)}</span>
 <button onclick="meal=(meal+1)%4;detail()">${mealNames[meal]} · ${portion(draft)} ${I('right',12)}</button></div>
 ${(session.warnings||[]).map(t=>`<p class="caution">${txt(t)}</p>`).join('')}
 ${pending.length?researchLinks():''}
 <div id="dm">${detailsMacro()}</div>
 <div class="spread rowTitle"><h3>食物与份量</h3><button onclick="searchSheet()" class="addFood">${I('plus',15)} 添加</button></div>
 ${draft.map((f,i)=>`<div class="grams"> <button class="grow left" onclick="searchSheet('',${i})"><b>${txt(f.name)}</b> ${I('edit',13)}<br><small>${fmt(f.n[0])} 大卡 / 100 ${unitOf(f)}</small></button>
 <div class="g"><input type="number" aria-label="份量${i}" inputmode="decimal" min="1" max="6000" step="any" value="${fmt(f.grams)}" oninput="setGrams(${i},this.value)"></div>${unitOf(f)}
 <div class="kcal"><b id="k${i}">${R(f.n[0]*f.grams/100)}</b><br><small>大卡</small></div>
 ${draft.length>1?`<button class="iconbtn red" onclick="draft.splice(${i},1);detail()">${I('x',15)}</button>`:''}</div>
 <div class="sourcePills"><button class="source" onclick="showSource(${i})">${I('book',13)} ${txt(describe(f))} ${I('right',13)}</button><button class="lookup" onclick="lookupExisting(${i})">联网查营养</button></div>`).join('')}
 <div class="shelf">${tag('半份','scaleDraft(0.5)')}${tag('双份','scaleDraft(2)')}${tag('一句话纠正','freeText(true)')}${tag('营养明细','nutrients()')}</div>
 <p class="tip">${session.estimated?'模型给出了参考重量':'请核对参考份量'}，照片不能准确称重。点击菜名可更正，点克数可修改。调味和用油会影响结果。</p>
 ${alternates?`<b>也可能是</b><div class="shelf">${alternates}</div>`:''}
 <div class="shelf">${mealNames.map((x,i)=>tag(x,'meal='+i+';detail()',meal===i)).join('')}</div>
 <div class="control">${primary('收藏为食谱','bookmark()','soft')}${editing>=0?primary('删除这餐','removeMeal()','soft red'):primary('重新选择','choosePhoto(false,false)','soft')}</div>`
 let actions=`<div class="row gap"><button class="macroBtn" aria-label="营养明细" onclick="nutrients()">${I('chart',21)}</button>${primary(editing<0?'确认记入日记':'保存修改','saveMeal()')}</div>`
 photoFrame(body,actions)
}
function setGrams(i,v){
 draft[i].grams=Number.isFinite(+v)?+v:0
 $('dm').innerHTML=detailsMacro();$('k'+i).textContent=R(draft[i].grams*draft[i].n[0]/100)
 let btn=document.querySelector('.subline button');if(btn)btn.innerHTML=mealNames[meal]+' · '+portion(draft)+' '+I('right',12)
}
function showSource(i){
 const f=draft[i],r=foodById.get(f.id)
 if(f.evidence)evidenceUrl=f.evidence.url
 sheet('数据来源',`<div class="stack"><h2>${txt(f.name)}</h2><div class="well info">${txt(describe(f))}<br>
 ${f.evidence?'DeepSeek 搜索 · 按网页营养表换算':f.id?txt(f.desc||(r&&r[0])||f.name)+'<br>FoodData Central · '+(f.via==='online'?'在线查询':f.id>2700000?'FNDDS 本地快照':'SR Legacy 本地快照'):f.local?'来自你手动填写的营养数据':'中文食物模板近似值，不是实测或 USDA 记录'}</div>
 ${f.evidence?sourceEvidence(f.evidence)+primary('查看原网页','externalSource()','soft'):''}<h3>每 100 ${unitOf(f)}</h3>${f.n.map((n,j)=>`<div class="spread"><span>${['热量',...macroNames][j]}</span><b>${n} ${j?'g':'大卡'}</b></div>`).join('')}
 <div class="well">${f.grams} ${unitOf(f)} × ${f.n[0]} ÷ 100 ≈ <b>${R(f.grams*f.n[0]/100)} 大卡</b></div>
 ${primary('更正食物','searchSheet("",'+i+')'.replace('""',"''"),'soft')}${primary('返回本餐','detail()')}</div>`,detail)
}
function searchSheet(query='',idx=-1){
 pendingIndex=idx
 sheet(idx<0?'添加食物':'更正食物',`<input id="query" type="text" placeholder="中文菜名或英文关键词" value="${txt(query)}" oninput="searchUpdate()">
 <button class="lookup" onclick="lookupTyped()">${I('book',15)} DeepSeek 联网查营养</button> ${config().online?`<button class="lookup" onclick="liveSearch()">${I('book',15)} 查询 USDA 在线库</button>`:''}
 <div class="searchResults" id="results"></div><p class="tip">按每 100 克或 100 毫升标注。USDA 食物请留意生熟和烹调方式。</p>${primary('自建食物','customSheet($(&quot;query&quot;).value)','soft')}`,draft.length?detail:picture&&!isCode?()=>failPhoto('请选择候选或手动查找'):entryOptions)
 searchUpdate()
}
function searchUpdate(){
 const q=$('query').value.trim().toLowerCase();const list=dictionary().filter(f=>!q||f.name.includes(q)||f.aliases.some(a=>a.toLowerCase().includes(q)))
 results=list.map(f=>normalized(f))
 if(q.length>1&&/[a-z]/.test(q))results.push(...matches(q).slice(0,80).map(o=>record(o.row)))
 renderResults()
}
async function liveSearch(){
 let q=$('query').value.trim(),f=exact(q),en=(f&&f.aliases.find(s=>/^[a-z]/i.test(s)))||q
 if(!/^[a-zA-Z]/.test(en))return notice('请输入英文关键词，或选择有英文别名的食物。')
 let anchor=$('results');anchor.textContent='正在查询 USDA…'
 try{
  const out=await sendRequest('fdc',{query:en})
  if(anchor!==$('results')||$('query').value.trim()!==q)return
  results=out.rows.map(r=>record(r,r[0],100,true));renderResults()
 }catch(e){if(anchor===$('results')){searchUpdate();notice(e.message+'，已显示本机结果')}}
}
function renderResults(){
 $('results').innerHTML=results.length?results.map((f,i)=>`<button class="searchRow" onclick="chooseFood(${i})"><div class="grow">${txt(f.name)}<br><small>${txt(describe(f))} · /100 ${unitOf(f)}</small></div><strong class="nowrap">${fmt(f.n[0])} 大卡</strong>${I('plus',16)}</button>`).join(''):'<div class="empty">未找到，试试别名或自建食物。</div>'
}
function chooseFood(i){
 const f=results[i],adding=pendingIndex<0
 if(adding)draft.push(foodCopy(f));else draft[pendingIndex]=foodCopy(f,unitOf(f)===unitOf(draft[pendingIndex])?draft[pendingIndex].grams:f.grams)
 if(adding&&session.pending&&session.pending.length)session.pending=session.pending.filter(x=>x.zh!==f.name&&x.en.toLowerCase()!==f.name.toLowerCase())
 pendingIndex=-1;detail()
}
function openRecord(i){
 session={title:'已记录'};options=[];isCode=false
 let m=daily().meals[i];editing=i;meal=m.meal;picture=tempPhoto=m.photo||'';draft=m.items.map(x=>({...x}));pendingIndex=-1;selectedCode='';detail()
}
function saveMeal(onlyMatched=false){
 if(!valid())return notice('单项份量需在 1 至 6000 之间')
 if((session.pending||[]).length&&!onlyMatched)return sheet('还有食物未计入', '<div class="stack"><div class="well info">'+txt(session.pending.map(x=>x.zh).join('、'))+' 还未计入。</div>'+primary('返回补充','detail()')+primary('仅保存已确认项目','saveMeal(true)','soft')+'</div>', detail)
 const rec={meal,items:draft,photo:tempPhoto||'',time:editing>=0?daily().meals[editing].time:Date.now()}
 if(editing>=0)write().meals[editing]=rec;else write().meals.push(rec)
 page=0
 if(!picture)return done('已记录 '+R(total(rec.items)[0])+' 大卡')
 if(!store()){try{db=JSON.parse(native?Pocket.read():localStorage.getItem('shiguang'))||empty()}catch(e){}return}
 render();let seq=++photoToken
 photoFrame(`<div class="successPanel"><div class="doneIcon">${I('check',29)}</div><h2>${editing>=0?'已更新':'已记入'}${mealNames[meal]}</h2><p class="dim">${txt(draft.map(x=>x.name).join('、'))} · ${R(total(draft)[0])} 大卡</p></div>`,primary('回到日记','closeSheet()'),'savedFrame')
 document.querySelector('.savedFrame .topTools').style.display='none'
 setTimeout(()=>{if(seq===photoToken)closeSheet()},1550)
}
render()

