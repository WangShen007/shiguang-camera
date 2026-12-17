// 中文常用估算模板: 名称|别名或视觉标签|每份克重|kcal/蛋白/碳水/脂肪 每100g
const FOODS=`白米饭|大米饭 米饭 米饭饭 蒸饭 white_rice steamed_rice rice|150|130 2.7 28.2 .3
糙米饭|糙米 brown_rice|150|123 2.7 25.6 1
燕麦片|麦片 rolled_oats oatmeal|40|379 13.2 67.7 6.5
白粥|粥 稀饭 congee porridge|250|46 1 10 .1
吐司|面包 全麦吐司 toast bread rye_bread whole_wheat_bread white_bread|35|265 9 49 3.2
可颂|牛角包 croissant|65|406 8.2 45.8 21
贝果|bagel|90|257 10 50 1.5
馒头|mantou steamed_bun|90|223 7 47 .9
包子|肉包 小笼包 生煎包 baozi xiaolongbao bao steamed_buns|80|230 9 30 8
红薯|地瓜 番薯 sweet_potato|150|90 2 20.7 .2
玉米|甜玉米 玉米棒 corn_on_the_cob sweet_corn corn|150|96 3.4 21 1.5
土豆|马铃薯 potato baked_potato|180|93 2.5 21 .1
土豆泥|mashed_potato mashed_potatoes|150|113 2.2 17 4.2
山药|yam|120|65 1.5 14 .1
芋头|taro|100|112 1.5 26 .2
藜麦饭|藜麦 quinoa|160|120 4.4 21.3 1.9
煎饼果子|煎饼 jianbing|210|225 8 30 8
炸酱面|zhajiangmian jajangmyeon|300|164 6 23 5
牛肉面|牛肉拉面 beef_noodle_soup|400|107 6 15 2.5
拉面|豚骨拉面 ramen tonkotsu_ramen miso_ramen shoyu_ramen noodle_soup noodles noodle|400|108 5 14 3.6
米粉|米线 rice_noodles rice_vermicelli|220|109 1.8 25 .2
乌冬面|乌冬 udon yaki_udon|280|120 3 24 1
荞麦面|soba zaru_soba|220|99 5 21 .1
河粉|越南河粉 pho|350|72 4 10 1.7
意大利面|意面 意粉 意大利肉酱面 spaghetti pasta spaghetti_bolognese bolognese_sauce carbonara pasta_salad macaroni_and_cheese spaghetti_carbonara linguine lasagne lasagna tagliatelle fettuccine ravioli penne spaghetti_and_meatballs|250|165 6 24 5
炒面|炒粉 chow_mein yakisoba pad_thai fried_noodles|250|180 6 25 6
焗饭|risotto baked_rice|240|168 5 23 6
蛋炒饭|炒饭 fried_rice chahan nasi_goreng yangzhou_fried_rice chicken_fried_rice|250|174 5.8 25 5.4
牛肉盖饭|牛丼 牛肉饭 gyudon gyūdon|350|174 8 22 5.8
咖喱饭|咖喱鸡 咖喱牛肉 咖喱 japanese_curry curry curry_rice chicken_curry katsu_curry|320|153 6 20 5.4
鸡肉饭|海南鸡饭 chicken_rice hainanese_chicken_rice|300|166 10 21 4.5
照烧鸡饭|照烧鸡 teriyaki teriyaki_chicken|300|161 10 20 4.6
石锅拌饭|拌饭 bibimbap|320|145 6 20 4.4
鳗鱼饭|鳗鱼盖饭 unagi unadon|300|190 11 22 6.5
炸猪排饭|猪排饭 katsudon|350|195 8 24 7
饭团|日式饭团 onigiri|110|171 4.2 33 2.3
寿司|三文鱼寿司 寿司卷 sushi nigiri chirashizushi makizushi california_roll inarizushi gimbap|150|150 6 26 2.4
水饺|饺子 蒸饺 dumpling dumplings jiaozi dim_sum|180|210 9 28 7
煎饺|锅贴 gyoza potsticker|160|245 9 29 10.3
馄饨|云吞 wonton wonton_soup|220|110 5 14 3.8
烧麦|siu_mai shumai|100|220 7 30 8
肠粉|rice_noodle_roll|180|135 4 19 4
粽子|zongzi|150|220 6 36 6
披萨|比萨 披萨饼 pizza neapolitan_pizza pizza_margherita pizza_marinara pepperoni_pizza chicago-style_pizza new_york-style_pizza pepperoni hawaiian_pizza pizza_al_taglio|125|266 11 33 10
汉堡|牛肉汉堡 芝士汉堡 汉堡包 hamburger cheeseburger burger veggie_burger chicken_sandwich slider patty|190|260 13 26 11.5
热狗|hot_dog chili_dog corn_dog|130|275 10 24 15
三明治|sandwich ham_and_cheese_sandwich club_sandwich submarine_sandwich BLT grilled_cheese egg_sandwich tuna_sandwich meatball_sandwich grilled_cheese_sandwich|150|240 10 26 10.5
卷饼|墨西哥卷饼 burrito wrap tortilla quesadilla breakfast_burrito|220|195 8 25 7
塔可|taco tacos|120|210 9 23 9
薯条|炸薯条 fries french_fries cheese_fries waffle_fries poutine potato_wedges|110|312 3.4 41 15
薯片|potato_chip potato_chips|30|536 7 53 35
炸鸡|炸鸡翅 炸鸡腿 fried_chicken chicken_wings chicken_nugget fried_chicken_wings buffalo_wing buffalo_wings karaage chicken_fingers|140|266 22 10 15
鸡胸肉|鸡肉 鸡胸 水煮鸡胸 chicken_breast chicken grilled_chicken roast_chicken|120|165 31 0 3.6
鸡腿|鸡腿肉 chicken_leg chicken_thigh|110|209 26 0 11
鸡翅|chicken_wing|80|254 24 0 17
宫保鸡丁|kung_pao_chicken|180|185 15 10 9.5
鸡蛋|水煮蛋 煮鸡蛋 水煮鸡蛋 白煮蛋 蛋 boiled_egg egg hard-boiled_egg soft-boiled_egg poached_egg|50|155 12.6 1.1 10.6
煎蛋|煎鸡蛋 荷包蛋 fried_egg|50|196 14 1 15
炒蛋|炒鸡蛋 scrambled_eggs omelette omelet tamagoyaki|100|164 11 2 12.5
西红柿炒鸡蛋|番茄炒蛋 番茄炒鸡蛋 西红柿炒蛋|180|110 6 4 8
牛排|煎牛排 steak beefsteak rib_eye_steak filet_mignon sirloin_steak grilled_steak t-bone_steak roast_beef|180|250 26 0 16
牛肉|烤牛肉 熟牛肉 beef beef_stew roast_beef|120|215 27 0 12
猪肉|瘦肉 pork pork_chop|120|210 27 0 11
红烧肉|五花肉 dongpo_pork pork_belly|100|400 15 4 36
排骨|肋排 烤排骨 ribs barbecued_ribs spare_ribs baby_back_ribs|120|285 22 3 20.5
羊肉|羊排 lamb lamb_chop|120|258 26 0 17
烤串|烧烤 羊肉串 肉串 kebab satay yakitori skewer|120|230 22 5 13.5
火腿|ham|40|145 21 2 6
香肠|烤肠 sausage bratwurst|70|301 13 2 27
培根|bacon|30|541 37 1.4 42
烤鸭|北京烤鸭 peking_duck roast_duck|90|337 19 0 29
三文鱼|鲑鱼 salmon grilled_salmon smoked_salmon salmon_steak|130|206 22 0 12.4
刺身|生鱼片 sashimi|100|143 21 0 6.5
鳕鱼|鱼肉 白身鱼 cod fish grilled_fish|120|105 23 0 .9
金枪鱼|tuna|100|132 28 0 1.7
虾仁|大虾 虾 shrimp prawn shrimp_cocktail|100|99 24 .2 .3
蟹肉|螃蟹 crab|100|97 19 0 1.5
扇贝|scallop|100|111 20 5 1
炸鱼薯条|fish_and_chips|220|230 12 25 9
天妇罗|tempura|120|239 10 21 13
豆腐|豆干 tofu|120|90 10 2 5
麻婆豆腐|mapo_tofu|180|145 8 6 10
纳豆|natto|45|211 19 12 11
毛豆|edamame|100|121 12 9 5
扁豆|lentil lentils|120|116 9 20 .4
鹰嘴豆|chickpeas hummus|100|164 9 27 2.6
烤土豆|roasted_potato|140|144 3 23 4.4
芦笋|asparagus|90|22 2.4 4.1 .2
西兰花|花椰菜 broccoli|120|35 2.4 7 .4
胡萝卜|carrot carrots|80|41 .9 10 .2
卷心菜|包菜 cabbage|100|25 1.3 5.8 .1
黄瓜|cucumber|100|15 .7 3.6 .1
小番茄|樱桃番茄 圣女果 cherry_tomato|100|18 .9 3.9 .2
番茄|西红柿 tomato|120|18 .9 3.9 .2
生菜|lettuce|80|15 1.4 2.9 .2
南瓜|pumpkin|130|26 1 6.5 .1
菠菜|spinach|100|23 2.9 3.6 .4
蘑菇|mushroom|80|22 3 3 .3
蔬菜沙拉|沙拉 蔬菜 salad greek_salad caprese_salad cobb_salad caesar_salad green_salad garden_salad vegetable_salad|180|72 2.5 6 4.3
三文鱼沙拉|salmon_salad poke poke_bowl|200|141 9 12 6.3
牛油果|鳄梨 avocado guacamole|80|160 2 8.5 14.7
苹果|apple|180|52 .3 14 .2
香蕉|banana|115|89 1.1 23 .3
蓝莓|blueberry blueberries|80|57 .7 14.5 .3
草莓|strawberry strawberries|100|32 .7 7.7 .3
葡萄|grapes grape|120|69 .7 18 .2
橙子|橘子 orange|160|47 .9 11.8 .1
芒果|mango|160|60 .8 15 .4
梨|pear|180|57 .4 15 .1
桃子|peach|140|39 .9 9.5 .3
猕猴桃|奇异果 kiwi kiwifruit|100|61 1.1 15 .5
菠萝|凤梨 pineapple|130|50 .5 13 .1
西瓜|watermelon|200|30 .6 7.6 .2
水果沙拉|水果拼盘 fruit_salad|160|65 .6 15 .4
牛奶|全脂牛奶 milk whole_milk|250|61 3.2 4.8 3.3
低脂牛奶|脱脂牛奶 low-fat_milk|250|42 3.4 5 1
酸奶|yogurt yoghurt greek_yogurt|140|73 5 8 2.2
豆浆|soy_milk|250|36 3 3 1.3
果汁|橙汁 orange_juice juice smoothie|250|45 .7 10 .2
咖啡|黑咖啡 美式 美式咖啡 americano espresso coffee black_coffee|240|2 .2 0 0
拿铁|拿铁咖啡 cappuccino latte caffè_latte flat_white|260|60 3 5 3
奶茶|珍珠奶茶 bubble_tea milk_tea|450|76 1 13 2
可乐|汽水 cola soda soft_drink|330|42 0 10.6 0
热可可|hot_chocolate|230|80 3 10 3.1
茶|绿茶 红茶 乌龙茶 tea green_tea black_tea|250|1 0 .2 0
水|白水 矿泉水 water|250|0 0 0 0
芝士|奶酪 cheese cheddar_cheese|28|403 25 1.3 33
坚果|混合坚果 nuts mixed_nuts|28|607 20 21 54
花生|peanuts peanut|28|567 26 16 49
杏仁|almonds almond|28|579 21 22 50
核桃|walnut walnuts|28|654 15 14 65
花生酱|peanut_butter|16|588 25 20 50
黄油|butter|10|717 .9 .1 81
橄榄油|食用油 油 olive_oil|10|884 0 0 100
沙拉酱|蛋黄酱 mayonnaise|15|680 1 1 75
白糖|糖 sugar|5|387 0 100 0
蜂蜜|honey|15|304 .3 82.4 0
巧克力|chocolate chocolate_bar|25|535 7.7 59 30
芝士蛋糕|蓝莓芝士蛋糕 奶酪蛋糕 cheesecake|125|314 5.5 25.5 22.5
蛋糕|巧克力蛋糕 纸杯蛋糕 cake chocolate_cake sponge_cake red_velvet_cake cupcake birthday_cake shortcake|100|350 5 52 14
提拉米苏|tiramisu tiramisù|110|285 6 29 16
布丁|pudding crème_brûlée flan crème_caramel|100|150 4 23 5
冰淇淋|冰激凌 ice_cream gelato sundae soft_serve|88|207 3.5 24 11
甜甜圈|doughnut donut|75|421 5 51 22.5
华夫饼|waffle waffles|90|291 8 33 14
松饼|pancake pancakes|100|227 6 28 10
饼干|曲奇 cookie chocolate_chip_cookie cookies biscuit|27|480 6 64 22
马卡龙|macaron macarons|20|400 8 55 17
抹茶糯米团|大福 麻薯 mochi daifuku|60|235 4 50 2
关东煮|oden|250|74 6 8 2
章鱼烧|takoyaki|150|174 6 22 7
大阪烧|okonomiyaki|220|170 8 20 6.5
味噌汤|miso_soup|180|38 3 4 1
番茄汤|tomato_soup|220|48 1 8 1.3
浓汤|奶油蘑菇汤 soup chowder clam_chowder|220|78 3 9 3.3
火锅|麻辣烫 hot_pot shabu-shabu sukiyaki|300|135 10 8 7
寿喜烧|すき焼き|200|154 12 8 8
海鲜饭|paella|230|161 9 21 4.5
馅饼|苹果派 pie apple_pie pumpkin_pie tart|110|265 4 34 13
酥皮点心|糕点 pastry baklava puff_pastry|75|385 6 42 21
炸春卷|春卷 egg_roll spring_roll|80|225 7 27 10
泡菜|韩国泡菜 kimchi|60|15 1 2.4 .5`.split('\n').map(line=>{const [name,aliases,grams,macros]=line.split('|');return {name,aliases:aliases.split(' ').map(a=>a.replace(/_/g,' ')),grams:+grams,n:macros.split(' ').map(Number)}})
