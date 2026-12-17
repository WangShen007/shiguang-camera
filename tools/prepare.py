"""Download strictly pinned compiler and runtime artifacts for build-local.sh."""
from pathlib import Path
from urllib.request import urlopen
import hashlib
ROOT=Path(__file__).resolve().parent
GOOGLE='https://dl.google.com/dl/android/maven2/com/google/ai/edge/litert/'
CENTRAL='https://repo.maven.apache.org/maven2/'
for dest,url,digest in [
('litert.aar',GOOGLE+'litert/1.4.0/litert-1.4.0.aar','54b567572cb2d1295571c785198f87597809cbf22d6cb8acfeac23869041887d'),
('litert-api.aar',GOOGLE+'litert-api/1.4.0/litert-api-1.4.0.aar','6308d3789d7905d36f7aa98111295dde3e57f094f16b76794d5c41f1e1919865'),
('ecj.jar',CENTRAL+'org/eclipse/jdt/ecj/3.37.0/ecj-3.37.0.jar','cde026ff966b48b5e5f148b6f041ceff3cf4f85cf75155f4ec0f40e4ee14b545'),
('zxing.jar',CENTRAL+'com/google/zxing/core/3.5.3/core-3.5.3.jar','8d8064c1636fdaef7189dd9055c7d59950a8940a12f2293956446ec3c109fd82')]:
    path=ROOT/dest
    if not path.exists() or hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
        with urlopen(url,timeout=120) as res:
            data=res.read()
        if hashlib.sha256(data).hexdigest()!=digest: raise ValueError('Mismatch: '+url)
        path.write_bytes(data)
    print('OK',dest)
