package cc.meal.lens;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.cert.Certificate;
import java.util.*;
import javax.net.ssl.*;
import org.json.*;

/** Exercises the Java HTTP client without making external requests or using a real credential. */
final class TransportTest {
 static final String REDIRECT="https://release-assets.githubusercontent.com/test.apk?temporary=1";
 static final byte[] bytes="file-contents".getBytes(StandardCharsets.UTF_8);
 static final String SENTINEL="not-an-actual-token"; // local, no network
 static final ArrayList<Stub> requests=new ArrayList<>();
 static int scenario=0;
 static String info;
 static class Stub extends HttpsURLConnection {
  final ByteArrayOutputStream body=new ByteArrayOutputStream();
  Stub(URL u){super(u);requests.add(this);}
  public void connect(){} public void disconnect(){} public boolean usingProxy(){return false;}
  public String getCipherSuite(){return null;}
  public Certificate[] getLocalCertificates(){return null;}
  public Certificate[] getServerCertificates(){return null;}
  public int getResponseCode(){
   if(url.toString().startsWith(Provider.BASE+"/"))return 200;
   if(url.toString().equals(UpdateChannel.API+"/latest"))return scenario==2?404:200;
   if(url.toString().equals(UpdateChannel.API+"?per_page=1"))return 200;
   if(url.toString().equals(UpdateChannel.API+"/assets/20"))return 302;
   if(url.toString().equals(REDIRECT))return 200;
   throw new AssertionError("Unexpected endpoint");
  }
  public String getHeaderField(String key){
   if("Location".equals(key))return scenario==1?"https://untrusted.example/file":REDIRECT;
   return null;
  }
  public OutputStream getOutputStream(){return body;}
  public InputStream getInputStream(){
   if(url.toString().equals(REDIRECT))return new ByteArrayInputStream(bytes);
   if(url.toString().startsWith(Provider.BASE+"/"))return new ByteArrayInputStream("{\"results\":[]}".getBytes(StandardCharsets.UTF_8));
   return new ByteArrayInputStream(info.getBytes(StandardCharsets.UTF_8));
  }
 }
 public static void main(String[] args)throws Exception{
  URL.setURLStreamHandlerFactory(p->new URLStreamHandler(){protected URLConnection openConnection(URL u){if(!p.equals("https"))throw new AssertionError();return new Stub(u);}});
  JSONObject f=new JSONObject().put("name","sample.apk").put("size",bytes.length).put("state","uploaded").put("id",20)
    .put("digest","sha256:"+UpdateChannel.hex(MessageDigest.getInstance("SHA-256").digest(bytes)));
  info=new JSONObject().put("tag_name","v2.2.0").put("assets",new JSONArray().put(f)).toString();
  UpdateChannel.Asset a=UpdateChannel.latest(SENTINEL,"2.1");
  assert a.version.equals("2.2.0");
  File test=File.createTempFile("check-",".apk",new File("test"));
  try{
   UpdateChannel.fetch(a,SENTINEL,test,p->{});
   assert requests.size()==3;
   for(int i=0;i<2;i++){
    Stub s=requests.get(i);assert !s.getInstanceFollowRedirects()&&s.getRequestProperty("Authorization").equals("Bearer "+SENTINEL);
   }
   assert requests.get(1).getRequestProperty("Accept").equals("application/octet-stream");
   assert requests.get(2).getRequestProperty("Authorization")==null;
   assert test.length()==bytes.length;
   scenario=1;
   try{UpdateChannel.fetch(a,SENTINEL,test,p->{});throw new AssertionError();}catch(UpdateChannel.Failure expected){}
   assert requests.size()==4;
   scenario=2;
   try{UpdateChannel.latest(SENTINEL,"2.1");throw new AssertionError();}catch(UpdateChannel.Failure expected){assert expected.getMessage().contains("尚未发布");}
   assert requests.size()==6;
   Provider.call(Provider.BASE+"/v1/tools/search",SENTINEL,Research.searchBody("雪碧"));
   Stub search=requests.get(6);assert search.getRequestMethod().equals("POST")&&search.getRequestProperty("Authorization").equals("Bearer "+SENTINEL);
   JSONObject body=new JSONObject(search.body.toString("UTF-8"));
   assert body.getString("query").contains("雪碧")&&!body.has("photo")&&body.getBoolean("need_content");
   System.out.println("PASS: simulated GitHub/API transport, 302 asset handling, no token on redirect, 404 no-release, DeepSeek POST name only.");
  }finally{test.delete();}
 }
}
