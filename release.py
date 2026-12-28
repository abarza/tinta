import hashlib,json,sys,zipfile
from pathlib import Path
tag='v'+json.loads(Path('package.json').read_text())['version']
if sys.argv[1]!=tag or any('v'+json.loads(Path(p).read_text())['version']!=tag for p in ('plugin/manifest.json','canva/package.json')):
    raise SystemExit('Alinea las versiones y el tag antes de empaquetar.')
dest=Path('build/release')
dest.mkdir(exist_ok=True,parents=True)
files=[]
for platform in ('Windows','macOS','Canva'):
    out=dest/f'Tinta-{platform}-{tag}.zip'
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
        if platform=='Canva':
            z.write('build/app.js','app.js')
            z.write('canva/README.md','LEEME.md')
            for sdk in ('design','asset','intents'):
                z.write('canva/node_modules/@canva/'+sdk+'/LICENSE.md','licenses/'+sdk+'.md')
        else:
            for file in sorted(Path('plugin').glob('*')):
                if file.suffix in ['.js','.html','.json']:z.write(file)
            z.write('README.md'); z.write('PRUEBA.txt')
            z.write('build/Tinta-0.4.html','Tinta.html')
            z.writestr('INICIO.txt',platform+' | Photoshop 27+\nAdobe UXP Developer Tool > Add Plugin > plugin/manifest.json > Load.\nPara probar sin Photoshop, abre Tinta-0.4.html.\n')
    files.append(out)
(dest/'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in files))
