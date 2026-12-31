import React from 'react'
import cast from './cast.json'
type Role=Exclude<keyof typeof cast,'defs'>
// Eye height, brow position, inner tilt, smile, jaw, mouth width, head tilt.
export const poses={
 joy:[1,-37,6,25,11,52,-3],laugh:[.08,-46,2,34,47,63,-7],
 sly:[.59,-32,7,18,4,43,6],surprise:[1.2,-52,3,0,24,24,-3],
 shock:[1.32,-62,0,0,47,36,-8],fear:[1.16,-46,-17,-18,23,42,4],
 anger:[.79,-22,23,-14,8,56,-4],annoyed:[.48,-26,12,-7,0,39,4],
 suspect:[.62,-30,8,0,0,28,9],sad:[.86,-31,-18,-21,1,39,6],
 confused:[1,-35,-6,-5,9,29,-7],thinking:[.73,-34,3,1,0,22,-9],
 neutral:[1,-33,0,6,0,40,0]}
type Mood=keyof typeof poses
export const ease=(t:number)=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
export const blend=(a:Mood,b:Mood,t:number)=>poses[a].map((x,i)=>x+(poses[b][i]-x)*ease(t))
const svg=(s:string)=><g dangerouslySetInnerHTML={{__html:s}}/>
export const Palette=()=> <defs dangerouslySetInnerHTML={{__html:cast.defs}}/>
const ink='#19172a'
export function Actor({role,from='neutral',to='joy',progress=1,gaze=[0,0],blink=0,voice=0,body,left=[-176,347],right=[184,339]}:{
 role:Role,from?:Mood,to?:Mood,progress?:number,gaze?:number[],blink?:number,voice?:number,body?:React.ReactNode,left?:number[],right?:number[]}){
 const c=cast[role], [height,up,angle,smile,jaw,w,tilt]=blend(from,to,progress)
 const [x,y]=gaze, h=Math.max(jaw,voice*54),old=role==='grand'
 const asym=(to==='suspect'||to==='confused'||to==='sly'?1:0)*ease(progress)
 return <g fill={ink} stroke={ink} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round">
 {body??<>{role==='boy'&&<>{arm([-106,224],[-173,252],left,'url(#y)')}{arm([106,224],[174,252],right,'url(#y)')}</>}{svg(c.body)}</>}
 <g transform={'rotate('+tilt+' 0 170)'}>{svg(c.head)}
 <g transform={'translate('+x*34+' '+y*14+')'}>{svg(c.under)}
 {[-1,1].map(s=><g key={s} transform={'translate('+s*76+' 0)'}>
 <path transform={'translate(0 '+(up+s*asym*15)+') rotate('+(-s*angle)+')'} d="M-31 0 Q0 -11 31 0" fill="none" stroke={old?'#9395a8':ink}/>
 {blink>.82||height<.1?<path d="M-23 27Q0 9 23 27" fill="none" strokeWidth="9"/>:
 <g transform={'translate('+x*9+' '+(23+y*7)+') scale(1 '+height*(1-blink)+')'} stroke="none"><ellipse rx="21" ry="33"/><circle cx={x*6} cy="-13" r="8" fill="white"/></g>}
 </g>)}
 <g transform={'translate(0 '+(old?123:94)+')'} strokeWidth="8">
 <path d={'M-'+w+' 0Q0 '+(smile-h*.44)+' '+w+' 0Q0 '+(smile+h*1.6)+' -'+w+' 0Z'} fill="#531c38"/>
 {h>22&&<ellipse cx="0" cy={smile*.5+.52*h} rx={w*.47} ry={h*.155} fill="#ff7885" stroke="none"/>}
 </g>{svg(c.over)}</g></g></g>
}
export function Camera({t,dx=0,dy=0,zoom=1,depth=1,children}:{t:number,dx?:number,dy?:number,zoom?:number,depth?:number,children:React.ReactNode}){
 const a=ease(t)*depth
 return <g transform={'translate('+(540+dx*a)+' '+(960+dy*a)+') scale('+(1+(zoom-1)*a)+') translate(-540 -960)'}>{children}</g>
}
export const Light=({id='sunlight',angle=25}:{id?:string,angle?:number})=><g pointerEvents="none">
 <defs><linearGradient id={id} gradientTransform={'rotate('+angle+' .5 .5)'}><stop stopColor="#ffde88" stopOpacity=".22"/><stop offset=".52" stopOpacity="0"/><stop offset="1" stopColor="#194675" stopOpacity=".24"/></linearGradient></defs>
 <rect width="1080" height="1920" fill={'url(#'+id+')'} style={{mixBlendMode:'soft-light'}}/></g>
export function arm(a:number[],b:number[],c:number[],color:string){
 const d='M'+a.join(' ')+'Q'+b.join(' ')+' '+c.join(' ')
 return <g strokeLinecap="round" fill="none"><path d={d} stroke={ink} strokeWidth="85"/><path d={d} stroke={color} strokeWidth="62"/><circle cx={c[0]} cy={c[1]} r="36" fill="url(#skin)" stroke={ink} strokeWidth="10"/></g>
}
export const toss=(p:number,x:number,y:number,travel:number,rise:number)=>[x+p*travel,y-4*rise*p*(1-p)]
export function Caption({frame,words}:{frame:number,words:{start:number,end:number,text:string}[]}){
 const i=words.findIndex(w=>frame>=w.start&&frame<w.end)
 if(i<0)return null
 const first=Math.floor(i/4)*4,card=words.slice(first,first+4)
 return <text x="540" y="1600" textAnchor="middle" paintOrder="stroke" fontFamily="Montserrat,Arial" fontSize={Math.min(82,1280/card.map(w=>w.text).join(' ').length)} fontWeight="900" stroke={ink} strokeWidth="13" strokeLinejoin="round">{card.map((w,j)=><tspan key={j} fill={first+j===i?'#ffde47':'white'}>{(j?' ':'')+w.text}</tspan>)}</text>
}

