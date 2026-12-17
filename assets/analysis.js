const refs={白米饭:168878,糙米饭:168875,燕麦片:173904,吐司:172689,可颂:174987,贝果:167533,红薯:168484,玉米:169999,土豆:170438,土豆泥:168555,芋头:168486,藜麦饭:168917,鸡胸肉:171477,鸡腿:172388,鸡蛋:173424,煎蛋:173423,炒蛋:172187,三文鱼:175168,鳕鱼:171956,金枪鱼:171986,虾仁:175180,豆腐:172476,纳豆:172443,毛豆:168411,扁豆:172421,鹰嘴豆:173757,烤土豆:170093,芦笋:168390,西兰花:169967,胡萝卜:170393,卷心菜:169975,黄瓜:168409,番茄:170457,生菜:169249,南瓜:168449,菠菜:168462,蘑菇:169251,牛油果:171705,苹果:171688,香蕉:173944,蓝莓:171711,草莓:167762,葡萄:174683,橙子:169097,芒果:169910,梨:167776,桃子:169928,猕猴桃:168153,菠萝:168193,西瓜:167765,牛奶:172217,低脂牛奶:170872,酸奶:171284,豆浆:172446,咖啡:171890,茶:173227,花生:173806,杏仁:170567,核桃:170187,黄油:173410,橄榄油:171413,白糖:169655,蜂蜜:169640,巧克力:170272,芝士蛋糕:172711}
const foodById=new Map(USDA.map(row=>[row[1],row]))
function nutrients(){
 const rows=draft.map(f=>foodById.get(f.id||(!f.local&&refs[f.name])))
 const grams=draft.reduce((sum,f)=>sum+f.grams,0), names=['膳食纤维','钠','钙','铁','钾','维生素 C']
 const weights=total(draft).slice(1).map((v,i)=>v*[4,4,9][i]), den=weights.reduce((s,v)=>s+v,0)
 let content=detailsMacro()+'<h3>三大营养素供能占比</h3><div class="row" style="height:9px;overflow:hidden;border-radius:7px;background:#e8e9ee">'+weights.map((v,i)=>'<div style="width:'+(den?v*100/den:0)+'%;height:100%;background:'+colors[i]+'"></div>').join('')+'</div><div class="spread">'+weights.map((v,i)=>'<span><small>'+macroNames[i]+'</small> '+(den?R(v/den*100)+'%':'—')+'</span>').join('')+'</div><p class="tip">按蛋白质及碳水 4 大卡/g、脂肪 9 大卡/g 粗略换算，可能与包装总热量略有出入。</p>'
 content+='<h3>微量营养与纤维</h3>'
 if(rows.some(Boolean)){
  content+=names.map((name,i)=>{let sum=0,count=0; rows.forEach((row,j)=>{if(row&&row[i+6]!=null){sum+=draft[j].grams*row[i+6]/100;count++}});return '<div class="spread"><span>'+name+' <small>覆盖 '+count+'/'+rows.length+' 项</small></span><strong>'+(count?+sum.toFixed(2)+' '+(i?'mg':'g'):'—')+'</strong></div>'}).join('')
  content+='<p class="tip">只合计查得到的食材，空缺不表示为零。中文食物按相近配方参考；英文条目使用对应的 USDA 记录。烹调和调味可能改变实际数值。</p>'
 }else content+='<div class="well info">这份餐食没有可靠的微量营养记录。可拆成食材，或用英文搜索 USDA 数据库。</div>'
 content+='<h3>参考条目</h3>'+rows.map((row,i)=>'<div><b>'+txt(draft[i].name)+'</b> · '+fmt(draft[i].grams)+' '+unitOf(draft[i])+'<br><small>'+(row?'FDC '+row[1]+' · '+txt(row[0]):draft[i].evidence?'联网营养表 · 仅基础营养':'未匹配数据')+'</small></div>').join('')
 sheet('营养明细','<div class="stack">'+content+primary('返回餐食','detail()','soft')+'</div>',detail)
}

