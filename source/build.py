import json
files=json.load(open('modules.json'))['modules']
sh=open('shell4.html').read()
open('index.html','w').write(sh.replace('/*BUNDLE*/','\n'.join(open(f'src/{f}.js',encoding='utf-8').read() for f in files)))
