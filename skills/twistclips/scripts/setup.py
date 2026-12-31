"""Create a standalone starter in an empty working directory."""
from pathlib import Path
import argparse, shutil, wave
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--demo',action='store_true',help='create two silent WAVs to test the pipeline')
args=parser.parse_args()
a=Path(__file__).resolve().parents[1]/'assets'
if any(Path.cwd().iterdir()):
    raise SystemExit('Choose an empty directory for a new project.')
for folder in ('src','public/audio'):
    Path(folder).mkdir(parents=True)
for f in ('package.json','package-lock.json','plan.json','src/Cast.tsx','src/V2.tsx','src/cast.json','public/valley.jpg'):
    shutil.copyfile(a/Path(f).name,f)
if args.demo:
    for name in ('voice','mix'):
        with wave.open(f'public/audio/{name}.wav','wb') as w:
            w.setparams((1,2,48000,0,'NONE','NONE'))
            w.writeframes(bytes(48000*2*50))
    print('Demo only: silent audio. Replace both WAV files before production.')
print('Ready for npm ci. Edit plan.json and src/V2.tsx for your own episode.')
