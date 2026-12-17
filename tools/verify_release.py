#!/usr/bin/env python3
"""Local release preflight only: no key or API access, no publication."""
import sys, subprocess, os, re, hashlib, pathlib
a=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'dist/Shiguang-2.1.apk')
tools=pathlib.Path(os.environ.get('BT','tools/sdk/android-15'))
signer='7eebdf180355014d3dcccde616af4185b44354907746b957f0d0d43a3126110f'
def check(ok,msg):
 if not ok: raise SystemExit('检查失败：'+msg)
check(a.name.lower().endswith('.apk') and a.is_file(),'请提供一个签名 APK 文件')
check(a.stat().st_size<=128*1024*1024,'文件大于 128 MiB')
sig=subprocess.check_output([str(tools/'apksigner'),'verify','--print-certs',str(a)],text=True)
check(re.findall(r'Signer #\d+ certificate SHA-256 digest: ([a-f0-9]+)',sig)==[signer],'不是已交付的食光相机 2.0 所用的签名，不能覆盖安装')
meta=subprocess.check_output([str(tools/'aapt'),'dump','badging',str(a)],text=True).splitlines()[0]
d=dict(re.findall(r"(\w+)='([^']+)'",meta))
check(d['name']=='cc.meal.lens','包名错误')
v=d['versionName'];n=int(d['versionCode'])
check(re.fullmatch(r'[0-9]{1,6}(\.[0-9]{1,6}){1,3}',v),'版本号格式错误')
check(n>2 and tuple((list(map(int,v.split(".")))+[0]*4)[:4])>(2,0,0,0),'不是 2.0 的后续版本')
print('签名、包名及版本格式通过。版本',v,'versionCode',n,'。请再与已发布的最新正式版比较，两个版本号都必须递增。')
print('SHA-256:',hashlib.sha256(a.read_bytes()).hexdigest())
print('本脚本没有联系 GitHub 或上传文件。可在 GitHub 的 Releases 页面手动新建正式版，标签 v'+v+'，只上传这一个 APK。')
