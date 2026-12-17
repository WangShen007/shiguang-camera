package cc.meal.lens;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.*;
import android.provider.OpenableColumns;
import java.io.*;

public final class CaptureProvider extends ContentProvider {
 static final Uri URI=Uri.parse("content://cc.meal.lens.capture/current.jpg");
 static File file(Context c){return new File(c.getCacheDir(),"shutter.jpg");}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return URI.equals(u)?"image/jpeg":null;}
 public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{
  if(!URI.equals(u))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.parseMode(m));
 }
 public Cursor query(Uri u,String[] cols,String sel,String[] args,String sort){
  if(!URI.equals(u))return null;
  if(cols==null)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor c=new MatrixCursor(cols,1);MatrixCursor.RowBuilder b=c.newRow();
  for(String col:cols)if(OpenableColumns.DISPLAY_NAME.equals(col))b.add("current.jpg");else if(OpenableColumns.SIZE.equals(col))b.add(file(getContext()).length());else b.add(null);return c;
 }
 public Uri insert(Uri u,ContentValues c){throw new UnsupportedOperationException();}
 public int update(Uri u,ContentValues c,String s,String[] args){throw new UnsupportedOperationException();}
 public int delete(Uri u,String s,String[] args){throw new UnsupportedOperationException();}
}
