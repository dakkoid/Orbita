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
 def save(i,u,t,name):
  data=page.evaluate('args=>shot(...args)',[i,u,t])
  (r/name).write_bytes(base64.b64decode(data))
 if 'check' in sys.argv:
  save(7,.42,2,'test.png');save(0,.64,2,'test2.png')
 else:
  start=0
  for i,(_,dur) in enumerate(lines):
   for n in range(math.ceil(start*24),math.ceil((start+dur)*24)):
    save(i,(n/24-start)/dur,n/24,f'frames/{n:04}.png')
   print(i,flush=True);start+=dur
 b.close()
server.shutdown()
