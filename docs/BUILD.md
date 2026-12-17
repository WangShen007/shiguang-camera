# 食光相机 · Meal Lens 2.0

独立品牌的中文 Android 离线优先实现，包名 `cc.meal.lens`。参考 CalScan 的公开界面和功能组织，所有界面、图标、数据记录和交互另写。没有打包原 APK 的代码、品牌资源、密钥、付费模块或接口。本机模式不需要账号或 API Key；DeepSeek 为选配。交付的 APK 使用独立测试签名，不是原版升级包，也不是上架用的发行签名。

## 第一次用

1. 在 **Android 8.0 及以上** 的手机上打开 APK 安装，图标名「食光相机」。APK 不能在 macOS 或 iPhone 直接运行；在 Mac 可以用 Android Studio 的虚拟设备。需要可用的 Android System WebView，建议使用更新版本。
2. 日记里点「拍照识别食物」，也可从具体某一餐的「记录」进入。点「相机识别」或「从相册选择」。相机由系统相机 App 提供；没有相机的模拟器建议从相册选择。
3. 让一份食物清晰、居中。拍摄后照片固定在上方。扫光、检索、结果、改菜名、保存都有对应状态。识别不确定会请你选候选。部分模型类别只显示英文，需要再搜一次中文或英文食物。若没猜对，点「手动查找」；结果页点菜名可替换食物。「＋ 添加」可加入酱汁、配菜等。
4. 点击克数修改份量，热量和蛋白质、碳水、脂肪会即时更新。点「营养明细」查看供能比例和有数据支持的微量营养。**确认后才会写入日记**，点已记录的餐食可再改或删除。
5. 也可「文字记录」：如“2个鸡蛋，牛奶250ml，吐司1片”。按本地词表和规则拆分，并非连接到聊天大模型。更正示例“米饭改成糙米饭”。片、份、碗等使用模板重量；液体输入 1 ml 近似 1 g，按实际情况校正。
6. 商品支持 EAN-8、EAN-13、UPC-A、UPC-E 扫描或手动录码。新商品需先按标签填写每 100 g 营养，以后在本地可匹配。没有联网商品库。
7. 「食谱」含 8 个可加入日记的示例、偏好筛选和收藏；「趋势」展示近 7 日摄入/消耗及近 60 日有记录的体重。饮水不自动计入热量，含热量的饮料请作为食物另记。运动按用户输入的消耗记录。日记目标可在「我的」修改；默认数值是演示，不是个性化建议。
8. 「我的 → 导出本机数据」可写出包含缩略图的 JSON。当前版本不含自动导入或云同步；删数据或卸载前请保留导出文件。请保护好个人记录。

## 配置 DeepSeek

1. 默认只用本地模型。到「我的 → AI 模型与热量来源」选择模式。「DeepSeek Flash · 直接识图」调用官方 `deepseek-flash` 视觉接口，适合组合餐，最多列出 6 项。每次识别会将清除元数据、最长边 1024px 的 JPEG 发送到 DeepSeek，可能产生费用。只发送新选的这张照片，不发送日记或身体数据。
2. 「本机识图 + DeepSeek 整理菜名」仅把本机分类器前几项候选词发给 DeepSeek，仍然是单品分析。模型 ID 可按官方可用的文本模型更换，例如 `deepseek-v4-pro`。不能凭文字候选恢复没拍到的食材。
3. 选择官方 HTTPS 地址（有无 /v1 均可）。填自己的 API Key，勾选授权并保存。该操作只检查格式，不会扣费验证；首次识别才联网。不要把密钥发给别人。保存失败时可改回离线。密钥保存由 Android Keystore 提供 AES/GCM 加密，关闭联网不删除密钥，点「删除密钥并关闭联网」可清除；导出日记不包含密钥。已发出的网络请求不能撤销。
4. 热量不会照抄模型返回的数字。本地按食物名、别名、经核对的中英文映射和英文词索引搜索 USDA，没命中时，可能显示明确标注的中文常用估值或请你手工选择。点每项下方的「USDA 本地 / USDA 在线」可查食物英文描述、FDC ID、每 100g 数值和计算过程。NFS 表示未指定详细做法。估重、检索和菜名都可能不准，请核对后保存。
5. 如要联网查热量，单独勾选「允许将食物英文名发至 USDA」。照片识别后最多对前三项尝试在线搜索，其余本机查，搜索页也可点「查询 USDA 在线库」。仅发送英文短词至 api.nal.usda.gov；不附 DeepSeek 的密钥。只接受完整能量 kcal、蛋白/脂肪/碳水 g 记录；FDC 编号相符优先，网络失败或匹配不理想会提示。使用 USDA 公开演示额度，有访问频率限制，日常推荐先用内置库。
6. 扫描模式失败或网络中断时有明确提示，可以重拍、用本地候选或自行查找。页内「取消」只停止后续处理，不能追回已经送达的请求。不愿上传时，请选择本机 AI 并取消 USDA 在线检索。

官方参考：[DeepSeek 图片输入](https://api-docs.deepseek.com/guides/vision/) · [模型与费用](https://api-docs.deepseek.com/quick_start/pricing/) · [USDA API](https://fdc.nal.usda.gov/api-guide/) · [CalScan 公开截图](https://play.google.com/store/apps/details?id=com.mimipig.calorie)

## 能力边界

- 默认离线模式的模型是 **本地单图食物分类器**，不是电子秤、逐项分割或医学诊断模型。支持中心裁切和整图两路推理，按 2:1 合并，显示候选供人确认。分数是模型相对权重，不是识别正确率。非食物、拍摄过暗、多个菜品、少见地方菜都可能识别错误。
- 识别标签、食物库条目和营养数据是不同集合。模型含 2023 个非背景输出位，部分没有可读标签；不代表 2023 项都能自动计算营养。常用中文模板 162 项，基于常见配方或估值，另有 USDA 13,224 项（7,793 条 SR Legacy + 5,431 条 FNDDS）。热量 = 各项每 100 g 热量 × 确认克重 / 100 后求和。已知微量营养仅对命中的 USDA 条目（含中英文对应关系）展示，缺项不作零值处理。
- 仅声明网络权限；相机、相册使用系统界面。照片在设备缩放分析，记入的缩略图随日记保留。系统相机、相册或文件提供方可能有自己的备份策略。开启云分析才发送相应内容；饮食及照片属私人资料，决定前请阅读服务方隐私条款。本应用无云账号、原版会员/广告、Health Connect 或推送，不是原软件逐像素副本。没有专有健康评分；提供可核对的营养明细和克数修正。
- 日期取设备本地日期。记录存储在应用私有目录的单一 JSON 文件，原子写入，适合个人试用，约 5000 万字符上限。切换手机不自动同步。导出文件不加密。

## 源码与编译

`src/cc/meal/lens`：系统相机与文件入口、私有图片 URI、EXIF 处理、模型推理、商品码、导出、本地文件存储。  
`assets/index.html`、`style.css`、`review.css`、`app.js`、`review.js`：实际 APK 中的本地 WebView UI 与交互。仅用桌面浏览器打开 HTML 可以预览手动记录，不含 Android 桥接、摄像头和推理，不能替代安装 APK。  
`assets/catalog.js`：中英文别名、份量和能量/蛋白质/碳水/脂肪（每 100 g）。`assets/analysis.js`：营养明细和参考映射。`assets/usda.js` 与 `assets/survey.js`：英文食品库。  
`assets/meal.tflite`、`foodlabels.js`：已打包的本地模型和标签。编译不用重新下载模型。

### 已使用的命令行构建路径（Linux / macOS）

需 JDK 17 或 21、Python 3、bash、unzip、安装了 Android 35 平台和 Build Tools 35.0.0 的 SDK。将 ANDROID_HOME 设为你的 SDK 目录。

```sh
python3 tools/prepare.py
export BT="$ANDROID_HOME/build-tools/35.0.0"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
bash build-local.sh
# 输出：dist/Shiguang-2.0.apk
```

首次 prepare 从 Google Maven 和 Maven Central 取 4 个固定版本依赖并验证 SHA-256。build-local.sh 用 ECJ、AAPT2、D8、zipalign、apksigner 构建并验证，默认本地创建仅供测试的密钥。不要将脚本中的测试口令用于正式发行。交付包不含任何私钥。自行构建的签名与交付 APK 不同；要替换，请先导出旧数据，再卸载旧版，或自行改包名及 Provider authority。

也提供 Gradle 工程配置（AGP 8.7.3 / Gradle 8.9、JDK 17；参考 [Android 开发者兼容表](https://developer.android.com/build/releases/past-releases/agp-8-7-0-release-notes)）。可在 Android Studio 打开根目录，配置 SDK，用本地 Gradle 运行 `gradle assembleDebug`。此路径与命令行构建分开，未实测 Android Studio 导入。该路径使用 AndroidManifestGradle.xml 以避免与 AGP 的包名及版本字段冲突；修改权限或入口时保持两份清单一致。

### 可选的模型 / 数据复现

日常使用和编译无需 Python 推理依赖。CPU 检查脚本可在兼容的 Python 虚拟环境安装 `ai-edge-litert numpy Pillow flatbuffers` 后执行：

```sh
python3 tools/classify.py /path/to/photo.jpg
```

输出按模型排序的候选（编号、权重、英文名称）。Pillow 与 Android 的缩放算法略有不同。转换脚本 `tools/convert.py` 的输入是 `models/1.tflite`，仅适用于下方指定模型；重新转换后若文件大小变化，请同步修改 MainActivity.java 的 ByteBuffer 分配。数据抽取脚本 `tools/dataset.py` 读取 `tools/sr.zip`。仅在有意更新时运行，它们会覆盖生成文件。

## 第三方来源及变更声明

- [Google AIY · Vision Classifier Food v1 / TFLite 1](https://www.kaggle.com/models/google/aiy/tfLite/vision-classifier-food-v1/1)，Google，Apache 2.0。原模型 SHA-256：`03dd6d9129501f97be00775d9e17b5d9ad13be730149352adb8f4ca953b7a650`。仅卷积与深度卷积权重改存 FP16，前置反量化节点，标签提至 JS，移除原标签元数据；输入输出保持 UINT8。修改后模型 SHA-256：`4e5a79e73582e7ce1809743d4f1c7eb3a120931d73225c1b5cadebdbb902476a`。
- [Google LiteRT](https://github.com/google-ai-edge/LiteRT)，1.4.0，Google / TensorFlow Authors；[ZXing](https://github.com/zxing/zxing)，core 3.5.3，ZXing Authors。Apache 2.0。见 assets/Apache2.txt、assets/LiteRT.txt 和应用内「使用说明与隐私 → 开源许可与数据来源」。
- U.S. Department of Agriculture, Agricultural Research Service. [FoodData Central · SR Legacy](https://fdc.nal.usda.gov/download-datasets/)，2018，公共领域 / CC0。[所用原始 CSV 压缩包](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip)。保留能量与宏量营养完整的条目及 FDC 编号；抽取膳食纤维、钠、钙、铁、钾和维生素 C。中文常用模板单独维护，不等同 USDA 原始记录。
- 构建期 Eclipse ECJ 3.37.0 仅用于编译，不打包进应用或源码压缩包。


- [USDA FoodData Central · FNDDS 压缩包](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_csv_2024-10-31.zip)。下载文件 SHA-256：5ccc25ec2777a8982fbb61378a42f415316173eb11e48c9a8ba4cb19f5a4f29c。压缩包条目标注 2022-10-28，使用 `tools/survey.py` 从 `tools/survey.zip` 提取有完整宏量营养数据的 5,431 项。这份表使用 nutrient_nbr 编号，与 SR Legacy 不同。

## 回归测试

- 在项目根目录执行 `CHROMIUM=/path/to/chrome python3 tools/test_flow.py /path/to/food.jpg`，需 Python Playwright 和 Chromium。该脚本默认使用寿司模型分数夹具；可把 `[[类别编号,权重],...]` 分数 JSON 文件作为第二个参数，传入自己运行 `tools/classify.py` 得到的寿司分数。网页不读取设备真实摄像头，所有云端响应均为模拟，样图不出设备。测试项包括识别结果、编辑、日记重载、条码、自建、低置信度、网络失败、UI 宽度和来源追溯。
- Java 协议代码测试：先执行 `python3 tools/prepare.py`，另取 [org.json 20240303](https://repo.maven.apache.org/maven2/org/json/json/20240303/json-20240303.jar) 存为 tools/json.jar，SHA-256 为 3cf6cd6892e32e2b4c1c39e0f52f5248a2f5b37646fdfbb79a66b46b618414ed。此测试依赖不打包进 APK。执行：

```sh
mkdir -p test/j
java -jar tools/ecj.jar -1.8 -proc:none -encoding UTF-8 -classpath tools/json.jar -d test/j src/cc/meal/lens/Provider.java tools/ProviderTest.java
java -ea -cp test/j:tools/json.jar cc.meal.lens.ProviderTest
```

- `bash tools/test-android.sh /path/to/Shiguang-2.0.apk` 可在已经授权的 Android 测试设备上安装。正式使用前建议先导出上一版食光测试数据。本包与先前交付的食光 1.0 使用相同测试签名；如提示签名冲突不要直接卸载，避免丢失日记。
