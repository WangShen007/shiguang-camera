# 获取签名 APK

当前仓库以两个文件完整保存已交付的 APK，重组后仍保留原签名。下载本仓库的 ZIP 后，在根目录运行：

```bash
python3 downloads/join_apk.py
```

脚本会校验 SHA-256 后生成 `downloads/Shiguang-2.0-DeepSeek.apk`。校验值见 [SHA256SUMS.txt](SHA256SUMS.txt)。
