package cc.meal.lens;
import org.json.*;
class ProviderTest {
 public static void main(String[] a)throws Exception{
  assert Provider.allowed("vision","deepseek-flash",Provider.BASE);
  assert !Provider.allowed("vision","deepseek-v4-pro",Provider.BASE);
  assert !Provider.allowed("text","deepseek-flash",Provider.BASE+".invalid");
  JSONObject x=new JSONObject().put("photo","data:image/jpeg;base64,EXAMPLE").put("labels",new JSONArray().put("rice"));
  String text=Provider.request("text","deepseek-v4-pro",x).toString();
  assert !text.contains("EXAMPLE")&&!text.contains("image_url")&&text.contains("rice");
  String vis=Provider.request("vision","deepseek-flash",x).toString();
  assert vis.contains("EXAMPLE")&&vis.contains("image_url");
  JSONObject content=new JSONObject("{\"food\":true,\"items\":[{\"zh\":\"米饭\",\"en\":\"rice cooked\",\"grams\":180,\"kcal\":1},{\"zh\":\"豆腐\",\"en\":\"tofu\",\"grams\":80}]}");
  JSONObject raw=new JSONObject().put("choices",new JSONArray().put(new JSONObject().put("message",new JSONObject().put("content",content.toString()))));
  JSONObject parsed=Provider.parseModel(raw,true);
  assert !parsed.toString().contains("kcal")&&parsed.getJSONArray("items").length()==2;
  JSONObject txt=Provider.parseModel(raw,false);
  assert txt.getJSONArray("items").length()==1&&txt.getJSONArray("items").getJSONObject(0).getInt("grams")==0;
  JSONArray ns=new JSONArray();
  int[] keys={1008,1003,1004,1005,1008};double[] values={130,2.69,0.28,28.17,544};
  for(int i=0;i<keys.length;i++)ns.put(new JSONObject().put("nutrientId",keys[i]).put("value",values[i]).put("unitName",i==0?"kcal":i==4?"kJ":"G"));
  JSONObject food=new JSONObject().put("fdcId",168878).put("description","Rice, white").put("foodNutrients",ns);
  JSONArray row=Provider.parseFdc(new JSONObject().put("foods",new JSONArray().put(food))).getJSONArray("rows").getJSONArray(0);
  assert row.getDouble(2)==130&&row.getDouble(4)==28.17&&row.getDouble(5)==0.28;
  if(a.length>0){
   JSONObject data=new JSONObject(new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(a[0])),java.nio.charset.StandardCharsets.UTF_8));
   JSONArray live=Provider.parseFdc(data).getJSONArray("rows").getJSONArray(0);
   assert live.getInt(1)==2708959&&live.getDouble(2)==94&&live.getDouble(3)==2.92;
   System.out.println("USDA response parsed: "+live);
  }
  System.out.println("PASS: DeepSeek mock text/vision request and parsing, no model nutrition, endpoint validation, USDA units and ordering");
 }
}
