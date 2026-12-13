"""Спутник: векторная марионетка с визором, антеннами и магнитными захватами."""
import math,io
import resvg_py
from PIL import Image
from math import sin,cos,pi

PAINT="""
<defs>
 <radialGradient id="ceramic" cx=".34" cy=".2" r=".82">
  <stop stop-color="white"/><stop offset=".5" stop-color="#edf5ff"/>
  <stop offset=".78" stop-color="#b2cadf"/><stop offset=".95" stop-color="#738da5"/><stop offset="1" stop-color="#e3f6ff"/>
 </radialGradient>
 <linearGradient id="orange" x2=".25" y2="1">
  <stop stop-color="#ffce79"/><stop offset=".42" stop-color="#ff6222"/><stop offset="1" stop-color="#992c13"/>
 </linearGradient>
 <linearGradient id="visor" x2=".35" y2=".96">
  <stop stop-color="#38577a"/><stop offset=".42" stop-color="#102943"/><stop offset=".8" stop-color="#061222"/><stop offset="1" stop-color="#174165"/>
 </linearGradient>
 <linearGradient id="blue" x2="0" y2="1">
  <stop stop-color="white"/><stop offset=".62" stop-color="#77e8ff"/><stop offset="1" stop-color="#25b8ff"/>
 </linearGradient>
</defs>"""
def claw(side,wave):
    x=119+side*96
    angle=side*(18+wave*66)
    return f"""<g transform="translate({x} {183-47*wave}) rotate({angle})">
      <rect x="-14" y="-13" width="29" height="39" rx="13" fill="url(#ceramic)" stroke="#263b50" stroke-width="2"/>
      <rect x="-13" y="-3" width="26" height="7" rx="3" fill="url(#orange)"/>
      <path d="M-7 23 Q-12 38 -4 39 M6 23 Q13 35 5 39" stroke="#91adbd" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>"""
def sprite(t,mode,level):
    bob=7*sin(t*2.8)
    wink=max(.085,min(1,abs((t+.93)%3.46-1.74)*8.8))
    look=6*sin(t*1.33)
    nod=4*sin(t*2.36)+.65*level
    wave=.58+.42*sin(t*6) if mode in (0,5) else .65+.1*sin(t*2)
    blink=13*wink
    mouth=''
    if level==0:
        mouth='<path d="M106 120 Q120 131 134 120" stroke="#82faff" stroke-width="4" fill="none" stroke-linecap="round"/>'
    else:
        for j in range(-4,5):
            h=1+level*(.35+sin(t*24+j*.95)**2)*(1-abs(j)*.14)
            mouth+=f'<rect x="{118+5*j}" y="{120-h}" width="3" height="{h*2}" rx="1.5" fill="#99faff"/>'
    eyes=''.join(f'<ellipse cx="{x+look}" cy="93" rx="8" ry="{blink}" fill="url(#blue)"/>' for x in (88,152))
    markup=f"""<svg xmlns="http://www.w3.org/2000/svg" width="480" height="540" viewBox="-10 -6 260 294">{PAINT}
    <g transform="translate(0 {bob})">
      <ellipse cx="120" cy="259" rx="{37+6*sin(t*4)}" ry="6" fill="none" stroke="#4ec5ff" opacity=".67" stroke-width="2"/>
      <path d="M107 220 Q120 {275+8*cos(t*9)} 133 220Z" fill="url(#blue)" opacity=".84"/>
      <rect x="94" y="208" width="52" height="23" rx="11" fill="#1c3f61"/>
      <path d="M68 163 Q120 134 172 163 L158 211 Q120 238 82 211 Z" fill="url(#ceramic)" stroke="#35495a" stroke-width="2"/>
      <ellipse cx="120" cy="190" rx="21" ry="20" fill="#183d58" stroke="white" stroke-width="2"/>
      <ellipse cx="120" cy="190" rx="17" ry="6" stroke="#ff8342" stroke-width="2" fill="none" transform="rotate(-32 120 190)"/>
      <circle cx="120" cy="190" r="8" fill="url(#blue)"/>
      {claw(-1,.14+.12*sin(t*2.8))}{claw(1,wave)}
      <g transform="rotate({nod} 120 128)">
       <path d="M66 52 L50 20" stroke="#7599ae" stroke-width="6"/>
       <circle cx="50" cy="19" r="9" fill="url(#orange)"/>
       <rect x="16" y="68" width="208" height="60" rx="25" fill="url(#orange)" stroke="#743225" stroke-width="2"/>
       <rect x="28" y="27" width="184" height="136" rx="67" fill="url(#ceramic)" stroke="#3e5b76" stroke-width="2"/>
       <rect x="40" y="49" width="160" height="98" rx="47" fill="url(#visor)" stroke="#4e677d" stroke-width="4"/>
       <path d="M53 86 Q66 51 128 57 C119 79 72 75 53 86" fill="#fff" opacity=".14"/>
       <path d="M90 37 L150 37" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
       <path d="M108 37 L132 37" stroke="#ff642c" stroke-width="5" stroke-linecap="round"/>
       {eyes}{mouth}
       <path d="M66 111h10 M163 111h10" stroke="#fe753b" stroke-linecap="round" stroke-width="3"/>
      </g>
    </g></svg>"""
    return Image.open(io.BytesIO(resvg_py.svg_to_bytes(svg_string=markup,skip_system_fonts=True))).convert('RGBA')
if __name__=='__main__':
    from pathlib import Path
    sprite(1.2,1,0).save(Path(__file__).with_name('sputnik.png'))
