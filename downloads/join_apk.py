from hashlib import sha256
from pathlib import Path

folder = Path(__file__).resolve().parent
apk = b"".join((folder / ("apk.part" + str(i))).read_bytes() for i in (1, 2))
assert sha256(apk).hexdigest() == "2937460313df025784424fc2d5acb5a0fad66cb9068970beb3ca3980f09feafa", "APK checksum mismatch"
out = folder / "Shiguang-2.0-DeepSeek.apk"
out.write_bytes(apk)
print(out)
