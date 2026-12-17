"""CPU sanity check for the bundled model. Run: python tools/classify.py your-photo.jpg"""
from ai_edge_litert.interpreter import Interpreter
from PIL import Image, ImageOps
from pathlib import Path
import sys,json
import numpy as np

def classify(path):
    it=Interpreter(model_path='assets/meal.tflite',num_threads=2)
    it.allocate_tensors()
    inp=it.get_input_details()[0]
    out=it.get_output_details()[0]
    assert tuple(inp['shape'])==(1,192,192,3) and tuple(out['shape'])==(1,2024)
    labels=json.loads(Path('assets/foodlabels.js').read_text().split('=',1)[1].strip().rstrip(';'))
    x=ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    w,h=x.size
    s=min(x.size)
    cx=(w-s)//2
    cy=(h-s)//2
    scores=np.zeros(2024)
    for image,weight in [(x.crop((cx,cy,cx+s,cy+s)),2),(x,1)]:
        image=image.resize((192,192),Image.Resampling.BILINEAR)
        it.set_tensor(inp['index'],np.array(image,dtype=np.uint8)[None,:,:,:])
        it.invoke()
        scores+=weight*it.get_tensor(out['index'])[0].astype(float)/768
    return [(int(i),float(scores[i]),labels[i]) for i in np.argsort(scores)[::-1] if scores[i]>0]

if __name__=='__main__':
    for file in sys.argv[1:]:
        print(file,classify(file)[:6])
