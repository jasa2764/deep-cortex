"""Public HPA reference inputs. Cache outside the published site."""
from pathlib import Path
from hashlib import sha256
from urllib.request import urlopen
from shutil import copyfileobj
import os
root=Path(__file__).resolve().parents[1]
cache=Path(os.environ.get('HPA_CACHE',Path.home()/'.cache'/'deep-cortex'))
files={
'deep-hpa-public':('rna_single_nuclei_neuron_cell_type','c21dc015ebd1a805eec08bf67d77c750aab5bd8ff3ab2b08f491137331bee03f'),
'hpa-public-labels':('rna_single_nuclei_brain_clusters','1df48fc7a65e50c47a948cf6e3f557e6b7081b719acd32692f7616cfbe7b71b0'),
'hpa-public-clusters':('rna_single_nuclei_brain_cluster','6bf4803512ab8cd39d851b11e938ff2d9bc16ca2f1e9b9934968b6dba4bbc1d6')}
def source(key):
    name,digest=files[key]
    cache.mkdir(exist_ok=True,parents=True)
    path=cache/(key+'.zip')
    if not path.exists():
        with urlopen('https://www.proteinatlas.org/download/tsv/'+name+'.tsv.zip',timeout=180) as src, path.open('xb') as dst:
            copyfileobj(src,dst)
    if sha256(path.read_bytes()).hexdigest()!=digest:
        raise ValueError('HPA source differs from the reference release. Verify the download and schema before updating '+name)
    return path
