"""UI regression with simulated nutrient labels (not real Sprite data), never uses API credits or a PAT."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,os,sys
photo='data:image/jpeg;base64,'+base64.b64encode(Path(sys.argv[1]).read_bytes()).decode()
Path('test').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
 page.set_default_timeout(12000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("""
 window.payloads=[];window.scenario='single';window.rows='normal';window.github=[];window.c={mode:'vision',key:true,research:false,online:false,model:'deepseek-flash',url:'https://api.deepseek.com'}
 window.Pocket={read:()=>localStorage.getItem('db'),save:s=>{localStorage.setItem('db',s);return true},photo:()=>busyPhoto(false),source:url=>window.opened=url}
 window.Service={status:()=>JSON.stringify(window.c),save:s=>{c=JSON.parse(s);c.key=true;return ''},send:(id,k,s)=>{
 let body=JSON.parse(s);payloads.push([k,Object.keys(body),body.query]);
 let items=[{zh:'雪碧',en:'Sprite',grams:0,ml:330}];
 if(scenario==='mixed')items.push({zh:'白米饭',en:'white rice cooked',grams:150});
 let out={rows:[{name:'雪碧 · 原味（测试）',n:[40,0,10,0],unit:'ml',amount:100,url:'https://example.org/regular',title:'模拟测试标签',quote:'每100ml 能量 40 kcal 蛋白质 0 g 碳水化合物 10 g 脂肪 0 g'},
 {name:'雪碧 · 无糖（测试）',n:[0,0,0,0],unit:'ml',amount:100,url:'https://example.org/zero',title:'测试零糖',quote:'每100ml 能量 0 kcal 蛋白质 0 g 碳水化合物 0 g 脂肪 0 g'}]};
 setTimeout(()=>networkReply(id,k==='scan'?{items}:rows==='empty'?{rows:[]}:rows==='fail'?'服务异常':out),rows==='slow'?900:40)
 }};
 window.v={state:'idle',version:'2.1',auto:false,saved:false};
 window.Releases={info:()=>JSON.stringify(v),preferences:(t,a,d)=>{v.auto=a&&!d;v.saved=!d;return ''},check:a=>{github.push('check:'+a);if(a)return;Object.assign(v,{next:'2.2',state:'available',bytes:19000000,message:'发现新版本'});onUpdateState()},download:()=>{github.push('download');v.state='downloading';v.progress=56;onUpdateState();setTimeout(()=>{v.state='ready';v.message='校验完成';onUpdateState()},350)},install:()=>{github.push('install')}}
 """)
 page.goto(Path('assets/index.html').resolve().as_uri())
 ev=page.evaluate
 def btn(t):
  page.locator('#modal button' if page.locator('#modal').is_visible() else 'button').filter(has_text=t).first.click()
 def scan():
  btn('拍照识别食物');btn('从相册选择');ev('(x)=>{showScan(x);photoDone([[1234,.9]],x)}',photo)
  page.wait_for_selector('.researchMiss')
 def lookup():
  btn('DeepSeek 联网查营养')
  assert page.input_value('#webQuery')=='雪碧'
 def run():
  btn('开始联网查询');page.wait_for_selector('.researchRow')
 scan();assert ev('payloads.length===1&&!draft.length&&!daily().meals.length')
 lookup();btn('设置联网查询');assert page.is_checked('#research');page.check('#agree');btn('保存设置');run()
 assert ev("payloads[1][0]==='research'&&payloads[1][1].join()==='query'&&payloads[1][2]==='雪碧'")
 assert page.locator('.researchRow').count()==2
 btn('查看证据');btn('用浏览器查看来源');assert ev("opened.endsWith('/regular')")
 btn('返回候选');btn('选择这款');assert page.input_value('#webAmount')=='330'
 page.fill('#webAmount','0');btn('加入这餐');assert ev('!draft.length')
 btn('500 ml');assert '200' in page.inner_text('#webPortion')
 page.check('#rememberFood');btn('加入这餐')
 assert ev("draft.length===1&&draft[0].unit==='ml'&&draft[0].grams===500&&total(draft)[0]===200&&!daily().meals.length&&!session.pending.length")
 page.fill('[aria-label="份量0"]','330')
 assert ev('total(draft)[0]===132&&total(draft)[2]===33')
 btn('确认记入日记');page.wait_for_timeout(1600);page.reload()
 assert '330 ml' in page.inner_text('#main');page.locator('.entry').first.click();btn('联网营养表');assert 'https' not in page.inner_text('#modal') and '每 100 ml' in page.inner_text('#modal')
 btn('返回本餐');ev("closeSheet();c.research=true;scenario='mixed'");scan();btn('确认记入日记');btn('返回补充');assert ev("daily().meals.length===1");lookup();run()
 page.locator('#webChoices article').last.locator('button.soft').click();btn('加入这餐')
 assert ev("draft.length===2&&draft[1].n[0]===0&&total(draft)[0]===195&&!session.pending.length&&portion(draft)==='150 g + 330 ml'")
 assert '150 g + 330 ml' in page.inner_text('#modal')
 for w,h in [(320,640),(360,720),(432,920)]:
  page.set_viewport_size({'width':w,'height':h})
  assert ev("document.querySelector('.innerContent').scrollWidth<=document.querySelector('.innerContent').clientWidth")
 ev("closeSheet();rows='empty';scenario='single'");scan();lookup();btn('开始联网查询');page.wait_for_timeout(225)
 assert '未查到' in page.inner_text('#researchStatus')
 ev("rows='fail'");btn('开始联网查询');page.wait_for_timeout(225)
 assert '服务异常' in page.inner_text('#researchStatus')
 ev("rows='slow'");btn('开始联网查询');ev("goBack()");page.wait_for_timeout(1100);assert ev("!draft.length&&!document.getElementById('webChoices')")
 ev("closeSheet()");btn('我的');btn('我的食物');btn('雪碧');assert ev("draft[0].grams===500&&draft[0].unit==='ml'&&draft[0].evidence.url.endsWith('/regular')")
 ev('closeSheet()');btn('检查更新')
 page.fill('#githubRead','mock-placeholder');page.check('#autoCheck');btn('保存并检查更新');assert ev("v.auto&&v.saved&&github.join(',')==='check:true,check:false'")
 btn('下载更新');assert '56%' in page.inner_text('#releaseState');btn('继续安装')
 assert ev("github.slice(-2).join()==='download,install'&&!JSON.stringify(db).includes('mock-placeholder')")
 btn('清除令牌');assert ev("!v.saved&&!v.auto")
 assert not errors,errors
 print('PASS: same-photo setup, consent, query-only search, 2 variants, per-ml math, no auto-log, sources, local food, mixed meal, failures, stale reply and GitHub controls')
 b.close()
