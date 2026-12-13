from pathlib import Path
p=Path('dist/assets')
html=Path('index.html').read_text().replace('<script type=module src="/src/copa.js"></script>','<style>'+next(p.glob('*.css')).read_text()+'</style><script type=module>'+next(p.glob('*.js')).read_text().replace('</script>','<\\/script>')+'</script>')
Path('dist/Yahuar-Kart.html').write_text(html)
with open('dist/Yahuar-Kart.html','a') as out: out.write('<!--'+Path('node_modules/three/LICENSE').read_text()+'-->')
