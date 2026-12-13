from pathlib import Path
import os, json, wave, inspect
import numpy as np
import torch
w=Path(__file__).resolve().parent
assert torch.cuda.is_available(), 'CUDA unavailable'
print(torch.cuda.get_device_name(0),flush=True)
torch.manual_seed(220)
model=torch.package.PackageImporter(str(w/'v5_ru.pt')).load_pickle('tts_models','model')
model.to(torch.device('cuda'))
print(inspect.signature(model.apply_tts),flush=True)
texts=['Когда-то, чтобы узнать время, мы доставали часы из кармана.', 'Теперь на запястье целый мир. Это Орбита.', 'В незнакомом городе часы помогут заговорить на другом языке.', 'В горах покажут, когда ждать дождя.', 'На подъёме можно проверить пульс и перевести дыхание.', 'Одно движение, и на экране уже планы на вечер.', 'Гибкий экран повторяет изгиб руки. Часы заряжаются от солнца и движения.', 'Орбита. Одно время. Разные возможности.']
timing=[]; result=[]
for i,line in enumerate(texts):
    with torch.inference_mode():
        wave_data=model.apply_tts(text=line, speaker='kseniya',sample_rate=48000,put_accent=True,put_yo=True).detach().float().cpu().numpy().reshape(-1)
    nz=np.flatnonzero(abs(wave_data)>.003)
    assert len(nz)
    clip=wave_data[max(0,nz[0]-1600):min(len(wave_data),nz[-1]+3200)].copy()
    clip[:160]*=np.linspace(0,1,160);clip[-480:]*=np.linspace(1,0,480)
    pause=.30 if i<len(texts)-1 else .90
    segment=np.concatenate((np.zeros(8000 if i==0 else 0),clip,np.zeros(round(48000*pause))))
    print(i,round(len(segment)/48000,2),flush=True)
    timing.append((line,len(segment)/48000));result.append(segment)
samples=np.concatenate(result)
samples*=.91/max(abs(samples))
with wave.open(str(w/'narration.wav'),'wb') as out:
    out.setparams((1,2,48000,0,'NONE',''));out.writeframes((samples*32767).astype('<i2').tobytes())
(w/'timing.json').write_text(json.dumps(timing,ensure_ascii=False),encoding='utf8')

