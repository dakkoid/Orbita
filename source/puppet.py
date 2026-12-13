import io, math
from functools import lru_cache
from PIL import Image
import resvg_py
# All joints use the same co-ordinates as the illustrator's 240 x 350 model sheet.
def path(d, fill, stroke=None, width=1.4):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke or "none"}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>'
def ell(cx,cy,rx,ry,fill):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}"/>'
def group(content,transform=''):
    return f'<g transform="{transform}">{content}</g>'
line='#382832'; skin='#ffd6bb'; shade='#e9a98a'; hair='#694735'; dress='#393238'
defs="""<defs><linearGradient id="hair" x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#8f6550"/><stop offset=".35" stop-color="#a47754"/><stop offset=".68" stop-color="#73513d"/><stop offset="1" stop-color="#4a3531"/></linearGradient><linearGradient id="cloth" x2=".85" y2="1"><stop stop-color="#4383bf"/><stop offset=".62" stop-color="#31588b"/><stop offset="1" stop-color="#142e56"/></linearGradient></defs>"""
def arm(side,angle,bend,gesture):
    # A hand with curled fingers or an extended index finger.
    sleeve=path('M -7 -2 Q -1 -8 8 -1 L 10 18 Q 1 23 -9 18 Z',dress,line,2)
    upper=path('M -6 10 Q 0 7 6 11 L 6 29 Q 0 35 -5 28 Z',skin,line,1.6)
    fore=path('M -5 -2 Q 0 -6 5 -2 L 5 20 Q 0 26 -5 20 Z',skin,line,1.6)
    if gesture=='point':
        hand=path('M -5 16 Q -10 19 -7 24 L -4 29 Q 0 32 3 30 L 5 27 L 10 37 Q 12 39 14 37 L 8 22 Q 5 17 1 17 Z',skin,line,1.45)
    else:
        hand=path('M -4 15 Q -7 14 -9 18 L -11 22 Q -13 25 -11 26 Q -10 27 -7 24 L -4 29 Q -2 32 0 31 L 4 30 Q 8 28 7 24 L 5 18 Z',skin,line,1.45)
    fingers=path('M -2 26 l 2 4 m 1 -6 l 3 4','none','#cf947e',.9)
    return group(upper+sleeve+group(fore+hand+fingers,f'translate(0 28) rotate({bend})'),f'translate({97 if side<0 else 146} 199) scale({side} 1) rotate({angle})')
def eye(x,b,look):
    if b<.18:return path('M -12 0 Q 0 9 13 -1','none',line,2.8)
    e=path('M -13 -2 Q -7 -15 4 -13 Q 11 -12 13 -5 Q 15 5 8 10 Q -2 17 -10 8 Q -13 5 -13 -2 Z','#fff6e8')
    e+=ell(1+look,-1,8.2,11.3,'#604235')+ell(1+look,-1,5.3,8.9,'#342b2e')+ell(1+look,5.7,4.5,2.8,'#a67b4c')+ell(-1.6+look,-6,2.7,3.2,'#fffcef')+ell(4.1+look,1,1.4,1.5,'#fffcef')
    e+=path('M -14 -1 Q -9 -15 2 -15 Q 9 -16 15 -7 M -12 -5 l -3 -4','none',line,2.7)
    return group(e,f'scale(1 {b})')
def head(blink,mouth,look,nod):
    h=path('M 62 112 Q 53 57 96 44 Q 136 28 164 54 Q 195 76 179 140 Q 172 154 165 158 L 164 130 L 72 130 L 73 158 Q 60 158 60 147 Z','url(#hair)',line,2.7)
    h+=ell(71,133,9,14,skin)+ell(167,133,9,14,skin)
    h+=path('M 73 109 Q 72 66 117 62 Q 159 62 169 98 L 166 133 Q 165 154 145 169 Q 129 181 117 179 Q 91 175 77 154 Q 70 143 73 109 Z',skin,line,2.05)
    h+=path('M 77 145 Q 86 167 111 174 Q 127 179 146 165 Q 126 185 106 176 Q 83 170 77 145',shade)
    h+=ell(85.5,144,8.4,3.5,'#efa99a')+ell(149,144,8.4,3.5,'#efa99a')
    for i in range(3):
        h+=path(f'M {80+i*3} 141.7 l -1.5 3 m {66} -3 l -1.5 3','none','#e79788',.85)
    h+=group(eye(0,blink,look),'translate(95 128)')+group(eye(0,blink,look),'translate(140 128)')
    h+=path('M 83 106 Q 93 99 101 102 M 132 103 Q 144 98 151 106','none','#805843',2.9)
    h+=path('M 119 138 q -3 5 -1 6 q 2 2 4 0','none','#cb8977',1.3)
    h+=path('M 121 143 q 4 2 3 5 q -2 2 -4 0','none','#8c7867',1.25)
    h+=path('M 122 145 q 2 2 1 3','none','#fff3df',.85)
    if mouth==0: h+=path('M 111 154 Q 117 160 124 153','none','#943f4d',2.3)
    else:
        w=3+mouth*.83; height=1+mouth*.72
        h+=path(f'M {118-w} 154 Q 118 {155-mouth*.34} {118+w} 153 Q 120 {154+height*2.1} {118-w} 154','#85414b','#823f47',1.3)
        if mouth>=3:h+=path(f'M {117-w*.32} {155+height*.62} Q 119 {154+height*.25} {120+w*.25} {154+height*.56} Q 119 {156+height} {117-w*.32} {155+height*.62}','#df8890')
    # Parting, swept bangs, fly-away locks and light caught along individual strands.
    h+=path('M 117 57 Q 115 86 88 102 Q 69 116 70 147 Q 66 176 78 187 Q 56 179 59 143 L 59 110 Q 55 76 76 57 Q 91 43 108 44 Q 116 43 120 49 Q 144 37 165 59 Q 185 77 179 119 Q 172 151 178 172 Q 183 187 180 193 Q 165 187 161 170 Q 157 151 163 128 Q 171 101 151 91 Q 127 81 117 57 Z','url(#hair)',line,2.1)
    h+=path('M 114 54 Q 112 74 91 89 Q 68 106 65 130 M 122 53 Q 138 71 156 82 Q 176 96 169 120','none','#c69870',2.2)
    h+=path('M 95 52 Q 68 65 64 94 M 106 55 Q 98 73 85 80 M 142 53 Q 169 64 173 86 M 63 146 Q 61 172 69 179 M 168 142 Q 164 166 174 180','none','#b78966',1.1)
    h+=path('M 67 143 q -3 10 3 13 q 5 1 7 -6 M 165 143 q 5 7 1 12 q -4 4 -7 0','none','#c1a370',2.1)
    h+=path('M 153 80 l 11 -6 m -8 10 l 11 -6','none','#d9aa77',2.5)
    return group(h,f'rotate({nod} 120 176)')
def sprite(t,mode,level):
    st=math.sin(t*1.5); bob=1.15*math.sin(t*2.1); phase=t%3.13
    blink=max(.06,min(1,abs(phase-1.43)/.12))
    right=[(-37,-43),(-48,-60),(-28,-41),(-57,-58),(-48,-81),(-59,-68)][mode]
    left=[(-14,9),(-6,-15),(-28,-10),(-12,4),(-13,0),(-20,-22)][mode]
    torso=path('M 99 186 Q 120 178 141 186 Q 155 191 153 208 L 148 236 L 154 266 L 86 266 L 92 235 L 89 207 Q 88 194 99 186 Z',dress,line,2.1)
    torso+=path('M 113 175 L 112 187 Q 121 198 129 187 L 128 176 Z',skin,line,1.45)
    torso+=path('M 102 187 l 6 -2 7 22 -7 2 Z M 135 185 l 6 3 -6 22 -6 -2 Z','#629dc9',line,1.4)
    torso+=path('M 105 202 Q 119 207 135 202 L 139 226 Q 148 240 153 267 Q 119 276 86 266 Q 89 246 100 226 Z','url(#cloth)',line,2)
    torso+=path('M 99 232 Q 121 237 144 231 M 90 261 Q 120 269 148 260','none','#e2a183',1.25)
    torso+=path('M 106 239 Q 120 243 134 239 L 132 249 Q 125 258 110 250 Z','#a74954','#6f2d3e',1.4)
    torso+=path('M 110 243 q 10 3 20 0','none','#d7897c',.85)+ell(108,208,1.7,1.7,'#e5bc82')+ell(132,208,1.7,1.7,'#e5bc82')
    torso+=path('M 140 230 q 11 -8 15 -4 q 3 4 -7 8 q 9 0 9 5 q -3 5 -14 -6 l 7 15 -4 2 -6 -16 Z','#ab4c55','#713344',1.35)
    legs=path('M 96 260 L 114 264 L 110 294 Q 103 299 96 292 Z M 126 265 L 144 260 L 141 292 Q 132 299 127 291 Z',skin,line,1.8)
    legs+=path('M 95 281 L 112 283 L 111 298 L 94 298 Z M 127 283 L 143 280 L 145 295 L 128 299 Z','#f7e8c9',line,1.4)
    legs+=path('M 94 293 Q 102 298 110 292 L 113 303 Q 108 312 83 308 Q 78 302 87 298 Z M 128 293 Q 136 297 142 291 Q 149 294 155 299 Q 160 308 146 309 L 128 305 Z','#594047',line,1.9)
    legs+=path('M 84 306 Q 99 309 110 304 M 130 304 Q 146 309 154 304','none','#b38c72',1.3)
    beneath=path('M 77 133 Q 66 163 69 181 Q 73 197 65 212 Q 85 223 98 208 L 148 214 Q 166 221 178 206 Q 167 182 176 156 L 165 134 Z','#6a4a3b',line,2)
    upper=torso+arm(-1,left[0]+st*4,left[1]+st*5,'open')+arm(1,right[0]+st*5,right[1]+math.sin(t*2.5)*10,'point' if mode in (1,2,3) else 'open')+head(blink,level,math.sin(t*.8)*1.3,st*1.8+(level*.12))
    markup=f'<svg xmlns="http://www.w3.org/2000/svg" width="210" height="310" viewBox="36 30 184 294">{defs}{beneath}{legs}{group(upper,f"translate(0 {bob:.2f})")}</svg>'
    return Image.open(io.BytesIO(resvg_py.svg_to_bytes(svg_string=markup,skip_system_fonts=True))).convert('RGBA')



