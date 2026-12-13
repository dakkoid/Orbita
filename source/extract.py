from pathlib import Path
import base64,json,math,sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
r=Path(__file__).resolve().parent
site=r.parent
(r/'frames').mkdir(exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(site)))
Thread(target=server.serve_forever,daemon=True).start()
lines=json.loads((r/'timing.json').read_text('utf8'))
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',args=['--use-gl=angle','--use-angle=d3d11','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':720,'height':900})
 page.on('pageerror',lambda e:print(e,flush=True))
 page.route('**/studio.html',lambda route:route.fulfill(path=r/'studio.html',content_type='text/html'))
 page.goto(f'http://127.0.0.1:{server.server_port}/studio.html',wait_until='networkidle')
 page.wait_for_function("typeof window.shot==='function'",timeout=10000)

 records=page.evaluate("""async()=>{
 const mod=await import('/watch.js');
 const c=document.createElement('canvas');c.style.cssText='width:500px;height:500px';document.body.append(c);
 const watch=mod.createWatch(c,true);watch.draw({now:new Date(2026,4,12,10,24)},0);
 const items=[];
 for(const [index,group] of [watch.object,watch.old].entries()){
 group.position.set(0,0,0);group.rotation.set(0,0,0);group.scale.setScalar(1);group.updateMatrixWorld(true);
 group.traverse(obj=>{
 if(!obj.isMesh)return;
 const g=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
 items.push({index,position:Array.from(g.attributes.position.array),uv:Array.from(g.attributes.uv.array),tri:Array.from(g.index?.array||[]),color:obj.material.color?.toArray()||[.34,.65,.88],glass:!!obj.material.isShaderMaterial,map:obj.material.map?.image?.toDataURL()||''});
 });
 }
 return items
 }""")
 for obj in records:
  if obj['map']:
   name=str(obj['index'])+'-face.png';(r/name).write_bytes(base64.b64decode(obj['map'].split(',')[1]));obj['map']=name
 (r/'geometry.json').write_text(json.dumps(records))
 b.close()
server.shutdown()
