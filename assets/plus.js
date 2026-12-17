'use strict'
/* v2.1. Amount stays in the historic "grams" field. unit determines its dimension. */
function unitOf(f){return f&&f.unit==='ml'?'ml':'g'}
function portion(items){
 const a=items.reduce((acc,f)=>{acc[unitOf(f)]+=f.grams;return acc},{g:0,ml:0})
 return ['g','ml'].filter(u=>a[u]).map(u=>fmt(a[u])+' '+u).join(' + ')||'0'
}
function researchLinks(){
 return (session.pending||[]).map((x,i)=>`<div class="researchMiss"><div><span class="miniMark">待补充</span> <b>${txt(x.zh)}</b></div>
 <div class="spread"><button onclick="lookupMissing(${i})">${I('book',16)} DeepSeek 联网查营养</button>
 <button class="secondary" onclick="searchSheet(session.pending[${i}].zh)">手动查找</button></div></div>`).join('')
}
function lookupMissing(i){
 let x=session.pending[i]
 beginLookup(x.zh,-1,x,()=>draft.length?detail():failPhoto('请核对商品名称和规格，或手动查找。'))
}
function lookupExisting(idx){beginLookup(draft[idx].name,idx,null,detail)}
function lookupTyped(){
 const q=$('query').value.trim(),idx=pendingIndex
 const item=(session.pending||[]).find(x=>x.zh===q)
 beginLookup(q,idx,item,()=>searchSheet(q,idx))
}
let lookup=null
function beginLookup(q,idx,missing,back){
 lookup={q,idx,missing,back,rows:[]};lookupPage()
}
function lookupPage(){
 const l=lookup,c=config(),enabled=c.research&&c.key
 sheet('DeepSeek 联网查营养',`<div class="stack">
 <label>品牌、口味与销售地区<input id="webQuery" oninput="lookup.rows=[];$('webChoices').innerHTML='';$('researchStatus').textContent=''" type="text" maxlength="80" autocomplete="off" placeholder="例如：雪碧 原味 中国大陆" value="${txt(l.q)}"></label>
 <p class="dim">普通版和零糖版可能完全不同。写清口味、地区，按瓶身标签核对。</p>
 ${enabled?`<div class="well info">只发送上面的名称，不再上传照片。DeepSeek 搜索网页并用 Flash 整理，可能产生搜索及模型费用。</div>
 ${primary('开始联网查询','runLookup()')}`:`<div class="well info">先在设置里开启「DeepSeek 联网查营养」，填写自己的 API Key。即使拍照用本机识别，也能单独开这个选项。</div>
 ${primary('设置联网查询','lookupSetup()')}`}
 <div id="researchStatus" role="status"></div>
 <div class="stack" id="webChoices"></div>
 ${primary('改用手动查找','lookupManual()','soft')}
 </div>`,l.back)
 if(l.rows.length)webChoices()
}
function lookupManual(){
 const q=$('webQuery').value.trim()
 searchSheet(q,lookup.idx)
}
function lookupSetup(){lookup.q=$('webQuery').value.trim();modelOptions(lookupPage)}
async function runLookup(){
 const q=$('webQuery').value.trim();if(!q)return notice('先输入商品名或食物名')
 const l=lookup,anchor=$('researchStatus'),button=anchor.previousElementSibling,field=$('webQuery')
 const live=()=>l===lookup&&anchor===$('researchStatus')&&field.value.trim()===q
 l.q=q;l.rows=[];$('webChoices').innerHTML='';field.readOnly=true;button.disabled=true
 anchor.innerHTML='<div class="lookStatus"><i></i>正在检索营养表并逐项核对来源…</div>'
 try{
  const out=await sendRequest('research',{query:q});if(!live())return
  l.rows=out.rows.filter(r=>['ml','g'].includes(r.unit)&&r.name&&r.quote&&r.url.startsWith('https://')&&Array.isArray(r.n)&&r.n.length===4&&r.n.every(v=>Number.isFinite(v)&&v>=0))
  webChoices()
 }catch(e){if(live())anchor.textContent='没有添加。'+e.message+'，可以重试或手动录入。'}
 finally{if(live()){field.readOnly=false;button.disabled=false}}
}
function webChoices(){
 const l=lookup
 $('researchStatus').textContent=l.rows.length?'按同一基准对比，点选后再填份量。':'未查到有完整来源的热量、蛋白质、碳水和脂肪。试试加上品名、地区，或按包装自建食物。'
 $('webChoices').innerHTML=l.rows.map((r,i)=>`<article class="researchRow">
 <div class="spread"><strong>${txt(r.name)}</strong><small class="nowrap">每 100 ${r.unit}</small></div>
 ${webMacros(r,100)}
 <button class="sourceLink" onclick="readWeb(${i})">${I('book',14)} ${txt(host(r.url))} · 查看证据 ${I('right',13)}</button>
 ${primary('选择这款','webChoose('+i+')','soft')}</article>`).join('')
}
function host(s){try{return new URL(s).hostname}catch(e){return ''}}
function webMacros(r,v){
 return `<div class="webMacros">${r.n.map((x,i)=>`<span><small>${['大卡',...macroNames][i]}</small><b>${fmt(x*v/100)}${i?' g':''}</b></span>`).join('')}</div>`
}
function sourceEvidence(r){
 return `<div class="evidence"><b>${txt(r.title||host(r.url))}</b><p>${txt(r.quote)}</p><small>${txt(host(r.url))} · 网页摘录，可能对应其他规格。</small></div>`
}
let evidenceUrl=''
function readWeb(i){
 const row=lookup.rows[i];evidenceUrl=row.url
 sheet('营养证据',`<div class="stack">${sourceEvidence(row)}${primary('用浏览器查看来源','externalSource()','soft')}${primary('返回候选','lookupPage()')}</div>`,lookupPage)
}
function externalSource(){
 if(!window.Pocket||!Pocket.source)return notice('请在安卓应用内打开')
 Pocket.source(evidenceUrl)
}
function webChoose(i){
 const l=lookup,r=l.rows[i],old=l.idx>=0?draft[l.idx]:null,exactVolume=l.missing&&l.missing.ml
 const fallback=r.unit==='ml'?exactVolume:l.missing&&l.missing.grams
 const initial=old&&unitOf(old)===r.unit?old.grams:fallback||r.amount||100
 l.selected=i;evidenceUrl=r.url
 sheet('确认食物与份量',`<div class="stack">
 <h3>${txt(r.name)}</h3><p class="dim">每 100 ${r.unit} · ${fmt(r.n[0])} 大卡，按实际食用量核对。</p>
 <label>${r.unit==='ml'?'饮用量 · ml':'食用量 · g'}<input type="number" inputmode="decimal" min="1" max="6000" step="any" id="webAmount" value="${initial}" oninput="refreshResearchAmount()"></label>
 <div class="shelf">${(r.unit==='ml'?[100,250,330,500,600]:[50,100,150,200,250]).map(n=>tag(n+' '+r.unit,"$('webAmount').value="+n+";refreshResearchAmount()")).join('')}</div>
 <div class="researchRow" id="webPortion">${webMacros(r,initial)}</div>
 <label class="checkLine"><input type="checkbox" id="rememberFood"><span>同时保存到「我的食物」，下次不必联网。</span></label>
 ${primary(l.idx<0?'加入这餐，继续核对':'替换这一项，继续核对','acceptWeb()')}
 <p class="dim">网页数据由 AI 整理，可能有误，以包装营养表为准。加入后仍需确认才写入日记。</p>
 ${sourceEvidence(r)}${primary('查看原网页','externalSource()','soft')}
 </div>`,lookupPage)
}
function refreshResearchAmount(){
 const grams=+$('webAmount').value;$('webPortion').innerHTML=grams>=1&&grams<=6000?webMacros(lookup.rows[lookup.selected],grams):'请输入 1 至 6000 的有效份量'
}
function acceptWeb(){
 const l=lookup,r=l.rows[l.selected],grams=+$('webAmount').value
 if(!(grams>=1&&grams<=6000))return notice('请核对份量，范围 1 至 6000')
 const f={name:r.name,unit:r.unit,grams,n:r.n,via:'research',local:true,aliases:[],evidence:{title:r.title,url:r.url,quote:r.quote}}
 if($('rememberFood').checked){
  const old=db.custom
  db.custom=[{...f},...db.custom.filter(a=>!(a.via==='research'&&a.name===f.name&&a.unit===f.unit&&a.evidence.url===f.evidence.url))]
  if(!store()){db.custom=old;return}
 }
 if(l.idx<0)draft.push(f);else draft[l.idx]=f
 if(session.pending&&l.missing)session.pending=session.pending.filter(x=>x!==l.missing)
 lookup=null;pendingIndex=-1;detail()
}
function releaseInfo(){try{return JSON.parse(Releases.info())}catch(e){return {version:'2.1',state:'idle'}}}
function updateLabel(){
 const c=releaseInfo()
 return ['available','ready'].includes(c.state)?'新版本 '+c.next:'v'+c.version
}
function updatePage(){
 const c=releaseInfo()
 sheet('检查更新',`<div class="stack">
 <div class="releaseBox"><div class="spread"><b>食光相机</b><span>当前 v${txt(c.version)}</span></div>
 <small>WangShen007/shiguang-camera</small>
 <div id="releaseState" aria-live="polite"></div></div>
 <p class="dim">仅检查 GitHub 正式发布的 Release。不会上传日记、图片或 DeepSeek 密钥。更新须在系统窗口确认，无需卸载旧版。</p>
 <label class="checkLine"><input id="autoCheck" type="checkbox" ${c.auto?'checked':''}><span>启动时自动检查更新（每天最多一次，不自动下载）</span></label>
 <label>私有仓库 · GitHub 只读令牌<input id="githubRead" type="password" autocomplete="off" spellcheck="false" maxlength="260" placeholder="${c.saved?'已在本机加密，留空不变':'github_pat_…'}"></label>
 <p class="dim">私库需要有权限的账号。在 GitHub 创建细粒度令牌，只选 shiguang-camera，Contents 设为 Read-only。仅在本机加密保存。请勿填写 DeepSeek 密钥。</p>
 ${primary('保存并检查更新','saveReleaseSettings(false)')}
 ${c.saved?primary('清除令牌并关闭自动检查','saveReleaseSettings(true)','soft red'):''}
 </div>`)
 onUpdateState()
}
function saveReleaseSettings(clear){
 if(!window.Releases)return notice('请在安卓安装包中使用')
 const err=Releases.preferences($('githubRead').value.trim(),$('autoCheck').checked,clear)
 if(err)return notice(err)
 $('githubRead').value='';updatePage()
 if(!clear)Releases.check(false)
 else notice('已删除 GitHub 令牌')
}
let versionNotice=''
function onUpdateState(){
 const c=releaseInfo(),el=$('releaseState')
 if(!el){
  if((c.state==='available'||c.state==='ready')&&versionNotice!==c.next){
   versionNotice=c.next;notice('发现新版 '+c.next+'，请在「我的 → 检查更新」查看')
   if(page===3)render()
  }
  return
 }
 const busy=['checking','verifying','downloading'].includes(c.state)
 const show=['available','ready','downloading','verifying'].includes(c.state)
 el.innerHTML=`${show?`<h2>v${txt(c.next)} · ${fmt(c.bytes/1048576)} MB</h2>`:''}
 <div class="releaseMsg">${txt(c.message||'输入私有仓库只读令牌，保存后即可检查。')}</div>
 ${c.state==='downloading'?`<div>${R(c.progress)}% ${track(c.progress,'#4ca672')}</div>`:''}
 ${c.state==='available'?primary('下载更新','Releases.download()'):c.state==='ready'?primary('继续安装','Releases.install()'):''}`
 document.querySelectorAll('#modal .stack>button,#githubRead,#autoCheck').forEach(el=>el.disabled=busy)
}
window.addEventListener('load',()=>{if(window.Releases)Releases.check(true)})
