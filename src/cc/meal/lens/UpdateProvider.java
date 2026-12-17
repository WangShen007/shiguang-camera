package cc.meal.lens;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

public final class UpdateProvider extends ContentProvider {
 static final String MIME="application/vnd.android.package-archive";
 static final Uri URI=Uri.parse("content://cc.meal.lens.updates/verified.apk");
 static File file(Context c){return new File(c.getCacheDir(),"verified.apk");}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return URI.equals(u)?MIME:null;}
 public ParcelFileDescriptor openFile(Uri u,String m)throws FileNotFoundException{
  if(!URI.equals(u)||!"r".equals(m))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
 }
 public Cursor query(Uri u,String[] cols,String sel,String[] args,String sort){
  if(!URI.equals(u))return null;
  if(cols==null)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor c=new MatrixCursor(cols,1);MatrixCursor.RowBuilder row=c.newRow();
  for(String col:cols)if(OpenableColumns.DISPLAY_NAME.equals(col))row.add("Shiguang.apk");else if(OpenableColumns.SIZE.equals(col))row.add(file(getContext()).length());else row.add(null);
  return c;
 }
 public Uri insert(Uri u,ContentValues c){throw new UnsupportedOperationException();}
 public int update(Uri u,ContentValues c,String s,String[] args){throw new UnsupportedOperationException();}
 public int delete(Uri u,String s,String[] args){throw new UnsupportedOperationException();}
}
