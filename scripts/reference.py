import numpy as np, json, zipfile,base64
from pathlib import Path
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from nilearn.datasets import load_mni152_gm_template,load_mni152_wm_template
from source import source, root as p
gm=load_mni152_gm_template();wm=load_mni152_wm_template()
a=gaussian_filter(gm.get_fdata()+wm.get_fdata(),.8)
a[np.arange(len(a))+gm.affine[0,3]>-1,:,:]=0
v,f,n,_=marching_cubes(a,.45,step_size=2)
v=v+gm.affine[:3,3]-[-38,-19,10]
def enc(x):return base64.b64encode(x.tobytes()).decode()
mesh=dict(point=enc(v.astype('<f4')),direction=enc(n.astype('<f4')),faces=enc(f.astype('<u4')))
(p/'brain.js').write_text('const mesh='+json.dumps(mesh))
print(len(v),v.min(0),v.max(0))
def rows(n):
 z=zipfile.ZipFile(source(n))
 for b in z.open(z.namelist()[0]):yield b.decode().rstrip().split('\t')
cells={};genes={}
for a,b,c,d in rows('deep-hpa-public'):
 if a=='Gene':continue
 k=cells.setdefault(c,len(cells))
 if b not in genes:genes[b]=[a,[None]*34]
 if genes[b][0]!=a:continue
 genes[b][1][k]=float(d)
assert len(cells)==34
(p/'atlas.js').write_text('const atlas='+json.dumps(dict(cells=list(cells),genes=genes),separators=(',',':'),allow_nan=False))
print(len(genes))
