const fs=require("fs")
const K='#000000',C='#fdfaf2',B='#07109d',Y='#ffc970',W='#ffffff',p=(d,fill=C,w=5,s=K)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+w+'"/>',line=(d,w=5,s=K)=>p(d,'none',w,s),g=(trans,body)=>'<g transform="'+trans+'">'+body+'</g>',dot=(x,y,r,f=K,s='none',w=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+s+'" fill="'+f+'" stroke-width="'+w+'"/>',txt=(x,y,s,t,f=B,a='Arial Black',w=900,ex='')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+f+'" font-family="'+a+'" font-size="'+s+'" font-weight="'+w+'" '+ex+'>'+t+'</text>';
// Reference geometry follows the original 5-page character sheet, artboard one.
const ref=require('./anchors.json')
const cen=([x,y,r,b])=>[(x+r)/2,(y+b)/2]
const [nx,ny]=cen(ref.nose),[mx,my]=cen(ref.mouth)
const H=(ref.body[3]-ref.body[1])*2.05
const hs=H*.422/(ref.head[3]-ref.head[1]-7)
let wind=0,idea=0,A=0,E=0,kind=0,blink=0,turn=0;
function expression(){
 let eye=(key,mode)=>{
 let [x,y]=cen(ref[key]); if(kind===2){x-=4*E+idea*3;y+=9*E-7*idea} if(kind===3){x-=4*E;y-=3*E}
 const arc=mode?E:0;
 if(arc>.22){
 let u=7+5*arc,v=(mode===2?1:-1)*10*arc;
 return line(`M${x-u} ${y-v*.4} Q${x} ${y+1.35*v} ${x+u} ${y-v*.4}`,6.3)
 }
 return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(6.8+(kind===3?E*2:0)+idea*1.5)+'" ry="'+(6.8-blink*5.1+(kind===3?E*2:0)+idea*1.5)+'" fill="'+K+'"/>'
 }
 const smile=line(`M-16 3 Q1 ${6+E*6} 16 ${-4-E*6}`,7)
 let mouth=smile
 if(kind===1||kind===3)mouth=p(`M-16 -1 Q0 3 15 -7 Q12 ${7+32*E} -16 -1`,K,3.5)
 if(kind===2)mouth=line(`M-15 3 Q2 ${5-11*E+10*idea} 15 ${-4+9*E-6*idea}`,7)
 if((kind===3&&E>.1)||(kind===4&&E>.27))mouth='<ellipse rx="'+(kind===3?11:8)+'" ry="'+(kind===3?4+10*E:2+6*E)+'" fill="'+K+'"/>'
 let wink=kind===0||kind===1?1:kind===4?2:0;
 return eye('eye1',kind===0?0:wink)+eye('eye2',wink)+'<ellipse cx="'+nx+'" cy="'+ny+'" rx="14.5" ry="8" fill="'+K+'"/>'+g('translate('+mx+' '+my+')',mouth)
}
function legs(){
 // Each short leg has a separate hip, a curved shin and a single rounded paw.
 let draw=(q,isFar)=>{
  const s=Math.sin(q),c=Math.cos(q),back=Math.max(0,s),high=(1-c)/2;
  let x=239+(isFar?18:-18)+72*s,y=443-23*high-9*back+8*Math.abs(s)-6*Math.abs(s*s)
  let h=isFar?275:201,m=h+(x-h)*.55-8
  const ty=y-17
  const d=`M${h-42} 336 Q${m-43} ${ty-25} ${x-37} ${ty-7} C${x-36} ${ty+1} ${x-54} ${ty+14} ${x-33} ${ty+16} Q${x} ${ty+20} ${x+28} ${ty+13} Q${x+48} ${ty+7} ${x+40} ${ty-14} Q${m+43} ${ty-38} ${h+37} 332Z`
  return p(d)+line(`M${x-18} ${ty-2} l-6 10 M${x-9} ${ty+1} l-4 7`,4)
 }
 return draw(A+Math.PI,true)+draw(A,false)
}
const spark=(x,y,r)=>g('translate('+x+' '+y+') scale('+r+')',p('M0 -19 Q3 -2 16 0 Q3 2 0 19 Q-3 2 -16 0 Q-3 -2 0 -19Z',Y,2.5))
function accents(n,e){
 if(n===2)e=idea; if(e<.12)return ''
 if(n===0)return spark(65,135,e*.86)
 if(n===1)return g('translate(315 74) scale('+e+')',line('M3 5 L12 -18 M19 15 L40 1',6,B))
 if(n===2)return g('translate(83 90) scale('+(.96*e)+')',p('M-8 6 C-11 0 -20 -3 -20 -14 A20 20 0 1 1 20 -14 C20 -4 11 2 8 6Z',Y,4)+line('M-7 13 H7 M-4 20 H4 M0 -42 v-10 M-26 -33 l-7 -8 M26 -33 l7 -8',4))
 if(n===3)return g('translate(84 88) scale('+e+')',line('M-12 -24 V4 M-12 11 V19 M9 -20 L6 4 M5 11 L4 19',7,B))
 if(n===4)return g('translate('+(119-74*wind)+' '+(183-29*wind)+') scale('+(e*(.6+.56*wind))+')','<g opacity="'+Math.min(1,wind*4,(1-wind)*4)+'">'+p('M23 -2 Q1 -22 -9 -12 C-23 -24 -40 -8 -30 1 C-44 10 -21 26 -11 15 Q0 20 23 -2Z','#afd8ff',0)+dot(36,1,5,'#82bcff')+'</g>')
 return ''
}
function actor(n,phase,emotion,bl=0,flash=0,air=0,model=n,plain=false){
 wind=air;
 idea=flash;
 A=phase;E=emotion;kind=n;blink=bl
 const a0=Math.sin(A)
 turn=[-5,5,-12,9,6][n]*E+idea*8+1.8*Math.sin(A+.4)
 const bounce=-Math.pow(a0,2)*7 - (n===3?10*E:0)+(n===4?6*E:0)
 let body=art[model]() + (plain?"":accents(n,E))
 return g('translate(0 '+bounce+')',legs()+g('rotate('+(.9*Math.sin(A))+' 230 340)',body))
}

function face(x=125,y=48,a=0,glasses=false){
 let art=p('M597.5 115.5 C591 91 583 75 560 76 C543 76 534 90 529 114 Q526 132 505 137 C448 152 421 184 421.5 222 C421 281 473 314.5 551 314.5 C600 314.5 649 303 696.5 286 Q718 279 719.5 259 C725 207 730 129 711 93 C705 80 693 72 674 71 C646 69 631 93 627 126 Q613 105 597.5 115.5Z',C,0)
 art+=line('M627 126 C631 93 646 69 674 71 C693 72 705 80 711 93 C730 129 725 207 719.5 259 Q718 279 696.5 286 C649 303 600 314.5 551 314.5 C473 314.5 421 281 421.5 222 C421 184 448 152 505 137 Q526 132 529 114 C534 90 543 76 560 76 C583 75 591 91 597.5 115.5 C592 135 589 149 605 151 C627 155 652 140 658.5 118 M597 115 Q586 118 578 131 M559 110 Q554 122 554.5 132 M686 111 Q689 123 697 132',7)

 if(glasses)art+=dot(517,164,43,W,K,6)+dot(613,169,43,W,K,6)+line('M560 165 L570 166',6)
 art+=expression()
 return g('translate('+x+' '+y+') rotate('+(a+turn)+' 108 92) scale('+hs+') translate(-421 -71)',art)
}
const crest=(x,y,sc,f)=>g('translate('+x+' '+y+') scale('+sc+')',p('M-54 0 V-26 H-39 V-39 H-30 V-22 H-19 V-49 H-10 V-61 H-5 L0 -79 L5 -61 H10 V-49 H19 V-22 H30 V-39 H39 V-26 H54 V0Z',f,0)+line('M-64 0 H64',4,f)+line('M-9 -38 V-7 M0 -38 V-7 M9 -38 V-7 M-45 -18 V-6 M45 -18 V-6',4,f===C?B:C))
const hand=p('M159 236 Q140 264 126 251 C116 240 104 231 92 242 C77 256 86 280 104 297 Q141 331 183 283Z')
const tshirt=(fill=W)=>p('M188 190 C161 202 147 231 127 248 Q138 276 160 283 C151 308 143 342 152 360 Q215 388 338 359 Q354 300 327 229 Q321 196 285 183Z',fill)
const badge=(x,y,a,f=B,size=42)=>g('translate('+x+' '+y+') rotate('+a+')',txt(0,0,size,'МГУ',f))
const scarf=(color=B)=>p('M263 203 C335 155 359 214 403 185 Q423 173 420 193 C413 240 351 213 296 252Z',color)
const wear=(color=B)=>p('M171 204 C199 212 256 198 320 187 Q335 191 336 201 C282 228 256 250 217 258 Q189 267 180 243 Q172 228 171 204Z',color)
const first=()=>g('rotate('+(Math.sin(A)*17+E*24)+' 157 252)',hand)+tshirt()+line('M134 242 Q144 265 163 271 M152 350 Q223 373 338 348',7,B)+
 badge(222,313,0,B,43)+
 p('M314 251 C343 255 359 271 372 294 C385 317 361 334 340 324 Q318 315 301 304 L297 269Z')+p('M294 216 C318 208 344 232 359 259 L329 308 Q300 301 283 276',W)+line('M350 251 L320 301',7,B)+
 g('rotate('+(Math.sin(A*2+.6)*6)+' 312 204)',scarf())+wear()+g('translate(229 239) rotate(-14)',txt(0,0,10,'&amp;ZINOBEAR',W))+face(123,50,0)
const second=()=>
 p('M296 204 Q325 162 346 194 L361 229 L346 251 L313 231Z',Y)+p('M299 219 C335 184 384 199 392 244 L398 292 Q403 331 363 334 L301 326Z',Y)+line('M371 216 Q394 318 371 332',4)+p('M365 265 L396 261 Q404 263 404 281 L405 300 Q404 311 396 312 L369 314Z',Y,4)+line('M369 280 L403 278',4)+
 g('rotate('+(Math.sin(A)*16)+' 146 254)',p('M154 235 C112 251 127 222 93 230 C68 239 84 278 112 290 Q146 306 180 266Z'))+
 p('M173 196 Q139 205 119 239 Q122 266 147 280 Q129 326 146 361 C179 388 302 387 345 348 Q353 261 298 193Z',B)+
 line('M178 201 Q195 252 273 205',9,C)+line('M128 232 Q130 253 150 266 M146 351 Q237 392 344 338',5,C)+
 g('translate(208 292) rotate(-6) scale(-1 1)',txt(0,0,40,'МГУ',C)+txt(0,26,14,'1 7 5 5',C,'Arial'))+
 p('M266 206 Q306 253 286 349 L311 343 Q326 246 290 194Z',Y,4)+
 p('M318 243 C339 247 349 262 360 291 C367 311 356 328 337 332 C317 336 282 331 264 323 C240 310 261 279 281 286 L307 291Z')+
 p('M298 213 Q337 213 354 266 Q345 283 299 282 L283 251',B)+line('M295 273 Q330 274 348 259',5,C)+
 face(105,56,-6);
const third=()=>
 p('M177 200 C136 217 112 278 120 312 Q127 340 169 332Z',C)+
 p('M193 188 Q137 247 144 368 Q232 385 340 363 Q356 242 301 190Z',W)+
 line('M148 313 Q241 327 338 310 M148 347 Q218 362 338 344',14,B)+
 p('M167 207 L171 245 L206 223 L232 246 L267 205Z',B)+
 p('M309 226 C348 232 367 304 335 336 Q313 354 266 322 L289 261Z')+
 p('M269 204 Q335 182 354 283 Q332 298 296 284 L279 261',W)+line('M294 272 Q328 284 349 271 M284 235 Q316 250 336 240',10,B)+
 g('translate(120 243) rotate(-10 70 60)',p('M18 9 H135 Q142 9 142 17 V108 H18Z',B)+p('M7 0 H117 Q123 0 123 8 V115 H7 Q0 115 0 108 V8 Q0 0 7 0Z',Y)+line('M15 2 V113',3.8)+badge(74,46,0,B,27)+crest(68,94,.42,B)+p('M91 1 L91 -16 L98 -11 L105 -16 L105 1',B,3))+
 p('M126 277 Q137 272 143 285 Q145 294 154 297 C173 299 161 328 145 333 C109 343 95 295 126 277Z')+
 p('M301 286 Q281 270 259 272 C233 272 210 304 233 325 Q260 346 304 326 Q313 322 319 314')+
 face(122,53,3,true);
const fourth=()=>
 g('rotate('+(Math.sin(A)*11+E*12)+' 150 247)',p('M161 228 C131 241 128 210 104 217 C78 225 91 263 111 277 Q138 297 174 273Z'))+
 p('M184 191 Q151 196 126 231 Q127 260 152 275 Q135 325 145 355 Q209 392 335 357 Q346 263 297 191Z',Y)+
 line('M134 224 Q136 252 156 265 M176 207 Q206 246 269 207 M144 344 Q222 377 335 345',8,B)+
 g('translate(212 277) rotate(-6)',txt(0,0,29,'МГУ',B)+txt(0,61,69,'55',B,'Impact',500))+
 p('M300 237 Q341 228 350 276 Q361 313 329 318 Q288 320 278 283Z')+
 p('M282 209 Q318 201 345 249 Q337 273 287 275 L275 245',Y)+line('M286 264 Q317 265 338 242',7,B)+
 g('translate(322 305) rotate('+(14+3*Math.sin(A)-9*E)+') scale(.9)',p('M-5 -187 Q0 -192 5 -187 V53 Q0 58 -5 53Z',C,4)+dot(0,-186,7,Y,K,4)+p('M5 -174 Q45 -189 75 -170 Q102 -156 134 -166 L99 -128 L129 -92 Q89 -81 52 -101 Q27 -115 5 -100Z',B,4.5)+g('translate(58 -127) rotate(7)',txt(0,0,29,'МГУ',C)))+
 p('M295 272 C265 269 247 305 264 325 C277 341 310 340 326 325 C341 310 339 294 326 291 C316 289 313 275 295 272Z')+
 face(111,53,-4)
const fifth=()=>
 p('M154 221 Q130 240 106 269 C82 300 103 323 129 309 L169 283Z')+
 p('M170 196 Q136 211 109 257 L151 299 Q135 337 150 372 Q247 402 340 369 Q356 330 338 301 Q364 299 382 260 Q373 213 313 185Z',B)+
 line('M151 299 L167 262 M150 352 Q216 379 338 353',5)+
 line('M208 228 Q188 291 200 382',5,C)+
 p('M303 269 C332 266 378 281 375 313 C368 360 300 339 278 319Z')+
 p('M322 221 C365 216 384 252 382 279 Q382 299 361 317 Q350 306 312 303 Q281 294 282 271 L277 243',B)+
 p('M323 295 Q277 265 261 298 Q247 330 288 336 Q305 340 324 332')+
 line('M185 337 l-17 12 M224 341 l19 10',5,C)+
 g('translate(239 282) rotate(4)',txt(0,0,26,'МГУ',C))+
 p('M301 194 C348 164 386 221 437 186 L452 222 Q430 243 390 235 C350 229 335 233 308 241Z',Y)+
 line('M420 197 l11 34 M409 201 l11 32',5,B)+
 p('M153 195 C127 215 155 244 189 248 Q247 259 326 218 C352 202 344 173 299 179Z',Y)+
 line('M186 215 L174 243 M196 219 L185 246',5,B)+face(122,42,-2)
const art=[first,second,third,fourth,fifth];

const format=(inner,v='0 0 500 500')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+v+'" stroke-linejoin="round" stroke-linecap="butt">'+inner+'</svg>';
module.exports={actor,art,format,K,C,B,Y,W,p,line,g,dot,txt}
