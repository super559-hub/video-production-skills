"""Render a three-line 3:4 title on clean portrait footage with FFmpeg."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

_, src, sec, font, out, hot, *titles = sys.argv
if len(titles) != 3 or hot not in ('1','2','3'):
    raise ValueError('需要三行标题和重点行序号')
if any(not t.strip() or len(t)>9 or '\n' in t for t in titles):
    raise ValueError('请调整断行，每行 1 到 9 字，避免缩小字号')
if Path(src).name in {'board.mp4','pane.mp4','final.mp4'}:
    raise ValueError('请传入无字幕无画板的人物原片或 master.mp4')
filters = ['scale=1080:1440:force_original_aspect_ratio=increase',
           'crop=1080:1440:(iw-1080)/2:0','setsar=1','format=gbrp']
for v in range(0,600,3):
    alpha=.96*(1-v/600)**.64
    filters.append(f'drawbox=x=0:y={v}:w=1080:h=3:color=0x070F13@{alpha:.5f}:t=fill')
with tempfile.TemporaryDirectory() as d:
    Path(d,'title.otf').symlink_to(Path(font).resolve(strict=True))
    y=43
    for j,title in enumerate(titles,1):
        size=min(980//len(title),136 if j==int(hot) else 114)
        col='0x70EEE6' if j==int(hot) else '0xFBFCF9'
        Path(d,str(j)).write_text(title,encoding='utf-8')
        filters.append(f'drawtext=fontfile=title.otf:textfile={j}:expansion=none:x=48:y={y}:fontsize={size}:fontcolor={col}:shadowcolor=0x050C10:shadowx=4:shadowy=5:borderw=1:bordercolor=0x13262C')
        y+=size+10
    subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-v','error','-n','-ss',str(float(sec)),'-i',str(Path(src).resolve(strict=True)),'-vf',','.join(filters),'-frames:v','1',str(Path(out).resolve())],check=True,cwd=d)
    if not Path(out).is_file():raise ValueError('未取到画面，检查时间')
