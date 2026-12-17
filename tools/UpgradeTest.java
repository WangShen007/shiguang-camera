package cc.meal.lens;
import java.io.*;
import java.security.*;
import java.nio.file.*;
import org.json.*;
class UpgradeTest {
 static JSONObject response(JSONObject object)throws Exception{
  return new JSONObject().put("choices",new JSONArray().put(new JSONObject().put("message",new JSONObject().put("content",object.toString()))));
 }
 static JSONObject data(String title,String url,String text)throws Exception{
  return new JSONObject().put("url",url).put("title",title).put("content",text);
 }
 static JSONArray extract(JSONArray pages,JSONObject row)throws Exception{
  return Research.parse(response(new JSONObject().put("items",new JSONArray().put(row))),pages).getJSONArray("rows");
 }
 static void badRelease(JSONObject release)throws Exception{
  try{UpdateChannel.parse(release,"2.1");throw new AssertionError("unexpected release");}
  catch(UpdateChannel.Failure expected){}
 }
 public static void main(String[] args)throws Exception{
  String mock="每100毫升 能量 167.36 千焦 蛋白质 0克 碳水化合物 10克 脂肪 0克";
  String mock2="每330ml 热量 132 kcal 蛋白质 0 g 碳水化合物 33 g 脂肪 0 g";
  JSONObject query=Research.searchBody("雪碧 原味");
  assert query.getBoolean("need_content")&&query.getString("query").contains("雪碧 原味")&&!query.has("photo");
  JSONArray src=Research.sources(new JSONObject().put("results",new JSONArray()
   .put(data("不安全","http://example.org/bad",mock))
   .put(data("样品A","https://example.org/sample",mock))
   .put(data("样品B","https://example.org/serving",mock2))));
  assert src.length()==2;
  assert !Research.publicLink("https://fake.com@192.168.0.1/test");
  assert !Research.publicLink("javascript:alert(1)");
  JSONObject a=new JSONObject().put("name","雪碧").put("unit","ml").put("source",1).put("amount",100).put("energy",167.36).put("energyUnit","kJ").put("protein",0).put("fat",0).put("carbs",10).put("quote",mock).put("url","https://invented.example/test");
  JSONObject row=extract(src,a).getJSONObject(0);
  assert row.getString("url").equals("https://example.org/sample");
  assert row.getJSONArray("n").getDouble(0)==40;
  assert extract(src,a.put("carbs",13)).length()==0;
  assert extract(src,a.put("carbs",10).put("unit","g")).length()==0;
  assert extract(src,a.put("unit","ml").put("source",3)).length()==0;
  assert extract(src,a.put("source",1).put("quote","虚构来源"+mock)).length()==0;
  assert extract(src,a.put("source",2).put("quote",mock2).put("amount",330).put("energy",132).put("energyUnit","kcal").put("carbs",33)).getJSONObject(0).getJSONArray("n").getDouble(2)==10;
  a.remove("fat");assert extract(src,a).length()==0;
  assert Research.extraction("雪碧",src).getString("model").equals("deepseek-flash");
  System.out.println("PASS: searched source checks, exact numeric evidence, no hallucinated URL, missing macro rejected, kJ and serving to 100 ml.");
  assert UpdateChannel.compare("v2.10.0","2.9")>0&&UpdateChannel.compare("v2.1","2.1.0")==0;
  assert UpdateChannel.trusted("https://release-assets.githubusercontent.com/a?t=a");
  assert !UpdateChannel.trusted("https://release-assets.githubusercontent.com.attacker.example/");
  assert !UpdateChannel.trusted("https://attacker.example@objects.githubusercontent.com/path");
  assert !UpdateChannel.trusted("http://objects.githubusercontent.com/");
  byte[] bytes=args.length==0?new byte[]{1,2,3}:Files.readAllBytes(Paths.get(args[0]));
  String hash=UpdateChannel.hex(MessageDigest.getInstance("SHA-256").digest(bytes));
  JSONObject f=new JSONObject().put("name","Shiguang.apk").put("id",146).put("state","uploaded").put("size",bytes.length).put("digest","sha256:"+hash);
  JSONObject release=new JSONObject().put("tag_name","v2.2").put("assets",new JSONArray().put(f));
  UpdateChannel.Asset asset=UpdateChannel.parse(release,"2.1");
  assert asset.id==146&&asset.digest.equals(hash)&&UpdateChannel.parse(release,"2.2")==null;
  File tmp=File.createTempFile("testupdate-",".apk",new File("test"));
  try{
   UpdateChannel.copy(asset,new ByteArrayInputStream(bytes),tmp,n->{assert n>=0&&n<=100;});
   assert tmp.length()==bytes.length;
   bytes[0]^=1;
   try{UpdateChannel.copy(asset,new ByteArrayInputStream(bytes),tmp,n->{});throw new AssertionError("tampering");}catch(UpdateChannel.Failure expected){}
   try{UpdateChannel.copy(asset,new ByteArrayInputStream(bytes,0,1),tmp,n->{});throw new AssertionError("truncated");}catch(UpdateChannel.Failure expected){}
  }finally{tmp.delete();}
  badRelease(release.put("draft",true));
  badRelease(release.put("draft",false).put("prerelease",true));
  badRelease(release.put("prerelease",false).put("assets",new JSONArray().put(f).put(f)));
  badRelease(release.put("assets",new JSONArray().put(f.put("digest",""))));
  byte[] key={1,2},other={1,3};
  assert UpdateChannel.matches("cc.meal.lens","cc.meal.lens",2,3,"2.1","2.1",key,key);
  assert !UpdateChannel.matches("cc.meal.lens","cc.meal.lens",2,3,"2.1","2.1",key,other);
  assert !UpdateChannel.matches("cc.meal.lens","cc.meal.foo",2,3,"2.1","2.1",key,key);
  assert !UpdateChannel.matches("cc.meal.lens","cc.meal.lens",3,3,"2.1","2.1",key,key);
  assert !UpdateChannel.matches("cc.meal.lens","cc.meal.lens",3,4,"2.1","2.2",key,key);
  System.out.println("PASS: GitHub release selection, versions, host and redirect allowlist, progress, SHA256, truncation, tamper, wrong signatures/packages.");
 }
}
