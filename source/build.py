import json
files=json.load(open('modules.json'))['modules']
sh=open('shell4.html').read()
from fonts import font_css,preload_tags
import re
sh=re.sub(r'<link rel="preconnect"[^>]*>\n?','',sh)
sh=re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\n?','',sh)
sh=sh.replace('<style>',preload_tags()+'<style>\n'+font_css(),1)
open('index.html','w').write(sh.replace('/*BUNDLE*/','\n'.join(open(f'src/{f}.js',encoding='utf-8').read() for f in files)))
