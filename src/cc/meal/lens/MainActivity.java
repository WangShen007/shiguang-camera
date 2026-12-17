package cc.meal.lens;

import android.app.*;
import android.content.*;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.AtomicFile;
import android.util.Base64;
import android.webkit.*;
import java.io.*;
import java.nio.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;
import org.tensorflow.lite.Interpreter;
import com.google.zxing.*;
import com.google.zxing.common.HybridBinarizer;

public final class MainActivity extends Activity {
 private static final String ORIGIN="https://appassets.androidplatform.net/";
 private final ExecutorService bg=Executors.newSingleThreadExecutor();
 private Updater updates; private Cloud cloud; private WebView view; private AtomicFile records; private Interpreter engine; private ByteBuffer model;
 private boolean busy=false,barcode=false,ready=false,closed=false;
 private String queued=null;
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);
  records=new AtomicFile(new File(getFilesDir(),"meals.json"));
  view=new WebView(this);
  view.setBackgroundColor(0xffedeeff); setContentView(view);
  WebSettings w=view.getSettings();
  w.setJavaScriptEnabled(true); w.setDomStorageEnabled(true);
  w.setAllowContentAccess(false); w.setAllowFileAccess(false);
  w.setJavaScriptCanOpenWindowsAutomatically(false); w.setSupportMultipleWindows(false);
  w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req) {
    String url=req.getUrl().toString();
    if(url.startsWith(ORIGIN)){
     String key=url.substring(ORIGIN.length());
     if(key.matches("[a-zA-Z0-9_-]+[.](html|css|js|txt|jpg|svg|webp)"))try{
      String mime=key.endsWith(".js")?"application/javascript":key.endsWith(".css")?"text/css":key.endsWith(".html")?"text/html":key.endsWith(".jpg")?"image/jpeg":key.endsWith(".webp")?"image/webp":key.endsWith(".svg")?"image/svg+xml":"text/plain";
      return new WebResourceResponse(mime,"utf-8",getAssets().open(key));
     }catch(Exception ignored){}
    }
    return new WebResourceResponse("text/plain","utf-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
   }
   @Override public void onPageFinished(WebView v,String url){ready=true;if(queued!=null){v.evaluateJavascript(queued,null);queued=null;}}
  });
  if(state!=null){barcode=state.getBoolean("barcode");busy=state.getBoolean("busy");}
  updates=new Updater(this,this::post);view.addJavascriptInterface(updates,"Releases");
  cloud=new Cloud(this,this::post); view.addJavascriptInterface(cloud,"Service"); view.addJavascriptInterface(new Bridge(),"Pocket");view.loadUrl(ORIGIN+"index.html");
 }
 private class Bridge {
  @JavascriptInterface public void source(String url){
   if(!Research.publicLink(url))return;
   runOnUiThread(()->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE));}
   catch(Exception e){post("notice('无法打开外部浏览器')");}});
  }
  @JavascriptInterface public String read(){
   try{return new String(records.readFully(),StandardCharsets.UTF_8);}catch(Exception e){return "";}
  }
  @JavascriptInterface public boolean save(String s){
   if(s==null||s.length()>50000000)return false;
   FileOutputStream f=null;
   try{f=records.startWrite();f.write(s.getBytes(StandardCharsets.UTF_8));records.finishWrite(f);return true;}
   catch(Exception e){if(f!=null)records.failWrite(f);return false;}
  }
  @JavascriptInterface public void photo(final boolean camera, final boolean code){
   runOnUiThread(()->{if(!busy){barcode=code;launch(camera);}});
  }
  @JavascriptInterface public void exportFile(){runOnUiThread(()->{
   if(busy)return;busy=true;
   try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Shiguang-meals.json"),13);}catch(Exception e){reply("notice('没有可用的文件应用')");}
  });}
 }
 private void launch(boolean camera){
  busy=true;
  try{
   if(camera){
    File f=CaptureProvider.file(this); if(f.exists())f.delete();
    Uri u=CaptureProvider.URI;
    Intent it=new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT,u);
    it.setClipData(ClipData.newRawUri("Camera",u));it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
    startActivityForResult(it,11);
   }else{
    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),12);
   }
  }catch(Exception e){reply("photoError('未能打开，请改用相册或文字记录')");}
 }
 @Override protected void onSaveInstanceState(Bundle b){b.putBoolean("busy",busy);b.putBoolean("barcode",barcode);super.onSaveInstanceState(b);}
 private void post(String js){runOnUiThread(()->{if(closed)return;if(ready)view.evaluateJavascript(js,null);else queued=js;});}
 private void reply(String js){runOnUiThread(()->{busy=false;post(js);});}
 @Override protected void onActivityResult(int req,int result,Intent data){
  super.onActivityResult(req,result,data);
  if(req==Updater.SETTINGS_REQUEST){updates.fromSettings();return;}
  if(req==11)revokeUriPermission(CaptureProvider.URI,Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
  if(result!=RESULT_OK){busy=false;if(req==11)CaptureProvider.file(this).delete();return;}
  if(req==13){
   if(data==null||data.getData()==null){busy=false;return;}
   try(OutputStream out=getContentResolver().openOutputStream(data.getData())){out.write(records.readFully());reply("notice('记录已导出')");}
   catch(Exception e){reply("notice('暂无记录或导出失败')");}return;
  }
  if(req!=11&&req!=12){busy=false;return;}
  final Uri uri=(req==11)?CaptureProvider.URI:data==null?null:data.getData();
  final boolean code=barcode;
  post("busyPhoto("+code+")");
  bg.submit(()->{
   try{
    if(uri==null || !"content".equals(uri.getScheme()))throw new IOException();
    Bitmap p=readPhoto(uri); String thumb=jpeg(p,1024,86);String small=jpeg(p,400,78);
    post("showScan('"+thumb+"')");
    if(code){
     String barcodeText=decode(p);
     reply("codeDone("+JSONObject.quote(barcodeText)+",'"+small+"')");
    }else{
     String scores=classify(p);
     reply("photoDone("+scores+",'"+small+"')");
    }
   }catch(NotFoundException notFound){reply("photoError('条码不清晰，请将条码横放并让它占满画面。也可手动输入。')");}
   catch(Exception|LinkageError ex){reply("photoError('解析未完成，请用清晰的 JPG 图片重试，或改用文字。')");}
   finally{if(req==11)CaptureProvider.file(this).delete();}
  });
 }
 private Bitmap readPhoto(Uri u)throws Exception{
  BitmapFactory.Options o=new BitmapFactory.Options();o.inJustDecodeBounds=true;
  try(InputStream in=getContentResolver().openInputStream(u)){BitmapFactory.decodeStream(in,null,o);}
  if(o.outWidth<10||o.outHeight<10)throw new IOException();
  o.inJustDecodeBounds=false;o.inSampleSize=1;
  while(Math.max(o.outWidth,o.outHeight)/o.inSampleSize>1800)o.inSampleSize*=2;
  Bitmap b;try(InputStream in=getContentResolver().openInputStream(u)){b=BitmapFactory.decodeStream(in,null,o);}
  if(b==null)throw new IOException();
  int orient=1;
  try(InputStream in=getContentResolver().openInputStream(u)){orient=new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION,1);}catch(Exception ignored){}
  Matrix m=new Matrix();
  if(orient==3||orient==4)m.setRotate(180);else if(orient==5||orient==6)m.setRotate(90);else if(orient==7||orient==8)m.setRotate(-90);
  if(orient==2||orient==4||orient==5||orient==7)m.postScale(-1,1);
  return Bitmap.createBitmap(b,0,0,b.getWidth(),b.getHeight(),m,true);
 }
 private String jpeg(Bitmap b,int max,int quality){
  int w=b.getWidth(),h=b.getHeight();float frac=Math.min(1f,max/(float)Math.max(w,h));
  Bitmap pic=Bitmap.createScaledBitmap(b,Math.max(1,Math.round(w*frac)),Math.max(1,Math.round(h*frac)),true);
  ByteArrayOutputStream out=new ByteArrayOutputStream();pic.compress(Bitmap.CompressFormat.JPEG,quality,out);
  return "data:image/jpeg;base64,"+Base64.encodeToString(out.toByteArray(),Base64.NO_WRAP);
 }
 private String decode(Bitmap p)throws Exception{
  int w=p.getWidth(),h=p.getHeight();int[] px=new int[w*h];p.getPixels(px,0,w,0,0,w,h);
  Map<DecodeHintType,Object> hints=new EnumMap<>(DecodeHintType.class);
  hints.put(DecodeHintType.TRY_HARDER,Boolean.TRUE);
  hints.put(DecodeHintType.POSSIBLE_FORMATS,Arrays.asList(BarcodeFormat.EAN_8,BarcodeFormat.EAN_13,BarcodeFormat.UPC_A,BarcodeFormat.UPC_E));
  MultiFormatReader rd=new MultiFormatReader();
  return rd.decode(new BinaryBitmap(new HybridBinarizer(new RGBLuminanceSource(w,h,px))),hints).getText();
 }
 private String classify(Bitmap p)throws Exception{
  if(engine==null){
   try(InputStream in=getAssets().open("meal.tflite")){
    model=ByteBuffer.allocateDirect(10598408).order(ByteOrder.nativeOrder());
    byte[] buf=new byte[32768];int count;while((count=in.read(buf))!=-1)model.put(buf,0,count);model.rewind();
   }
   engine=new Interpreter(model,new Interpreter.Options().setNumThreads(2));
  }
  int w=p.getWidth(),h=p.getHeight(),s=Math.min(w,h);
  int[] rgb=new int[192*192];ByteBuffer in=ByteBuffer.allocateDirect(192*192*3).order(ByteOrder.nativeOrder());byte[][] out=new byte[1][2024];
  int[] totals=new int[2024];
  for(int k=0;k<2;k++){
   Bitmap sub=k==0?Bitmap.createBitmap(p,(w-s)/2,(h-s)/2,s,s):p;
   Bitmap scaled=Bitmap.createScaledBitmap(sub,192,192,true);scaled.getPixels(rgb,0,192,0,0,192,192);
   in.rewind();for(int x:rgb)in.put((byte)(x>>16)).put((byte)(x>>8)).put((byte)x);
   in.rewind();engine.run(in,out);for(int j=0;j<2024;j++)totals[j]+=(out[0][j]&255)*(k==0?2:1);
  }
  JSONArray scores=new JSONArray();for(int i=0;i<2024;i++)if(totals[i]>0)scores.put(new JSONArray().put(i).put(totals[i]/768.));
  return scores.toString();
 }
 @Override public void onBackPressed(){view.evaluateJavascript("typeof goBack==='function' && goBack()",res->{if(!"true".equals(res))finish();});}
 @Override protected void onDestroy(){closed=true;updates.close();cloud.close();view.removeJavascriptInterface("Releases");view.removeJavascriptInterface("Service");view.removeJavascriptInterface("Pocket");view.destroy();bg.submit(()->{if(engine!=null)engine.close();});bg.shutdown();super.onDestroy();}
}
