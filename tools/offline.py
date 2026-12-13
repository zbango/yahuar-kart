from pathlib import Path
import gzip,base64,json
root=Path('../out')
def data(ext):
    return base64.b64encode(gzip.compress((root/('index.'+ext)).read_bytes(),compresslevel=5,mtime=0)).decode()
html='''<!doctype html><html lang="es"><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no"><title>Yahuar Kart II · Ibarra</title><style>*{margin:0}body{background:#0c151e;color:#ffcb80;overflow:hidden;font:700 16px system-ui}canvas{width:100vw;height:100vh;display:block;outline:0}p{position:fixed;top:45%;width:100%;text-align:center;letter-spacing:3px}</style><canvas id="game" tabindex=0></canvas><p id="loading">YAHUAR KART II　 /　 CARGANDO IBARRA</p><script>
const store=DATA;
const raw=async key=>new Response(new Blob([Uint8Array.from(atob(store[key]),v=>v.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
async function boot(){
 const files={};
 for(const key of Object.keys(store)){files['index.'+key]=await raw(key);delete store[key]}
 const old=window.fetch.bind(window);
 window.fetch=(url,...args)=>files[url]?Promise.resolve(new Response(files[url],{headers:{'Content-Type':String(url).endsWith('wasm')?'application/wasm':'application/octet-stream'}})):old(url,...args);
 const worklet=key=>'data:text/javascript;base64,'+btoa(String.fromCharCode(...new Uint8Array(files['index.'+key])));
 const text=new TextDecoder().decode(files['index.js']).replaceAll('"serviceWorker"in navigator','false').replace('`${loadPath}.audio.worklet.js`',JSON.stringify(worklet('audio.worklet.js'))).replace('`${loadPath}.audio.position.worklet.js`',JSON.stringify(worklet('audio.position.worklet.js')));
 const s=document.createElement('script');s.textContent=text;document.body.append(s);
 const canvas=document.querySelector('canvas');const engine=new Engine({executable:'index',mainPack:'index.pck',canvas,canvasResizePolicy:2,focusCanvas:true});
 await engine.startGame();document.querySelector('p').remove();canvas.focus();
}
boot().catch(e=>{document.querySelector('p').textContent='Error al iniciar · '+e;console.error(e)});
</script></html>'''
(root/'Yahuar-Kart-II.html').write_text(html.replace('DATA',json.dumps({k:data(k) for k in ['wasm','pck','js','audio.worklet.js','audio.position.worklet.js']})))
from html import escape
licenses=(root/'Godot-Licenses.txt').read_text()+'\n'+Path('LICENSE').read_text()
with (root/'Yahuar-Kart-II.html').open('a') as fp:
    fp.write('<pre hidden>'+escape(licenses)+'</pre>')
