package cc.meal.lens;

import java.io.*;
import java.net.*;
import java.util.*;
import java.util.function.*;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

/** GitHub's latest stable release, one universal APK. No URL from the release body is executed. */
final class UpdateChannel {
 static final String REPO="WangShen007/shiguang-camera";
 static final String API="https://api.github.com/repos/"+REPO+"/releases";
 static final long LIMIT=128L*1024*1024;
 static final class Failure extends IOException{
  private static final long serialVersionUID=1L;
  Failure(String reason){super(reason);}
 }
 static final class Asset{
  final String version,digest; final long id,size;
  Asset(String v,long i,long s,String d){version=v;id=i;size=s;digest=d;}
 }
 static String version(String tag)throws Failure{
  String v=tag.replaceFirst("^[vV]","");
  if(!v.matches("[0-9]{1,6}(\\.[0-9]{1,6}){1,3}"))throw new Failure("版本标签应为 v2.2 或 v2.2.0 这样的正式版本。");
  return v;
 }
 static int compare(String v,String installed)throws Failure{
  String[] a=version(v).split("\\."),b=version(installed).split("\\.");
  for(int i=0;i<4;i++){
   int x=i<a.length?Integer.parseInt(a[i]):0,y=i<b.length?Integer.parseInt(b[i]):0;
   if(x!=y)return Integer.compare(x,y);
  }
  return 0;
 }
 static Asset parse(JSONObject r,String installed)throws Exception{
  if(r.optBoolean("prerelease")||r.optBoolean("draft"))throw new Failure("请发布正式版，暂不支持预发布。");
  String v=version(r.getString("tag_name"));
  if(compare(v,installed)<=0)return null;
  JSONArray files=r.getJSONArray("assets");Asset apk=null;
  for(int i=0;i<files.length();i++){
   JSONObject f=files.getJSONObject(i);
   if(!"uploaded".equals(f.optString("state"))||!f.optString("name").toLowerCase(Locale.ROOT).endsWith(".apk"))continue;
   if(apk!=null)throw new Failure("此版本有多个 APK，请只发布一个通用 APK。");
   long id=f.optLong("id"),size=f.optLong("size");
   String sha=f.optString("digest").toLowerCase(Locale.ROOT);
   if(id<=0||size<1||size>LIMIT||!sha.matches("sha256:[0-9a-f]{64}"))throw new Failure("安装包大小异常或缺少 GitHub SHA-256，已停止。");
   apk=new Asset(v,id,size,sha.substring(7));
  }
  if(apk==null)throw new Failure("新版本还未附上通用 APK。");
  return apk;
 }
 static boolean trusted(String location){
  try{
   URI u=new URI(location);String h=u.getHost();
   return "https".equals(u.getScheme())&&u.getUserInfo()==null&&(u.getPort()==-1||u.getPort()==443)
    &&("release-assets.githubusercontent.com".equals(h)||"objects.githubusercontent.com".equals(h)
    ||"github-releases.githubusercontent.com".equals(h)||"github-production-release-asset-2e65be.s3.amazonaws.com".equals(h));
  }catch(Exception e){return false;}
 }
 static HttpsURLConnection open(String endpoint,String token,boolean binary)throws Exception{
  boolean api=endpoint.startsWith(API+"/")||endpoint.equals(API+"?per_page=1");
  if(!api&&(!token.isEmpty()||!trusted(endpoint)))throw new Failure("下载地址不受信任。");
  HttpsURLConnection c=(HttpsURLConnection)URI.create(endpoint).toURL().openConnection();
  c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(25000);c.setUseCaches(false);
  c.setRequestProperty("Accept-Encoding","identity");c.setRequestProperty("User-Agent","Shiguang-Camera-Android");
  if(api){
   c.setRequestProperty("Accept",binary?"application/octet-stream":"application/vnd.github+json");
   c.setRequestProperty("X-GitHub-Api-Version","2026-03-10");
   if(!token.isEmpty())c.setRequestProperty("Authorization","Bearer "+token);
  }
  return c;
 }
 static void error(int code)throws Failure{
  if(code==401||code==404)throw new Failure("无法访问私有仓库。请检查只读令牌、仓库选择和有效期。");
  if(code==403||code==429)throw new Failure("GitHub 权限不足或请求过多。请检查 Contents 读取权限或稍后重试。");
  throw new Failure("GitHub 服务暂时不可用（"+code+"）。");
 }
 static Asset latest(String token,String current)throws Exception{
  HttpsURLConnection c=open(API+"/latest",token,false);
  try{
   int status=c.getResponseCode();
   if(status==404){
    HttpsURLConnection probe=open(API+"?per_page=1",token,false);
    try{int code=probe.getResponseCode();if(code==200)throw new Failure("已连通仓库，尚未发布正式版 Release。");error(code);}
    finally{probe.disconnect();}
   }
   if(status!=200)error(status);
   try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
    byte[] b=new byte[4096];int n;while((n=in.read(b))!=-1){out.write(b,0,n);if(out.size()>1048576)throw new Failure("发布信息过大。");}
    return parse(new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8)),current);
   }
  }finally{c.disconnect();}
 }
 static String hex(byte[] bytes){
  StringBuilder s=new StringBuilder();for(byte b:bytes)s.append(String.format(Locale.ROOT,"%02x",b&255));return s.toString();
 }
 static void copy(Asset asset,InputStream input,File target,IntConsumer progress)throws Exception{
  MessageDigest sha=MessageDigest.getInstance("SHA-256");
  try(FileOutputStream os=new FileOutputStream(target)){
   byte[] buf=new byte[65536];long total=0;int n,last=-1;
   while((n=input.read(buf))!=-1){
    if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
    total+=n;if(total>asset.size)throw new Failure("安装包大小不符，已停止。");
    sha.update(buf,0,n);os.write(buf,0,n);int percent=(int)(total*100/asset.size);
    if(percent!=last){progress.accept(percent);last=percent;}
   }
   os.getFD().sync();
   if(total!=asset.size||!asset.digest.equals(hex(sha.digest())))throw new Failure("文件不完整或 SHA-256 不匹配，已停止。");
  }
 }
 static void fetch(Asset asset,String token,File temp,IntConsumer progress)throws Exception{
  String address=API+"/assets/"+asset.id;
  for(int hop=0;hop<4;hop++){
   HttpsURLConnection c=open(address,hop==0?token:"",true);
   try{
    int code=c.getResponseCode();
    if(code==301||code==302||code==303||code==307||code==308){
     address=c.getHeaderField("Location");if(!trusted(address))throw new Failure("GitHub 跳转地址不受信任。");
     continue;
    }
    if(code!=200)error(code);
    try(InputStream in=c.getInputStream()){copy(asset,in,temp,progress);}return;
   }finally{c.disconnect();}
  }
  throw new Failure("GitHub 跳转次数过多，请稍后重试。");
 }
 static boolean matches(String expectedPkg,String pkg,long installed,long code,String expected,String name,byte[] oldSign,byte[] newSign)throws Failure{
  return expectedPkg.equals(pkg)&&code>installed&&name!=null&&compare(expected,name)==0
   &&oldSign!=null&&newSign!=null&&oldSign.length>0&&MessageDigest.isEqual(oldSign,newSign);
 }
}
