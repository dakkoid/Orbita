from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
import base64,io,qrcode,zxingcpp
r=Path(__file__).resolve().parent
site=r.parent
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(site)))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 p.route('**/print.html',lambda route:route.fulfill(path=r/'print.html',content_type='text/html'))
 p.goto(f'http://127.0.0.1:{server.server_port}/print.html')
 p.wait_for_function('window.done===true',timeout=20000)
 data=p.evaluate("document.querySelector('#print').toDataURL().split(',')[1]")
 b.close()
server.shutdown()
im=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
url='https://dakkoid.github.io/Orbita/'
qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_Q,box_size=16,border=4)
qr.add_data(url);qr.make(fit=True)
code=qr.make_image(fill_color='#061629',back_color='white').convert('RGB')
im.paste(code,(3280-code.width,4420-code.height//2))
im.save(site/'assets/orbita-a3.png',dpi=(300,300))
im.resize((1060,1499),Image.Resampling.LANCZOS).save(site/'assets/poster.webp',quality=93)

for v in [im,Image.open(site/'assets/poster.webp'),im.resize((640,905))]:
 result=zxingcpp.read_barcode(v)
 print(v.size,result.text if result else 'fail')
 assert result and result.text==url
