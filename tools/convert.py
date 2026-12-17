"""Repack Google AIY food v1 classifier with float16 convolution weights. Run at repo root."""
from ai_edge_litert import schema_py_generated as s
from ai_edge_litert.interpreter import Interpreter
import numpy as np,flatbuffers,copy,json,zipfile
from pathlib import Path
model='models/1.tflite'
m=s.ModelT.InitFromObj(s.Model.GetRootAsModel(open(model,'rb').read(),0))
sg=m.subgraphs[0]; extra=[]
code=copy.deepcopy(m.operatorCodes[0]);code.version=3;code.builtinCode=6;m.operatorCodes.append(code)
for op in sg.operators:
 if op.opcodeIndex not in (1,2):continue
 i=op.inputs[1];t=sg.tensors[i];o=copy.deepcopy(t);o.buffer=0;o.name=o.name+b'/fp32'
 n=len(sg.tensors);sg.tensors.append(o)
 b=m.buffers[t.buffer]
 assert t.type==0
 b.data=np.frombuffer(b.data,dtype='<f4').astype('<f2').view('uint8'); t.type=1
 deq=s.OperatorT();deq.opcodeIndex=len(m.operatorCodes)-1;deq.inputs=[i];deq.outputs=[n]
 extra.append(deq);op.inputs=op.inputs.copy();op.inputs[1]=n
sg.operators=extra+sg.operators
m.metadata=[md for md in m.metadata if md.name!=b'TFLITE_METADATA'];m.description=b'Google AIY food v1. Locally converted FP16 weights; uint8 I/O.'
builder=flatbuffers.Builder(1024);off=m.Pack(builder);builder.Finish(off,file_identifier=b'TFL3')
new='assets/meal.tflite';Path(new).write_bytes(builder.Output()); print('size',Path(new).stat().st_size)
with zipfile.ZipFile(model) as z: labels=z.read('probability-labels-en.txt').decode('utf-8').splitlines()
assert len(labels)==2024
Path('assets/foodlabels.js').write_text('const NAMES='+json.dumps(labels,ensure_ascii=False)+';\n')
it=Interpreter(model_path=new);it.allocate_tensors()
print(it.get_input_details(),it.get_output_details())
