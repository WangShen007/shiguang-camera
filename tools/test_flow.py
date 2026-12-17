"""Run from the project root: CHROMIUM=/path/to/chrome python3 tools/test_flow.py photo.jpg [scores.json]
Uses simulated provider replies ONLY. Never submits the test image to the internet."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,base64,sys,os
photo='data:image/jpeg;base64,'+base64.b64encode(Path(sys.argv[1]).read_bytes()).decode()
scores=json.loads(Path(sys.argv[2]).read_text()) if len(sys.argv)>2 else [[1234,.95]]
Path('test').mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
 page.set_default_timeout(6000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("""
 window.requests=[];window.fake='normal';window.c={mode:'offline',online:false,model:'deepseek-flash',url:'https://api.deepseek.com'}
 window.Pocket={read:()=>localStorage.getItem('db'),save:s=>{localStorage.setItem('db',s);return true},photo:()=>busyPhoto(false)}
 window.Service={status:()=>JSON.stringify(window.c),save:s=>{c=JSON.parse(s);c.key=true;return ''},send:(id,k,s)=>{
 let body=JSON.parse(s);requests.push([k,Object.keys(body)])
 setTimeout(()=>networkReply(id,fake==='fail'?'测试超时':k==='fdc'?{rows:[['Rice, white, cooked',168878,130,2.69,28.17,0.28]]}:{items:[{zh:'白米饭',en:'white rice cooked',grams:150,kcal:9999},{zh:'鸡胸肉',en:'chicken breast cooked',grams:90}]}),85)
 }}
 """)
 page.goto((Path('assets/index.html').resolve()).as_uri())
 ev=page.evaluate
 def shot(n):
  page.wait_for_timeout(580);page.screenshot(path='test/'+n+'.png')
 def btn(t):
  page.locator('#modal button' if page.locator('#modal').is_visible() else 'button').filter(has_text=t).first.click()
 def scan(newScores=scores):
  btn('拍照识别食物');btn('从相册选择');page.evaluate('([p,s])=>{showScan(p);photoDone(s,p)}',[photo,newScores])
 def wait():
  page.wait_for_selector('.framePhoto #dm')
 assert ev('[NAMES.length,FOODS.length,USDA.length]')==[2024,162,13224],errors
 scan();page.wait_for_timeout(275);page.screenshot(path='test/scanning.png');wait()
 print('OFFLINE',ev('[draft[0].name,draft[0].id,draft[0].n,requests]'))
 assert ev('draft[0].name==="寿司" && draft[0].id===2708959 && !requests.length')
 shot('recognized')
 page.locator('.source').first.click();assert '2708959' in page.inner_text('#modal');shot('source');btn('返回本餐')
 page.fill('[aria-label="份量0"]','200');assert ev("total(draft)[0]")==188
 btn('确认记入日记');shot('saved')
 page.wait_for_timeout(1290);shot('diary')
 page.reload();page.locator('.entry').first.click();assert ev("picture.length>80 && draft[0].grams===200")
 page.locator('.plainEdit').click();page.fill('#query','white rice cooked')
 assert page.locator('.searchRow').count()>0 and page.locator('.inlinePhoto').is_visible()
 page.fill('#query','白米饭');page.locator('.searchRow').first.click()
 assert ev("draft[0].id===168878 && total(draft)[0]===260")
 btn('保存修改');page.wait_for_timeout(1770)
 assert ev("daily().meals[0].photo.length>80 && sums(daily())[0]===260")
 btn('我的');btn('AI 模型与热量来源');page.select_option('#modelMode','vision');shot('settings')
 page.check('#agree');page.check('#online');btn("保存设置");btn('日记')
 scan();wait()
 print('VISION+USDA MOCK',ev('[requests,draft,total(draft)]'))
 assert ev('requests[0][1].join(",")==="photo" && requests[1][0]==="fdc" && draft[0].via==="online" && draft[0].n[0]===130 && draft.length===2')
 ev("closeSheet();c.mode='text';c.online=false;requests=[]")
 scan();wait();assert ev("requests[0][1].join(',')==='labels'")
 ev("closeSheet();fake='fail'");scan();wait()
 assert '测试超时' in page.inner_text('#modal')
 ev("closeSheet();c.mode='offline'");scan([[1234,.1]])
 page.wait_for_selector('.failed')
 assert page.locator('.imageTop img').is_visible()
 btn('手动查找');page.fill('#query','香蕉');page.locator('.searchRow').first.click();wait()
 assert ev("draft[0].id===173944")
 ev("closeSheet();start(0);freeText()");page.fill('#words','鸡蛋2个，白米饭150g');btn('拆分并核对份量');assert ev('draft.length')==2
 ev("closeSheet();start(0);barcodeSheet('12345678');addBarcode()")
 page.fill('#customName','麦片饼')
 for k,v in zip(['K','0','1','2'],['400','11','45','18']):page.fill('#custom'+k,v)
 ev('saveCustom()');assert ev('draft[0].name')=='麦片饼'
 ev('closeSheet();start(0);barcodeSheet("12345678")');assert ev('draft[0].name')=='麦片饼'
 for width,height in [(320,640),(360,680),(390,844),(432,920)]:
  page.set_viewport_size({'width':width,'height':height})
  ev('closeSheet();switchTab(0);openRecord(0)')
  assert ev("document.querySelector('.innerContent').scrollWidth<=document.querySelector('.innerContent').clientWidth")
  assert page.locator('footer .primary').is_visible()
 print('PASS: settings, edit, search, diary, reopen, failure, mock text and vision, sizes, text, barcode')
 print('ERRORS',errors);assert not errors
 b.close()
