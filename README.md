<div align="center">

# 食光相机 · Shiguang Camera

**拍一张，记下这一餐。**

Android 饮食日记。保留原照，识别菜名，查营养，再由你确认份量。

[下载 2.1 APK](https://github.com/WangShen007/shiguang-camera/releases/tag/v2.1) · [联网查询与更新指南](docs/UPDATES.md) · [构建说明](docs/BUILD.md)

Android 8.0+ · 本机识别无需 API Key · 可选 DeepSeek

</div>

## 界面预览

![绿色扫光、保留原照的营养结果页和 DeepSeek 模型设置](docs/screenshots/overview.jpg)

*来自应用内置界面的浏览器测试，非真机截图。*

## 2.1 新增

- **拍到雪碧却查不到？** 在识别结果点「DeepSeek 联网查营养」，确认地区、口味和来源后，再按实际克数或毫升添加。可把常用条目收藏到「我的食物」。
- **以后的更新不用去网页找。** 装好 2.1 后，在「我的 → 检查更新」启用自动检查。公开仓库无需令牌。下载并通过哈希、包名、签名与版本校验后，由 Android 提示你确认安装。

## 安装

从 [Releases](https://github.com/WangShen007/shiguang-camera/releases) 下载完整 APK。已装 2.0 的用户直接覆盖，不要先卸载。构建源码请看 [构建说明](docs/BUILD.md)。仓库不包含签名私钥或 API Key。

## 识图与隐私

| 模式 | 发送什么 |
| --- | --- |
| 本机识别 | 不发送照片，不需要密钥 |
| DeepSeek 文字复核 | 经授权发送候选菜名 |
| DeepSeek Flash 直接识图 | 经授权发送压缩照片 |
| DeepSeek 联网查营养 | 只发送查询词，不再传照片 |

营养数值来自数据库或带引用的网页；不同地区和口味的配方可能不同，以产品包装营养表为准。DeepSeek 需要你自己的 API Key，可能产生费用。

已在 Android 11 模拟器实测 2.0 覆盖到 2.1；联网营养与更新流程通过模拟测试，真实 DeepSeek 付费账号未做端到端验证。

营养数据：[USDA FoodData Central](https://fdc.nal.usda.gov/)；依赖声明见 [assets/](assets/)。
