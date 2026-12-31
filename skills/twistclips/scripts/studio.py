"""TwistClips 2.0. All intervals are half-open. Times in the plan are final programme times."""
import json,sys,subprocess as sp,math,shutil,wave,struct
from pathlib import Path
FPS=50
def require(ok,why):
 if not ok: raise ValueError(why)
def run(*a): sp.run(list(map(str,a)),check=True)
def probe(file):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(file)]))['streams']
def check(file,n=2500,scale=1,sound=True):
 streams=probe(file)
 v=next(s for s in streams if s['codec_type']=='video')
 require((v['width'],v['height'],v['codec_name'],v['avg_frame_rate'],int(v['nb_frames']))==(1080*scale,1920*scale,'h264','50/1',n),file)
 if sound:
  a=next(s for s in streams if s['codec_type']=='audio')
  require(a['codec_name']=='aac' and abs(float(a['duration'])-n/FPS)<.026,'Audio length or codec')
  run('ffmpeg','-v','error','-xerror','-i',file,'-f','null','-')
def compile_plan(data):
 words=[];last=0
 for w in data['words']:
  a,b=[round(w[k]/20) for k in ('startMs','endMs')]
  require(last<=a<b<=2500 and len(w['text'].split())==1,'Check word '+str(w))
  words.append(dict(w,start=a,end=b));last=b
 def frame(x):
  if isinstance(x,int):return x
  i=int(x['word']);require(0<=i<len(words),'Word index')
  return words[i]['start']+x.get('offset',0)
 events=[dict(x,frame=frame(x['at'])) for x in data.get('events',[])]
 require(all(0<=x['frame']<2500 for x in events),'Event range')
 shots=[];last=0
 for s in data['shots']:
  end=frame(s['until'])
  require(last<end<=2500 and all(s.get(k) for k in ['action','camera','emotion']),'Shot fields or order')
  if s.get('ad'):require(not any(w['start']<end and w['end']>last for w in words),'Speech overlaps spot')
  shots.append(dict(s,start=last,end=end));last=end
 require(last==2500,'Must cover 2500 frames')
 return dict(words=words,events=events,shots=shots)
def mouth(path):
 with wave.open(str(path),'rb') as f:
  require((f.getframerate(),f.getsampwidth(),f.getnframes())==(48000,2,2400000),'Use final 50s 48k PCM16 voice stem')
  out=[]
  for i in range(2500):
   a=f.readframes(960);samples=struct.unpack('<%dh'%(len(a)//2),a)
   out.append(round(min(1,max(0,(math.sqrt(sum(x*x for x in samples)/len(samples))-240)/4800)),3))
  return out
def render(plan,mode,only):
 scale=.5 if mode=='draft' else 1
 folder=Path('renders')/('draft' if scale<1 else 'full')
 folder.mkdir(exist_ok=True,parents=True)
 files=[]
 for i,s in enumerate(plan['shots']):
  n=s['end']-s['start'];out=folder/f'{i:03}.mp4';files.append(out)
  if mode=='join' or (only and str(i) not in only):continue
  if s.get('ad'):
   length=max(float(z['duration']) for z in probe(s['ad']) if z['codec_type'] in ('audio','video'))
   require(n==math.ceil(length*FPS),'Set ad shot to full spot length rounded up')
   run('ffmpeg','-y','-loglevel','error','-i',s['ad'],'-vf',f'fps=50,scale={int(936*scale)}:{int(416*scale)}:force_original_aspect_ratio=decrease,pad={int(1080*scale)}:{int(1920*scale)}:(ow-iw)/2:(oh-ih)/2:color=0x141923,tpad=stop_mode=clone:stop_duration=1','-frames:v',n,'-an','-c:v','libx264','-pix_fmt','yuv420p',out)
  else:
   run('node','node_modules/@remotion/cli/remotion-cli.js','render','src/V2.tsx','TwistV2',out,'--frames='+str(s['start'])+'-'+str(s['end']-1),'--scale='+str(scale),'--muted','--concurrency=4','--crf=16','--overwrite')
  check(out,n,scale,False)
 if mode!='join':return
 for s,out in zip(plan['shots'],files):check(out,s['end']-s['start'],1,False)
 listing=folder/'list.txt';listing.write_text(''.join("file '"+x.name+"'\n" for x in files))
 args=['ffmpeg','-n','-loglevel','error','-f','concat','-safe','0','-i',listing,'-i','public/audio/mix.wav']
 require(abs(float(probe('public/audio/mix.wav')[0]['duration'])-50)<.001,'Mix must be 50 seconds')
 chain='[1:a]aresample=48000';labels='';j=0
 for s in plan['shots']:
  if not s.get('ad'):continue
  j+=1;args+=['-i',s['ad']]
  chain+=f",volume=0:enable='between(t,{s['start']/50-.03},{s['end']/50+.03})'"
  labels+=f"[{1+j}:a]aresample=48000,adelay={20*s['start']}:all=1[spot{j}];"
 graph=chain+'[base];'+labels+'[base]'+''.join(f'[spot{i+1}]' for i in range(j))+f'amix=inputs={j+1}:normalize=0:duration=first[a]'
 run(*args,'-filter_complex',graph,'-map','0:v','-map','[a]','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-r','50','-c:a','aac','-b:a','224k','-movflags','+faststart','final.mp4')
 check('final.mp4')
if __name__=='__main__':
 op=sys.argv[1]
 if op=='check':check(sys.argv[2]);sys.exit()
 if op=='plan':
  p=compile_plan(json.loads(Path('plan.json').read_text(encoding='utf-8-sig')))
  p['mouth']=mouth('public/audio/voice.wav')
  Path('src/timeline.json').write_text(json.dumps(p))
  print(len(p['shots']),'shots');sys.exit()
 require(op in ['draft','full','join'],'plan | draft | full | join | check')
 render(json.loads(Path('src/timeline.json').read_text()),op,sys.argv[2:])
