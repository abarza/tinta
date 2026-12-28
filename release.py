import hashlib,json,sys,zipfile
from pathlib import Path
tag='v'+json.loads(Path('package.json').read_text())['version']
if sys.argv[1]!=tag or any('v'+json.loads(Path(p).read_text())['version']!=tag for p in ('plugin/manifest.json','canva/package.json')):
    raise SystemExit('Alinea las versiones y el tag antes de empaquetar.')
dest=Path('build/release')
dest.mkdir(exist_ok=True,parents=True)
# Direct distribution: keep the manifest at the root and ship only runtime code.
ccx=dest/f'Tinta-Photoshop-{tag}.ccx'
src=Path('plugin')
html=(src/'index.html').read_text()
scripts=['motor.js','formatos.js','panel.js']
tags=''.join(f'<script src="{name}"></script>' for name in scripts)
assert html.count(tags)==1
html=html.replace(tags,'<script src="tinta.js"></script>')
script=';\n'.join((src/name).read_text().split("if(typeof module")[0] for name in scripts)
with zipfile.ZipFile(ccx,'w',zipfile.ZIP_DEFLATED) as z:
    for name,data in [('manifest.json',(src/'manifest.json').read_bytes()),('index.html',html.encode()),('tinta.js',script.encode())]:
        item=zipfile.ZipInfo(name)
        item.compress_type=zipfile.ZIP_DEFLATED
        item.external_attr=0o100644 << 16
        z.writestr(item,data)
with zipfile.ZipFile(ccx) as z:
    assert z.testzip() is None
    assert z.namelist()==['manifest.json','index.html','tinta.js']
    manifest=json.loads(z.read('manifest.json'))
    assert manifest['host']['app']=='PS' and manifest['main']=='index.html'
    assert b'src="tinta.js"' in z.read(manifest['main'])
    import subprocess
    subprocess.run(['node','--check'],input=z.read('tinta.js'),check=True)
    subprocess.run(['node','../tests/uxp.cjs','--packaged'],cwd=src,input=z.read('tinta.js'),check=True)
web=dest/f'Tinta-Web-{tag}.html'
web.write_bytes(Path('build/Tinta.html').read_bytes())
files=[ccx,web]
for platform in ('Windows','macOS','Canva'):
    out=dest/f'Tinta-{platform}-{tag}.zip'
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
        if platform=='Canva':
            z.write('build/app.js','app.js')
            z.write('canva/README.md','LEEME.md')
            for sdk in ('design','asset','intents'):
                z.write('canva/node_modules/@canva/'+sdk+'/LICENSE.md','licenses/'+sdk+'.md')
        else:
            z.write(ccx,'Tinta.ccx')
            z.write(web,'Tinta.html')
            z.write('PRUEBA.txt')
            z.writestr('INICIO.txt',platform+' | Tinta '+tag+'\nPhotoshop 27 o posterior: abre Tinta.ccx con doble clic y confirma en Creative Cloud.\nPara probar sin Photoshop, abre Tinta.html.\n')
    files.append(out)
(dest/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in files))
