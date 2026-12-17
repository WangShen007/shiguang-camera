# 食光相机 2.1｜从识别到记录，再到下次升级

## 手动装这一次即可

此前发给你的 **食光相机 2.0** 没有在线更新入口。用同一台安卓手机打开 **Shiguang-2.1-DeepSeek.apk**，点系统的「更新」；不要先卸载。旧日记和模型设置随原应用保留。建议先在「我的 → 导出本机数据」留一份备份；这个 JSON 不是一键恢复包。

本次 APK：Android 8.0+，包名 `cc.meal.lens`，版本名 `2.1`，版本码 `3`。与已交付的食光相机 2.0 使用同一测试签名，不能覆盖另一个应用《食刻 · Bite》或原版 CalScan。若手机提示签名冲突，先保留旧版并核对来源，不要直接卸载。

## 拍到雪碧，食物库没找到怎么办？

1. **我的 → AI 模型与热量来源**。想拍摄识别，选「DeepSeek Flash · 直接识图」，勾选联网查营养、照片授权，填自己的 DeepSeek API Key 后保存。也可以只开启联网查营养，照片仍走本机离线识别。USDA 联网不是前置条件。
2. **日记 → 拍照识别食物**。结果找不到时，在「待补充 · 雪碧」下点「DeepSeek 联网查营养」。即便有匹配，每项下方也能点「联网查营养」重新查。纯文字入口：＋ → 搜索或自建食物 → 输入名称 → DeepSeek 联网查营养。
3. 确认品名、口味和销售地区，例如「雪碧 原味 中国大陆」。点「开始联网查询」。只提交查询词，不再发送原图、食品日记或身体数据。会调用 DeepSeek 的网页搜索和 Flash 摘录，两者都可能计费。
4. 先看每 100 毫升或每 100 克的热量、蛋白质、碳水和脂肪，点「查看证据」核对引用和原网页，分清原味或无糖、不同地区的配方。选中产品后输入实际用量，比如喝了 330 ml。应用按同一单位换算，混合餐分开显示克数和毫升。
5. 点「加入这餐，继续核对」，要留作下次可勾「同时保存到我的食物」；最后确认才记入日记。后续可回看来源、修改份量等。只想保存在本机下次使用，用「我的 → 我的食物」查找。自建条目保存与日记确认是两个操作。

这是网页摘录，不是实测。搜索仅在主动点选时进行；不保证每种食物都搜得到。只接受带有匹配来源、明确计量基准及四项数值的候选；能量若为千焦会按 4.184 kJ/kcal 换算。不完整结果不默认补成 0。严格的摘录检查也可能漏掉图片表格、零散文字、特殊计量单位或仅标注「小于某值」的商品。网页信息可能过时或匹配错产品，**包装营养表优先**，必要时用「手动查找 → 自建食物」。点击资料来源时由外部浏览器打开。

## 手机如何自动检查 GitHub？

更新源固定为 [WangShen007/shiguang-camera](https://github.com/WangShen007/shiguang-camera)。仓库目前公开，直接点「保存并检查更新」即可，不需要 GitHub 令牌。以下第 1–3 步只适用于以后把仓库设成私有的情况。

1. 用自己的 GitHub 账号打开 [创建细粒度只读令牌](https://github.com/settings/personal-access-tokens/new)，或者 Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token。
2. 设置名称和到期日，Resource owner 选 **WangShen007**，Repository access 选 **Only select repositories**，仅勾 **shiguang-camera**。Repository permissions → **Contents: Read-only**；自动附带的 Metadata 只读保持即可，不授予写入或其他仓库权限。
3. 复制生成的 `github_pat_…` 凭据，**只填在手机「我的 → 检查更新」中**；这不是 DeepSeek 密钥。请勿放进聊天、README、源代码或截图，勿与其他人共享。若以后仓库公开，可不填。
4. 勾「启动时自动检查更新」并点「保存并检查更新」。自动检查在冷启动时进行，每天至多一次；手动点击随时检查。新版本出现后，进入该页点「下载更新」，等校验完成后点「继续安装」。首次可能需允许食光相机安装更新，确认系统弹窗。完成后可回系统关闭这项权限。
5. 自动检查不代表自动下载，也不是静默安装。手机仍要下载完整的新安装包，但无需自己去网页找 APK，也不用卸载。下载完成且已校验的包可复用。若令牌到期，在同一界面重新设置；无需更新时可以「清除令牌并关闭自动检查」。

令牌仅发给 GitHub 官方 API，不转发到下载跳转地址，不发给 DeepSeek。令牌与 DeepSeek 密钥分别经 Android Keystore 加密，均不写入导出文件。清空饮食记录不会替你清除令牌，需分别在相应设置中删除。

## 我在 GitHub 上怎么发下一版？

**只改代码、提交文件，或者把 APK 放进普通文件夹，不会触发手机提示。** 要在「Releases」发布带完整 APK 的正式版。

1. 准备新的同包名、同签名通用 APK。示例：下一版 `versionName=2.2`，`versionCode=4`，必须都大于手机现有版本。使用新生成的签名不能升级现有应用。源码包不包含本次签名私钥；已经签好的 APK 可直接上传。自行编译前必须有同一签名，不能用任意 debug 包替换。当前测试包供个人使用，正式发行要另做签名管理。
2. 打开 [新建 Release](https://github.com/WangShen007/shiguang-camera/releases/new) → Choose a tag → `v2.2`，名字与 APK 版本一致。选择正确的版本提交，填写更新说明，附上**一个**完整通用 APK（限 128 MiB）。不要分卷，Source code ZIP 不能替代 APK。不要上传密钥。
3. 不勾 Pre-release；标为最新正式版后发布。回手机点「保存并检查更新」。GitHub 上没有正式版时，会提示「已连通仓库，尚未发布正式版 Release」。如果发布的是本次 `v2.1`，已装 2.1 的手机不会反复提示更新。
4. 下载使用 GitHub Release 的资源地址；拒绝非预期跳转、缺失 GitHub SHA-256、下载大小/哈希不符、不同包名/签名、标签不符或版本码没有增加的安装包。

可选开发者预检：在有 Android SDK 的电脑，设置 `BT` 为 build-tools 路径，运行 `python3 tools/verify_release.py /path/to/new.apk`。这是本地检查，不会上传；输出后仍需比较最新版本号。开发者代码中签名指纹为公开证书的哈希，不是私钥。

官方资料：[DeepSeek 网页搜索](https://api-docs.deepseek.com/zh-cn/guides/search/) · [GitHub 最新正式版](https://docs.github.com/en/rest/releases/releases#get-the-latest-release) · [GitHub 发布附件](https://docs.github.com/en/rest/releases/assets#get-a-release-asset) · [GitHub 细粒度令牌](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
