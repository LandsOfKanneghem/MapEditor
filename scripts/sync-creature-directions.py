"""Export exact Battle idle frames for editor facings (no new artwork).
Usage: python scripts/sync-creature-directions.py [path-to-Battle]
Requires Node and Pillow. Existing side-only models keep their side art for up/down.
"""
from pathlib import Path
from PIL import Image
import json,subprocess,sys,math
# Editor-only policy: both bat types stay still without changing Battle animation.
STATIC_IDLE_TYPES = {'bat', 'bat-flock'}
editor=Path(__file__).resolve().parents[1]
battle=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else editor.parent/'Battle'
code=r'''const fs=require('fs'),vm=require('vm'),path=require('path');
const root=process.argv[1],ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/src="(data\/[^"?]+\.js)(?:\?[^\"]*)?"/g))vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),ctx);
process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(ctx.CREATURE_TEMPLATES).map(([id,t])=>[id,t.appearance]))));'''
templates=json.loads(subprocess.check_output(['node','-e',code,str(battle)],text=True))
out=editor/'assets/mobs/directions';out.mkdir(parents=True,exist_ok=True)
manifest={};used=set()
for kind,a in templates.items():
    if not a.get('sprite'):continue
    config=a.get('animations');logical=a.get('sourceSize',{'width':72,'height':86});size=a['displaySize'];scaleX=size['width']/logical['width'];scaleY=size['height']/logical['height']
    entries={}
    for direction in ('right','left','down','up'):
        dx=dy=0;sequence=[]
        if config:
            pose=config['directions'][direction];w=config['frameWidth'];h=config['frameHeight'];viewport=config.get('viewport',{'x':0,'y':0})
            if pose.get('idleSprite'):
                image=Image.open(battle/pose['idleSprite']).convert('RGBA');factor=max(1,math.ceil(image.width/w));image=image.resize((w*factor,h*factor),Image.Resampling.NEAREST)
            else:
                atlas=Image.open(battle/config['spriteSheet']).convert('RGBA');index=pose['idle'];x=index%config['columns']*w;y=index//config['columns']*h
                image=atlas.crop((x,y,x+w,y+h))
            if pose.get('mirror'):image=image.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            if pose.get('idleFrames') and kind not in STATIC_IDLE_TYPES:
                atlas=Image.open(battle/config['spriteSheet']).convert('RGBA')
                for index in pose['idleFrames']:
                    x=index%config['columns']*w;y=index//config['columns']*h
                    frame=atlas.crop((x,y,x+w,y+h))
                    if pose.get('mirror'):frame=frame.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                    sequence.append(frame)
                image=sequence[0]
            if config.get('viewport') is not None:
                # Padded atlases extend outside the logical body viewport.
                dx=(logical['width']+viewport['x']-w if pose.get('mirror') else -viewport['x'])*scaleX;dy=-viewport['y']*scaleY
                display={'width':w*scaleX,'height':h*scaleY}
            else:
                # Battle fits an unpadded frame into the logical SVG box.
                # More source pixels improve resolution, not on-screen size.
                display={'width':float(size['width']),'height':float(size['height'])}
                dx=dy=0.0
            boxes=[frame.getbbox() for frame in sequence or [image]]
            box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
            padding={'left':box[0],'top':box[1],'right':image.width-box[2],'bottom':image.height-box[3]}
            suffix='-static' if kind in STATIC_IDLE_TYPES else '-centered' if kind=='zombie' and direction in ('down','up') else ''
            art_kind='bat-vampire' if kind=='bat' else 'specter-clean' if kind=='specter' else 'zombie-mouth' if kind=='zombie' else 'skeleton-white' if kind=='skeleton' else 'vampire-purple' if kind=='vampire' else 'black-wolf-run' if kind=='black-wolf' else 'wolf-clean' if kind=='wolf' else kind
            src=f'assets/mobs/directions/{art_kind}-{direction}{suffix}.png'
            if sequence:
                image.save(editor/src,save_all=True,append_images=sequence[1:],loop=0,disposal=2,blend=0,
                    duration=round(config.get('idleDuration',config['stepDuration'])/len(sequence)))
            else:image.save(editor/src)
            used.add(Path(src).name)
        else:
            display=size;padding=dict(a['padding']);src=a['sprite'].replace('assets/map-editor/','assets/')
            if direction=='left':
                image=Image.open(battle/a['sprite']).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                padding['left'],padding['right']=padding['right'],padding['left']
                src=f'assets/mobs/directions/{kind}-left.png';image.save(editor/src);used.add(Path(src).name)
        entries[direction]={'src':src,'displaySize':display,'padding':padding,'offset':{'x':dx,'y':dy}}
    manifest[kind]=entries
# Remove only obsolete files generated by this exporter.
for file in out.glob('*.png'):
    if file.name not in used:file.unlink()
(editor/'creatureDirections.js').write_text('// Generated from Battle idle poses by scripts/sync-creature-directions.py.\nwindow.CreatureDirectionArt = '+json.dumps(manifest,ensure_ascii=False,indent=2)+';\n')
print(f'Exported {len(used)} images for {len(manifest)} creature types.')
