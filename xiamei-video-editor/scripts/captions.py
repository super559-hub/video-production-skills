"""Compile bilingual final-timeline TSV to ASS and SRT."""
from pathlib import Path
import sys, math
def stamp(n,srt=False):
    h,m=divmod(n,360000)
    m,s=divmod(m,6000)
    ss,cs=divmod(s,100)
    return f'{h:02}:{m:02}:{ss:02},{cs:02}0' if srt else f'{h}:{m:02}:{ss:02}.{cs:02}'
def build(src,dest):
    base=(Path(__file__).resolve().parents[1]/'assets/style.ass').read_text()
    out=[];last=0
    for i,line in enumerate(Path(src).read_text(encoding='utf-8-sig').splitlines(),1):
        a,b,z,e=line.split('\t')
        a,b=round(float(a)*100),round(float(b)*100)
        if a<last or b<=a or z.count('*')%2 or '**' in z or not z.strip() or not e.strip() or any(c in z+e for c in '{}\\'):
            raise ValueError(f'检查第 {i} 条的时间、标记或空行')
        last=b
        if len(z.replace('*',''))>11 or len(e)>41 or b-a<55:
            print('复核字宽或停留时间',i)
        zh=''.join((r'{\1c&HE6EE70&}'+part+r'{\1c&HFAFDFF&}') if j%2 else part for j,part in enumerate(z.split('*')))
        for layer,(sty,val) in enumerate([('Z',zh),('E',e)]):
            base+=f'Dialogue: {layer},{stamp(a)},{stamp(b)},{sty},,0,0,0,,'+r'{\blur0.65}'+val+'\n'
        out.append(f'{i}\n{stamp(a,True)} --> {stamp(b,True)}\n'+z.replace('*','')+'\n'+e+'\n')
    if not out:raise ValueError('空字幕')
    d=Path(dest);d.mkdir(exist_ok=True,parents=True)
    (d/'bilingual.ass').write_text(base,encoding='utf-8')
    (d/'bilingual.srt').write_text('\n'.join(out),encoding='utf-8')
if __name__=='__main__':build(*sys.argv[1:])
