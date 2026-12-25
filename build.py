"""Rebuild the standalone HTML. Python 3.10+ standard library."""
import json,gzip,base64,re,sys,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent
def read(path):return (root/path).read_text(encoding='utf-8-sig')
app=json.loads(read('product.json'))
slug=app['id']
def encoded(b):return base64.b64encode(b).decode()
def payload():
 if slug=='econ-sim':return json.loads(read('paths.json'))
 if slug=='lock-cube':
  cases=[]
  for line in sorted(read('codes.tsv').splitlines(),key=lambda s:int(s.split()[3])):
   name,n,p,first,holes,code=line.split('\t')
   r=subprocess.check_output([sys.executable,'-B','verify.py',code,'moves'],cwd=root,text=True).splitlines()
   assert r[0].startswith('RESULT level '+first+'.')
   moves=[s.split()[1:] for s in r[1:]]
   assert moves[int(first)-1][-1]=='out'
   cases.append(dict(name=name,n=int(n),code=code,moves=moves,levels=r[0].split()[2]))
  return cases
 if slug in ['orbit-atlas','sprint-100']:
  if slug=='orbit-atlas':s=read('sky.html')
  else:
   s=read('game/index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('game/style.css')+'</style>')
   s=re.sub(r'<script src="(\w+\.js)"></script>',lambda m:'<script>'+read('game/'+m[1])+'</script>',s)
   s=re.sub(r'assets/\w+\.png',lambda m:'data:image/png;base64,'+encoded((root/'game'/m[0]).read_bytes()),s)
  return encoded(gzip.compress(s.encode(),compresslevel=4,mtime=0))
 return None
texts=dict(s.split('=',1) for s in read('locale.txt').splitlines() if s)
for k,v in texts.items():assert len(v.split('|'))==11,k
config='const '+','.join(k+'='+json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')for k,v in [('APP',app),('TEXT',texts),('DATA',payload())])
html='''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'none'; frame-src 'self' about:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; worker-src blob:; media-src blob: data:; base-uri 'none'; form-action 'none'">
<link rel="icon" href="data:,"><title>'''+app['brand']+'</title><style>'+read('style.css')+'''</style></head><body>
<header></header><main></main><dialog></dialog><div id="toast" role="status"></div><script>'''+config+';\n'+read('common.js')+'\n'+read('ui.js')+'\nstart()\n</script></body></html>'
(root/'index.html').write_bytes(html.encode())
print(slug,len(html))
