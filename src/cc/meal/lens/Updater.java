package cc.meal.lens;
import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import android.security.keystore.*;
import android.util.Base64;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import java.io.*;
import java.security.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;
import java.util.function.Consumer;
import org.json.*;

/** Credentials remain on the phone, completely separate from meal data and provider credentials. */
final class Updater {
 static final int SETTINGS_REQUEST=417;
 private static final String KEY="meal-lens-updates-v1";
 private final Activity activity;
 private final SharedPreferences cfg;
 private final Consumer<String> post;
 private final ExecutorService jobs=Executors.newSingleThreadExecutor();
 private final String version;
 private volatile boolean closed,busy;
 private volatile UpdateChannel.Asset release;
 private volatile String status="idle",message="";
 private volatile int percent;
 Updater(Activity a,Consumer<String> cb){
  activity=a;cfg=a.getSharedPreferences("updates",Context.MODE_PRIVATE);post=cb;
  String v="";
  try{v=a.getPackageManager().getPackageInfo(a.getPackageName(),0).versionName;}catch(Exception e){}
  version=v;
 }
 private SecretKey secret()throws Exception{
  KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);
  if(k.containsAlias(KEY))return (SecretKey)k.getKey(KEY,null);
  KeyGenerator g=KeyGenerator.getInstance("AES","AndroidKeyStore");
  g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
  return g.generateKey();
 }
 private String token()throws Exception{
  if(!cfg.contains("access"))return "";
  String[] parts=cfg.getString("access","").split(":");
  Cipher c=Cipher.getInstance("AES/GCM/NoPadding");
  c.init(Cipher.DECRYPT_MODE,secret(),new GCMParameterSpec(128,Base64.decode(parts[0],Base64.NO_WRAP)));
  return new String(c.doFinal(Base64.decode(parts[1],Base64.NO_WRAP)),StandardCharsets.UTF_8);
 }
 @JavascriptInterface public synchronized String preferences(String value,boolean auto,boolean clear){
  if(busy)return "请稍候，检查或下载尚未结束。";
  try{
   SharedPreferences.Editor editor=cfg.edit();
   String t=value==null?"":value.trim();
   if(clear)editor.clear();
   else if(!t.isEmpty()){
    if(!t.matches("github_pat_[a-zA-Z0-9_]{16,240}"))return "请使用仅授权本仓库、Contents 只读的细粒度令牌。";
    Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,secret());
    String enc=Base64.encodeToString(c.doFinal(t.getBytes(StandardCharsets.UTF_8)),Base64.NO_WRAP);
    editor.putString("access",Base64.encodeToString(c.getIV(),Base64.NO_WRAP)+":"+enc).remove("last");
   }
   if(!editor.putBoolean("auto",!clear&&auto).commit())return "保存失败，请重试。";
   if(clear){
    KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);k.deleteEntry(KEY);
    release=null;status="idle";message="";UpdateProvider.file(activity).delete();
   }
   return "";
  }catch(Exception e){return "无法安全保存，请检查系统密钥库。";}
 }
 @JavascriptInterface public String info(){
  try{
   UpdateChannel.Asset r=release;
   return new JSONObject().put("version",version).put("saved",cfg.contains("access")).put("auto",cfg.getBoolean("auto",false))
    .put("state",status).put("message",message).put("progress",percent).put("next",r==null?"":r.version)
    .put("bytes",r==null?0:r.size).put("last",cfg.getLong("last",0)).toString();
  }catch(Exception e){return "{}";}
 }
 private void notifyUI(){if(!closed)post.accept("window.onUpdateState && onUpdateState()");}
 private synchronized void done(String state,String msg){status=state;message=msg;busy=false;notifyUI();}
 @JavascriptInterface public synchronized void check(boolean auto){
  if(closed||busy||version.isEmpty())return;
  long now=System.currentTimeMillis();
  if(auto&&(!cfg.getBoolean("auto",false)||now-cfg.getLong("last",0)<86400000))return;
  cfg.edit().putLong("last",now).apply();
  release=null;percent=0;busy=true;status="checking";message="正在检查 GitHub Releases…";notifyUI();
  jobs.submit(()->{
   try{
    release=UpdateChannel.latest(token(),version);
    if(release==null){done("current","当前已是最新正式版。");return;}
    if(verified(release))done("ready","更新包已校验，可以安装。");
    else done("available","发现新版本，下载后需你确认安装。");
   }catch(UpdateChannel.Failure e){done("error",e.getMessage());}
   catch(GeneralSecurityException e){done("error","私有仓库令牌不可用，请重新保存。");}
   catch(Exception e){done("error","无法读取 GitHub 版本信息，请检查网络和令牌后重试。");}
  });
 }
 private static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
 private static byte[] sig(PackageInfo p){
  android.content.pm.Signature[] arr=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
  return arr!=null&&arr.length==1?arr[0].toByteArray():null;
 }
 private void checkPackage(File file,UpdateChannel.Asset r)throws Exception{
  PackageManager pm=activity.getPackageManager();
  int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
  PackageInfo orig=pm.getPackageInfo(activity.getPackageName(),flags),fresh=pm.getPackageArchiveInfo(file.getAbsolutePath(),flags);
  if(fresh==null||!UpdateChannel.matches(orig.packageName,fresh.packageName,code(orig),code(fresh),r.version,fresh.versionName,sig(orig),sig(fresh)))
   throw new UpdateChannel.Failure("包名、签名或版本不符合升级要求，已拒绝安装。");
 }
 private boolean verified(UpdateChannel.Asset r){
  try{
   File file=UpdateProvider.file(activity);if(!file.isFile()||file.length()!=r.size)return false;
   MessageDigest digest=MessageDigest.getInstance("SHA-256");byte[] b=new byte[65536];int n;
   try(InputStream in=new FileInputStream(file)){while((n=in.read(b))!=-1)digest.update(b,0,n);}
   if(!r.digest.equals(UpdateChannel.hex(digest.digest())))return false;
   checkPackage(file,r);return true;
  }catch(Exception e){return false;}
 }
 @JavascriptInterface public synchronized void download(){
  if(closed||busy||release==null||!"available".equals(status))return;
  final UpdateChannel.Asset r=release;
  busy=true;status="downloading";message="正在从 GitHub 下载…";percent=0;notifyUI();
  jobs.submit(()->{
   File temp=null;
   try{
    temp=File.createTempFile("release-", ".apk",activity.getCacheDir());
    UpdateChannel.fetch(r,token(),temp,p->{percent=p;notifyUI();});
    if(closed)return;
    checkPackage(temp,r);
    if(!temp.renameTo(UpdateProvider.file(activity)))throw new IOException();
    done("ready","包名、版本、签名和 SHA-256 一致。");
   }catch(UpdateChannel.Failure e){done("error",e.getMessage());}
   catch(Exception e){done("error","下载未完成，请检查网络和剩余空间后重试。");}
   finally{if(temp!=null)temp.delete();}
  });
 }
 @JavascriptInterface public synchronized void install(){
  if(closed||busy||release==null||!"ready".equals(status))return;
  busy=true;status="verifying";message="安装前正在重新校验…";notifyUI();
  jobs.submit(()->{
   if(!verified(release)){done("error","更新包已失效，请重新检查。");return;}
   activity.runOnUiThread(()->{
    if(closed)return;
    try{
     if(!activity.getPackageManager().canRequestPackageInstalls()){
      activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())),SETTINGS_REQUEST);
      done("ready","请允许食光相机安装更新，返回时会重新校验。");return;
     }
     Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateProvider.URI,UpdateProvider.MIME);
     intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
     intent.setClipData(ClipData.newRawUri("Shiguang",UpdateProvider.URI));
     activity.startActivity(intent);
     done("ready","请在安卓系统窗口中确认更新；取消后可再次安装。");
    }catch(Exception e){done("ready","未能打开系统安装器，请检查手机的安装权限。");}
   });
  });
 }
 void fromSettings(){
  if(activity.getPackageManager().canRequestPackageInstalls())install();
  else done("ready","未授权安装。可在下次安装时按系统提示开启。");
 }
 void close(){closed=true;jobs.shutdownNow();}
}
