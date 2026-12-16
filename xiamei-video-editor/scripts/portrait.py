"""Build the motion base from graded, paced 1080x1920 30 fps master."""
import subprocess,sys,os
_,src,dst,start,x=sys.argv
t=float(start);offset=int(x)
if not (t>=0 and 0<=offset<=234):raise ValueError('入场时间或构图偏移越界')
p=f'pow(sin(PI/2*clip((t-{t})/0.52,0,1)),2)'
q=p.replace('(t-','(it-')
shade=','.join(f'drawbox=x=0:y={1680+4*j}:w=iw:h=4:color=black@{(j/59)**2:.4f}:t=fill' for j in range(60))
vf=f"[0:v]fps=30,setsar=1,{shade},pad=1530:2720:0:0,zoompan=z='1.416666667-0.236111111*({q})':x='{offset}*({q})':y=0:d=1:s=1080x1920:fps=30[pic];color=c=0x090f13:s=600x1920:r=30:d=0.034,format=yuva420p,geq=lum='lum(X,Y)':cb='cb(X,Y)':cr='cr(X,Y)':a='255*pow(sin(PI/2*clip(X/260,0,1)),2)',loop=loop=-1:size=1:start=0,setpts=N/(30*TB)[blk];[pic][blk]overlay=x='1080-600*({p})':y=0:shortest=1[v]"
subprocess.run([os.getenv('FFMPEG','ffmpeg'),'-n','-loglevel','error','-i',src,'-filter_complex',vf,'-map','[v]','-map','0:a:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-c:a','copy',dst],check=True)
