const fs=require('node:fs'),{once}=require('node:events'),{Resvg}=require('@resvg/resvg-js'),{actor,g,format}=require('./rig.cjs')
const c=JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/chapters.json','utf8'))
const {duration,fps,chapters}=c,N=chapters.length,frames=Math.round(duration*fps)
if(!(fps>0&&fps<=120&&duration>0&&frames>=N&&N>=1&&N<=8&&chapters[0][0]===0&&chapters.every(([t,s],i)=>Number.isFinite(t)&&t<duration&&(!i||t>chapters[i-1][0])&&s&&[...s].length<=6)))throw Error('请检查时长和章节，首章从 0 秒开始，按秒递增，最多 8 章，每章 1–6 字')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const font=esc(c.font||({darwin:'PingFang SC',win32:'Microsoft YaHei'}[process.platform]||'Noto Sans CJK SC'))
const rect=(x,w,color)=>'<rect x="'+x+'" y="132" width="'+w+'" height="7" rx="3.5" fill="'+color+'"/>'
function frame(n){
 const time=n/fps,i=chapters.findLastIndex(a=>a[0]<=time),t0=chapters[i][0],t1=chapters[i+1]?.[0]??duration
 const v=n===frames-1?1:(time-t0)/(t1-t0),step=936/N,x=72+step*(i+v),rx=x+(i===0?34*(1-v)**2:0)-(i===N-1?34*v*v:0)
 const f=time*30,d=Math.min(...chapters.slice(1).map(a=>Math.abs(a[0]*30-f))),e=Math.max(0,Math.min(1,(42-d)/12)),jump=Math.max(0,1-d*d/100)
 const body=actor(1,Math.PI*2*f/26,e,Math.max(0,1-Math.abs(f%108-55)/3),0,0,1,true).replace('МГУ',()=>esc(c.shirt??'')).replace('1 7 5 5',()=>esc(c.year??''))
 let svg=''
 for(let k=0;k<N;k++){
  const sx=72+k*step+3,w=step-6,s=chapters[k][1],size=Math.min(30,(w-3)/[...s].length)
  svg+=rect(sx,w,'#a1adbf')+rect(sx,Math.min(w,Math.max(0,x-sx)),'#fff1ba')
  svg+='<text x="'+(sx+w/2)+'" y="176" font-family="'+font+'" text-anchor="middle" font-size="'+size+'" font-weight="700" stroke="#101839" stroke-width="3" paint-order="stroke" fill="'+(i===k?'#fff1ba':'#fff')+'">'+esc(s)+'</text>'
 }
 svg+='<circle cx="'+x+'" cy="135.5" r="6" fill="#fff1ba" stroke="white" stroke-width="2"/>'+g('translate('+(rx+45)+' '+(131-441*.19-jump*5)+') scale(-.19 .19)',body)
 return new Resvg(format(svg,'0 0 1080 200'),{font:{loadSystemFonts:true,fontFiles:c.fontFile?[c.fontFile]:[]}}).render().asPng()
}
async function main(){
 if(process.argv[3])return fs.writeFileSync(process.argv[3],frame(Math.max(0,Math.min(frames-1,Math.round(Number(process.argv[4]||0)*fps)))))
 for(let i=0;i<frames;i++)if(!process.stdout.write(frame(i)))await once(process.stdout,'drain')
}
main().catch(e=>{console.error(e);process.exitCode=1})
