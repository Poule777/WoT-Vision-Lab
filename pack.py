"""Bundle all local assets in one HTML document. Python 3.9+ standard library only."""
from pathlib import Path
import sys,base64
root=Path(__file__).resolve().parent
app=root/'app'
out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'out'
out.mkdir(parents=True,exist_ok=True)
read=lambda path:(app/path).read_text(encoding='utf-8')
fonts=''
for filename in sorted((app/'fonts').glob('*.woff2')):
    family='Golos' if filename.name.startswith('golos') else 'Exo'
    coverage='U+0400-052F,U+2116' if '-cyrillic-' in filename.name else 'U+0000-03FF,U+2000-206F,U+20AC,U+2212,U+2190-2193'
    encoded=base64.b64encode(filename.read_bytes()).decode()
    fonts+=f'@font-face{{font-family:{family};font-weight:400 900;src:url(data:font/woff2;base64,{encoded}) format("woff2");unicode-range:{coverage}}}\n'
html=read('index.html').replace('/*FONTS*/',fonts).replace('<!--ICONS-->',read('symbols.inc'))
for k,f in dict(STYLE='theme.css',DATA='catalog.js',MODEL='model.js',LANG='language.js',MAP='map.js',TOOLS='tools.js',STORAGE='storage.js',UI='ui.js').items():
    html=html.replace(f'/*{k}*/',read(f))
for file in [*sorted((root/'notices').glob('*.txt')),root/'LICENSE',root/'DISCLAIMER.md']:
    html+='\n<!-- '+file.name+'\n'+file.read_text(encoding='utf-8').replace('--','- -')+' -->\n'
(out/'WoTVisionLab.html').write_text(html,encoding='utf-8')
