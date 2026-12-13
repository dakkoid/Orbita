from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont,ImageFilter
import math,json,wave,subprocess,os
import numpy as np
from puppet import sprite
r=Path(__file__).resolve().parent
a=r.parent/'assets'
ff=os.environ.get('FFMPEG','ffmpeg')
lines=json.loads((r/'timing.json').read_text('utf8'))
ends=np.cumsum([d for _,d in lines])
with wave.open(str(r/'narration.wav')) as w:
 hz=w.getframerate();voice=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
audio=voice*.88
def note(start,length,freq,vol,drop=2):
 i=int(start*hz);t=np.arange(min(int(hz*length),len(audio)-i))/hz
 audio[i:i+len(t)]+=vol*np.sin(2*np.pi*t*freq)*(1-np.exp(-80*t))*np.exp(-drop*t)*np.minimum(1,(length-t)*8)
for i in range(8):
 for f in ([146.83,220,293.66,369.99],[123.47,185,246.94,293.66],[98,146.83,196,246.94],[110,164.81,220,329.63])[i%4]:
  note(4.8*i,5.2,f,.014,.45)
for i in range(8):note(i*.49,.08,1180 if i%2 else 880,.045,54)
for j,start in enumerate(ends[:-1]):
 note(start+.08,1.2,[587,740,880,659,740,880,1174][j],.032,4)
for k,f in enumerate([440,587.33,740,1174.66]):note(ends[-1]-2.1+k*.23,1.4,f,.043,2.6)
with wave.open(str(r/'mix.wav'),'wb') as w:
 w.setparams((1,2,hz,0,'NONE',''));w.writeframes((audio.clip(-.99,.99)*32767).astype('<i2').tobytes())
def font(sz,bold=False):return ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib.ttf' if bold else 'segoeui.ttf'),sz)
titles=['Спутник','Орбита','Переводчик','Погода в горах','Пульс','Планы на день','Энергия движения','Орбита']
backgrounds=[]
for i,key in enumerate(['alps','alps','valley','trail','climb','camp','summit','alps']):
 bg=ImageOps.fit(Image.open(a/(key+'.webp')).convert('RGB'),(850,1430))

 bg=Image.blend(bg,Image.new('RGB',bg.size,'#06182b'),.34)
 backgrounds.append(bg)
cmd=[str(ff),'-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-r','24','-i','-','-i',str(r/'mix.wav'),'-c:v','h264_nvenc','-preset','p5','-cq','19','-b:v','3500k','-pix_fmt','yuv420p','-af','loudnorm=I=-16:TP=-1.6:LRA=8','-ar','48000','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',str(a/'orbita.mp4')]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
mask=Image.fromarray(np.uint8(np.interp(np.arange(1280),[0,180,780,960,1280],[130,20,0,220,249]))[:,None]).resize((720,1280))
for n in range(math.ceil(24*ends[-1])):
 t=n/24;i=int(np.searchsorted(ends,t,side='right'));line,dur=lines[i];u=1-(ends[i]-t)/dur
 x=round(90*u);im=backgrounds[i].crop((x,75,x+720,1355));im.paste('#031024',(0,0,720,1280),mask)
 face=Image.open(r/'frames'/f'{n:04}.png')
 if i:im.paste(face,(0,53),face)
 d=ImageDraw.Draw(im)
 d.text((360,54),'О   Р   Б   И   Т   А',font=font(22,True),anchor='mm',fill='#eaf8ff')
 d.text((360,126),titles[i],font=font(54,True),anchor='mm',fill='white')
 if i==7:d.text((360,840),'Одно время. Разные возможности.',anchor='mm',font=font(32),fill='#baeaff')

 words=[''];f=font(33)
 wide=i in (0,7)
 for word in line.split():
  if d.textlength((words[-1]+' '+word).strip(),font=f)>(603 if wide else 406):words.append(word)
  else:words[-1]=(words[-1]+' '+word).strip()
 sample=voice[n*2000:(n+1)*2000]
 level=min(7,max(0,round((np.sqrt(np.mean(sample**2))-.007)*56)))
 avatar=sprite(t,[0,1,3,2,4,1,2,5][i],level)
 if i==0:
  size=455+int(54*math.sin(u*math.pi))
  host=avatar.resize((size,round(size*1.13)),Image.Resampling.LANCZOS)
  im.paste(host,((720-size)//2,236),host)
 elif i!=7:
  host=avatar.resize((237,268),Image.Resampling.LANCZOS)
  im.paste(host,(0,943),host)
 if i!=7:
  d.multiline_text((360 if wide else 251,1064),chr(10).join(words),font=f,fill='white',spacing=11,anchor='mm' if wide else 'lm',align='center' if wide else 'left')
 else:
  host=avatar.resize((210,237),Image.Resampling.LANCZOS)
  im.paste(host,(255,938),host)
 if n==141:im.save(a/'cover.jpg',quality=94)
 if n in (25,141,365,739):im.resize((180,320)).save(r/f'proof{n}.jpg')
 proc.stdin.write(im.tobytes())
proc.stdin.close();assert proc.wait()==0
