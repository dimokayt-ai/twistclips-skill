import React from 'react'
import '@fontsource/montserrat/900.css'
import {AbsoluteFill,Composition,registerRoot,useCurrentFrame,Img,staticFile} from 'remotion'
import {Actor,Camera,Palette,Caption,Light} from './Cast'
import data from './timeline.json'
const timeline:any=data
function Movie(){
 const f=useCurrentFrame()
 const s=timeline.shots.find((a:any)=>a.start<=f&&a.end>f)
 const p=(f-s.start)/Math.max(1,s.end-s.start-1)
 const word=timeline.words.find((w:any)=>w.start<=f&&w.end>f)
 const cues=timeline.events.filter((x:any)=>x.frame>=s.start&&x.frame<=f).sort((a:any,b:any)=>a.frame-b.frame)
 const cue=cues.at(-1),role=s.role||'boy'
 const blink=Math.max(0,...(s.blinks||[]).map((b:number)=>1-Math.abs(f-b)/4))
 return <AbsoluteFill style={{background:'#132038'}}>
 <svg width="1080" height="1920" strokeLinejoin="round" strokeLinecap="round">
 <Palette/>
 <Camera t={p} depth={.45} {...s.move}><foreignObject x="-100" y="-180" width="1280" height="2280"><Img src={staticFile(s.bg||'valley.jpg')} style={{width:1280,height:2280,objectFit:"cover"}}/></foreignObject></Camera>
 <Camera t={p} {...s.move}><g transform={'translate('+(s.x??540)+' '+(s.y??745)+') scale('+(s.scale??1)+')'}>
 <Actor role={role} from={cue?(cues.at(-2)?.emotion||s.emotion):'neutral'} to={cue?.emotion||s.emotion} progress={cue?(f-cue.frame)/8:p*6} gaze={cue?.gaze||s.gaze} blink={blink} voice={word?.who===role?timeline.mouth[f]:0}/>
 </g></Camera>
 <Light angle={s.sun??25}/>
 <Caption frame={f} words={timeline.words.filter((w:any)=>w.line===word?.line&&w.who===word?.who)}/>
 </svg></AbsoluteFill>
}
registerRoot(()=> <Composition id="TwistV2" component={Movie} width={1080} height={1920} fps={50} durationInFrames={2500}/>)
