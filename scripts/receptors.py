"""Build a public-only receptor panel from HPA downloads. No project input files."""
import json,zipfile
from source import root,source
from pathlib import Path
families={
'Glutamate':'GRM1 GRM2 GRM3 GRM4 GRM5 GRM6 GRM7 GRM8 GRIA1 GRIA2 GRIA3 GRIA4 GRIN1 GRIN2A GRIN2B GRIN2C GRIN2D GRIN3A GRIN3B GRIK1 GRIK2 GRIK3 GRIK4 GRIK5',
'Acetylcholine':'CHRM1 CHRM2 CHRM3 CHRM4 CHRM5 CHRNA2 CHRNA3 CHRNA4 CHRNA5 CHRNA6 CHRNA7 CHRNA9 CHRNA10 CHRNB2 CHRNB3 CHRNB4',
'GABA':'GABRA1 GABRA2 GABRA3 GABRA4 GABRA5 GABRA6 GABRB1 GABRB2 GABRB3 GABRG1 GABRG2 GABRG3 GABRD GABRE GABRP GABRQ GABRR1 GABRR2 GABRR3 GABBR1 GABBR2',
'Serotonin':'HTR1A HTR1B HTR1D HTR1E HTR1F HTR2A HTR2B HTR2C HTR3A HTR3B HTR3C HTR3D HTR3E HTR4 HTR5A HTR6 HTR7',
'Dopamine':'DRD1 DRD2 DRD3 DRD4 DRD5',
'Adrenergic':'ADRA1A ADRA1B ADRA1D ADRA2A ADRA2B ADRA2C ADRB1 ADRB2 ADRB3',
'Histamine':'HRH1 HRH2 HRH3 HRH4',
'Orexin':'HCRTR1 HCRTR2',
'Adenosine':'ADORA1 ADORA2A ADORA2B ADORA3',
'Glycine':'GLRA1 GLRA2 GLRA3 GLRB',
'Somatostatin':'SSTR1 SSTR2 SSTR3 SSTR4 SSTR5',
'Opioid':'OPRM1 OPRD1 OPRK1 OPRL1',
'Neuropeptide Y':'NPY1R NPY2R NPY4R NPY5R',
'Cannabinoid':'CNR1 CNR2'}
def rows(name):
 z=zipfile.ZipFile(source('hpa-public-'+name))
 stream=z.open(z.namelist()[0]);next(stream)
 for b in stream:yield b.decode().rstrip().split('\t')
labels={}
for r,c,name,k,n,keep in rows('labels'):
 if r.endswith(', neurons') and k=='neuronal cells' and keep=='Yes':
  labels[r,c]=[r.split(',')[0],c,name,int(n)]
ids={k:i for i,k in enumerate(labels)}
genes=set(' '.join(families.values()).split())
data={}
for b in zipfile.ZipFile(source('hpa-public-clusters')).open('rna_single_nuclei_brain_cluster.tsv'):
 if b.split(b'\t',2)[1].decode() not in genes:continue
 eid,g,r,c,name,reads,v=b.decode().strip().split('\t')
 if (r,c) in ids:
  assert labels[r,c][2]==name
  data.setdefault(g,[None]*len(ids))[ids[r,c]]=float(v)
assert genes==data.keys() and len(ids)==475
assert all(None not in vs for vs in data.values())
print('missing',genes-data.keys(),len(data),len(ids))
f={k:[g for g in v.split() if g in data] for k,v in families.items()}
print({r:sum(i[0]==r for i in labels.values()) for r in {i[0] for i in labels.values()}})
(root/'receptors.js').write_text('const receptors='+json.dumps(dict(groups=list(labels.values()),families=f,values=data),separators=(',',':'),allow_nan=False))
