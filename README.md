<div align="center">

# 食光相机 · Shiguang Camera

**拍一张，记下这一餐。**  
一款 Android 饮食日记：保留原照、识别菜名、查询热量，再由你确认份量。

[下载或合并 APK](downloads/README.md) · [查看构建说明](docs/BUILD.md) · [校验 SHA-256](downloads/SHA256SUMS.txt)

Android 8.0+ · 本机识别无需 API Key · 可选 DeepSeek

</div>

## 界面预览

![食光相机：绿色扫描、保留照片的营养结果页、DeepSeek 模型设置](docs/screenshots/overview.jpg)

*来自 Android 版内置界面的浏览器测试，不是手机真机截图。*

## 从照片到记录

1. **拍照或选图**：照片留在页面上方，下方显示扫描和查询进度。
2. **识别，再查营养**：先得到候选菜名，再从 USDA 食物库匹配热量、蛋白质、碳水和脂肪。
3. **确认份量**：点菜名纠错、修改克数，热量随之重算。保存后可以从日记回看原照片。

首页也能管理四餐、饮水、运动、体重和每日目标。

## 模型与隐私

在 **我的 → AI 模型与热量来源** 中选择识别方式：

| 模式 | 发送什么 |
| --- | --- |
| 本机识别 | 不发送照片，不需要密钥 |
| DeepSeek 文字复核 | 经授权发送候选菜名，不发送照片 |
| DeepSeek Flash 直接识图 | 启用并授权后发送压缩照片，需要自己的 API Key，可能产生费用 |

热量来自营养数据库，不是让语言模型生成一个数。匹配结果和份量都需要确认，仅供日常记录参考。

## 安装与构建

下载 [签名 APK](downloads/Shiguang-2.0-DeepSeek.apk) 安装测试；从源码构建看 [构建指南](docs/BUILD.md)。仓库不包含 API Key 或 APK 签名私钥。

已核验 APK 签名、本机识别样图、USDA 实际查询、界面流程和模拟 DeepSeek 响应。这个版本的真机安装、实拍和真实 DeepSeek 账号调用尚未验证。

营养数据：[USDA FoodData Central](https://fdc.nal.usda.gov/)；第三方模型与运行时声明见 [assets/](assets/)。
