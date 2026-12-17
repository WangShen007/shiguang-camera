package cc.meal.lens;

import android.content.*;
import android.webkit.JavascriptInterface;
import android.security.keystore.*;
import android.util.Base64;
import org.json.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import java.util.concurrent.*;
import java.util.function.Consumer;
import java.io.*;
import java.security.*;
import java.nio.charset.StandardCharsets;

/** App-private opt-in settings. JS receives no saved key, model free text or network error body. */
final class Cloud {
 private static final String SECRET="meal-lens-key-v2";
 private final ExecutorService jobs=Executors.newFixedThreadPool(2);
 private final SharedPreferences cfg; private final Consumer<String> callback;
 private volatile boolean closed;
 private volatile long generation;
 Cloud(Context c,Consumer<String> cb){cfg=c.getSharedPreferences("cloud",Context.MODE_PRIVATE);callback=cb;}
 private SecretKey key()throws Exception{
  KeyStore trust=KeyStore.getInstance("AndroidKeyStore");trust.load(null);
  if(trust.containsAlias(SECRET))return (SecretKey)trust.getKey(SECRET,null);
  KeyGenerator gen=KeyGenerator.getInstance("AES","AndroidKeyStore");
  gen.init(new KeyGenParameterSpec.Builder(SECRET,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
   .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
  return gen.generateKey();
 }
 private String protect(String value)throws Exception{
  Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,key());
  byte[] c=cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
  return Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP)+":"+Base64.encodeToString(c,Base64.NO_WRAP);
 }
 private String recover()throws Exception{
  String[] parts=cfg.getString("token","").split(":");if(parts.length!=2)throw new SecurityException();
  Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
  cipher.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,Base64.decode(parts[0],Base64.NO_WRAP)));
  return new String(cipher.doFinal(Base64.decode(parts[1],Base64.NO_WRAP)),StandardCharsets.UTF_8);
 }
 private String get(String k,String d){return cfg.getString(k,d);}
 @JavascriptInterface public synchronized String status(){
  try{return new JSONObject().put("mode",get("mode","offline")).put("model",get("model",Provider.VISION))
   .put("url",get("url",Provider.BASE)).put("key",cfg.contains("token")).put("research",cfg.getBoolean("research",false)).put("online",cfg.getBoolean("online",false)).toString();}
  catch(Exception e){return "{}";}
 }
 @JavascriptInterface public synchronized String save(String json){
  try{
   JSONObject input=new JSONObject(json);
   String mode=input.getString("mode"),model=input.getString("model"),url=input.getString("url"),pass=input.optString("key","").trim();
   boolean online=input.optBoolean("online"), research=input.optBoolean("research");
   if(!Provider.allowed(mode,model,url))return "请使用官方地址；识图模式仅支持 deepseek-flash。";
   if(!"offline".equals(mode)&&!input.optBoolean("agree"))return "请阅读并同意提供给 DeepSeek 的内容。";
   if((research||!"offline".equals(mode))&&pass.isEmpty()&&!cfg.contains("token"))return "请填写自己的 DeepSeek API Key。";
   SharedPreferences.Editor ed=cfg.edit();
   if((research||!"offline".equals(mode))&&!pass.isEmpty()){
    if(!pass.matches("[a-zA-Z0-9_\\-.]{8,260}"))return "密钥格式不正确，请重新输入。";
    ed.putString("token",protect(pass));
   }
   generation++;return ed.putString("url",url).putString("model",model).putString("mode",mode).putBoolean("online",online).putBoolean("research",research).commit()?"":"保存失败";
  }catch(Exception ex){return "无法加密保存。请检查系统密钥库，或先用离线模式。";}
 }
 @JavascriptInterface public synchronized boolean clear(){
  generation++;boolean done=cfg.edit().clear().commit();
  try{KeyStore k=KeyStore.getInstance("AndroidKeyStore");k.load(null);k.deleteEntry(SECRET);}catch(Exception ignored){}
  return done;
 }
 @JavascriptInterface public void send(final int requestId,final String kind,final String json){
  if(closed||requestId<0||requestId>9999999)return;
  final String atRequest=status();final long stamp=generation;
  jobs.submit(()->{
   JSONObject res=null;String error=null;
   try{
    JSONObject opts=new JSONObject(atRequest),input=new JSONObject(json);
    String mode=opts.getString("mode"),model=opts.getString("model"),url=opts.getString("url");
    if(!Provider.allowed(mode,model,url)||stamp!=generation||!status().equals(atRequest))throw new SecurityException();
    if(kind.equals("fdc")&&opts.getBoolean("online"))res=Provider.search(input.getString("query"));
    else if(kind.equals("research")&&opts.optBoolean("research")){
     String q=Research.clean(input.getString("query"),80),auth=recover();
     JSONArray pages=Research.sources(Provider.call(Provider.BASE+"/v1/tools/search",auth,Research.searchBody(q)));
     if(pages.length()==0)res=new JSONObject().put("rows",new JSONArray());
     else if(!closed&&stamp==generation&&status().equals(atRequest)){
      res=Research.parse(Provider.call(Provider.BASE+"/v1/chat/completions",auth,Research.extraction(q,pages)),pages);
     }
    }else if(kind.equals("scan")&&!mode.equals("offline")){
     JSONObject body=Provider.request(mode,model,input);
     String auth=recover();
     if(!closed&&stamp==generation&&status().equals(atRequest))res=Provider.parseModel(Provider.call(url+"/chat/completions",auth,body),mode.equals("vision"));
    }else throw new SecurityException();
   }catch(Provider.Status h){error=h.code==401?"密钥无效或已过期":h.code==402?"账户余额不足":h.code==429?"请求过多，请稍后再试":h.code==400?"请检查模型名称或格式":"服务返回 "+h.code;}
   catch(java.net.SocketTimeoutException timeout){error="连接超时，请稍后重试";}
   catch(IOException io){error="网络不可用或服务暂时无法访问";}
   catch(JSONException bad){error="返回格式不完整，无法核对";}
   catch(Exception bad){error="请检查联网授权和密钥设置";}
   if(stamp!=generation){res=null;error="设置已变化，请重新查询";}
   if(!closed)callback.accept("networkReply("+requestId+","+(res!=null?res.toString():JSONObject.quote(error==null?"连接已取消":error))+")");
  });
 }
 void close(){closed=true;jobs.shutdownNow();}
}
