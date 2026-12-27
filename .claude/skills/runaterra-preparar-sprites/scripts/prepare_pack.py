"""Extract independently inspected sprite regions into fixed game canvases."""
import argparse
import json
import re
import zipfile
import tempfile
import shutil
from pathlib import Path
from PIL import Image, ImageDraw


def extract(spec, cfg, base):
    path = Path(spec.get('source', cfg.get('source', '')))
    if not path.is_absolute():
        path = base / path
    im = Image.open(path).convert('RGBA')
    box = spec['box']
    if len(box) != 4 or not (0 <= box[0] < box[2] <= im.width and 0 <= box[1] < box[3] <= im.height):
        raise ValueError(f'Invalid source box: {box}')
    im = im.crop(box)
    if spec.get('keep_polygon'):
        mask = Image.new('L', im.size, 0)
        ImageDraw.Draw(mask).polygon([tuple(p) for p in spec['keep_polygon']], fill=255)
        from PIL import ImageChops
        im.putalpha(ImageChops.multiply(im.getchannel('A'), mask))
    alpha = im.getchannel('A').point(lambda a: 255 if a >= cfg.get('alpha_threshold', 128) else 0)
    im.putalpha(alpha)
    bounds = alpha.getbbox()
    if bounds is None:
        raise ValueError(f'Empty region: {box}')
    return im.crop(bounds)


def checker(size):
    im = Image.new('RGB', size)
    d = ImageDraw.Draw(im)
    for y in range(0, size[1], 4):
        for x in range(0, size[0], 4):
            v = 235 if (x//4+y//4) % 2 else 252
            d.rectangle((x,y,x+3,y+3), fill=(v,v,v))
    return im


def guide(im, cell, safe, anchor):
    bg = checker(im.size)
    bg.paste(im, mask=im.getchannel('A'))
    bg = bg.resize((im.width*4,im.height*4), Image.Resampling.NEAREST)
    d = ImageDraw.Draw(bg)
    for y in range(0, im.height, cell[1]):
        for x in range(0, im.width, cell[0]):
            d.rectangle((x*4,y*4,(x+cell[0])*4-1,(y+cell[1])*4-1),outline='#48516a')
            d.rectangle(((x+safe[0])*4,(y+safe[1])*4,(x+safe[2])*4,(y+safe[3])*4),outline='#329bda')
            d.line(((x+anchor[0])*4,y*4,(x+anchor[0])*4,(y+cell[1])*4-1),fill='#c393ca')
            d.line(((x+safe[0])*4,(y+anchor[1])*4,(x+safe[2])*4,(y+anchor[1])*4),fill='#169862')
    return bg


def prepare(manifest, output):
    cfg = json.loads(manifest.read_text())
    def resolve_sources(node):
        if isinstance(node,dict):
            if 'source' in node:
                path = Path(node['source'])
                node['source'] = str(path if path.is_absolute() else (manifest.parent/path).resolve())
            for value in node.values():
                resolve_sources(value)
        elif isinstance(node,list):
            for value in node:
                resolve_sources(value)
    resolve_sources(cfg)
    output.mkdir(parents=True,exist_ok=True)
    review = output/'review'
    review.mkdir(exist_ok=True)
    report = {'files':{},'missing':[],'notes':['Geometry checked; orientations, anatomy and animation require visual review.']}
    ow = cfg.get('overworld')
    if ow:
        foot_y = ow.get('foot_y',88)
        if not 8 <= foot_y <= 88:
            raise ValueError('foot_y must be within 8..88')
        specs = ow['frames']
        if len(specs) != 12:
            raise ValueError('Overworld requires exactly 12 ordered frames')
        frames = [extract(s,cfg,manifest.parent) for s in specs]
        scale = min(ow.get('max_width',80)/max(i.width for i in frames),ow.get('max_height',80)/max(i.height for i in frames),1)
        def placements(factor):
            result=[]
            for sp,im in zip(specs,frames):
                w,h=max(1,round(im.width*factor)),max(1,round(im.height*factor))
                pivot=sp.get('pivot')
                if pivot:
                    x,y=round(48-pivot[0]*w/im.width),round(foot_y-pivot[1]*h/im.height)
                else:
                    raw=round(48-w*sp.get('body_x',.5))
                    x,y=max(8,min(88-w,raw)),foot_y-h
                result.append((x,y,w,h))
            return result
        for _ in range(500):
            poses=placements(scale)
            if all(x>=8 and y>=8 and x+w<=88 and y+h<=88 for x,y,w,h in poses):
                break
            scale*=.98
        else:
            raise ValueError('Cannot fit pivots inside safe area')
        if min(w for _,_,w,_ in poses)<2:
            raise ValueError('Pivots require unreasonable reduction; inspect them')
        sheet=Image.new('RGBA',(288,384));records=[]
        for k,(im,sp,(x,y,w,h)) in enumerate(zip(frames,specs,poses)):
            sheet.paste(im.resize((w,h),Image.Resampling.NEAREST),((k%3)*96+x,(k//3)*96+y))
            desired=round(48-w*sp.get('body_x',.5))
            records.append({'row':k//3,'column':k%3,'destination_box':[x,y,x+w,y+h], 'source':sp,'anchor_mode':'pivot' if sp.get('pivot') else 'silhouette-bottom','horizontal_clamped':not sp.get('pivot') and x!=desired})
        sheet.save(output/'overworld.png',optimize=True)
        guide(sheet,(96,96),(8,8,88,88),(48,foot_y)).save(review/'overworld-guide.png')
        animations=[]
        for col in [0,1,2,1]:
            panel=checker((384,96))
            for row in range(4):
                frame=sheet.crop((col*96,row*96,(col+1)*96,(row+1)*96))
                panel.paste(frame,(row*96,0),frame)
            animations.append(panel.resize((1536,384),Image.Resampling.NEAREST))
        animations[0].save(review/'overworld-animation.gif',save_all=True,append_images=animations[1:],duration=180,loop=0)
        report['files']['overworld']={'size':[288,384],'scale':scale,'frames':records}
    else:
        report['missing'].append('overworld')
    singles={k:extract(cfg[k],cfg,manifest.parent) for k in ['portrait','battle-front','battle-back'] if k in cfg}
    battles=[im for k,im in singles.items() if k.startswith('battle')]
    battle_scale=min([1]+[min(296/im.width,296/im.height) for im in battles])
    for name in ['portrait','battle-front','battle-back']:
        if name not in singles:
            report['missing'].append(name)
            continue
        im=singles[name];portrait=name=='portrait'
        size=160 if portrait else 320
        margin=8 if portrait else 12
        scale=min(144/im.width,152/im.height,1) if portrait else cfg[name].get('scale',battle_scale)
        if not 0 < scale <= 1:
            raise ValueError('Scale must be positive and <=1; reconstruct low-resolution art instead of upscaling')
        w,h=max(1,round(im.width*scale)),max(1,round(im.height*scale))
        x,y=(size-w)//2,(160 if portrait else 308)-h
        if x<margin or y<margin or x+w>size-margin:
            raise ValueError(f'{name}: scale exceeds safe area')
        canvas=Image.new('RGBA',(size,size));canvas.paste(im.resize((w,h),Image.Resampling.NEAREST),(x,y))
        canvas.save(output/f'{name}.png',optimize=True)
        guide(canvas,(size,size),(margin,margin,size-margin,160 if portrait else 308),(size//2,160 if portrait else 308)).save(review/f'{name}-guide.png')
        report['files'][name]={'size':[size,size],'scale':scale,'destination_box':[x,y,x+w,y+h]}
    (review/'alignment.json').write_text(json.dumps(report,indent=2))
    (review/'source-manifest.json').write_text(json.dumps(cfg,indent=2))
    return report


ASSETS = {'overworld.png': (288,384), 'portrait.png': (160,160),
          'battle/front.png': (320,320), 'battle/back.png': (320,320)}

def validate_png(path, size):
    with Image.open(path) as im:
        if im.format != 'PNG' or im.mode != 'RGBA' or im.size != size:
            raise ValueError(f'Invalid PNG format, mode or size: {path}')
        values = set(im.getchannel('A').getdata())
        if values != {0,255}:
            raise ValueError(f'Requires real transparency, nonempty art and binary alpha: {path}')
        if path.name == 'overworld.png':
            for row in range(4):
                for col in range(3):
                    if not im.crop((col*96,row*96,(col+1)*96,(row+1)*96)).getbbox():
                        raise ValueError('Empty overworld frame')
    return {'file': path.name, 'width':size[0], 'height':size[1], 'alpha':True}

def run(manifest, output):
    cfg = json.loads(manifest.read_text())
    champion = cfg.get('championId','')
    def identifier(value):
        if not isinstance(value,str) or not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*',value):
            raise ValueError('championId/formId must be lowercase kebab-case')
        return value
    identifier(champion)
    variants = [('', cfg)]
    seen = set()
    for form in cfg.get('forms',[]):
        fid = identifier(form.get('formId',''))
        if fid in seen:
            raise ValueError('Duplicate formId')
        seen.add(fid)
        variants.append((f'forms/{fid}', form))
    for prefix, variant in variants:
        if variant.get('artOrigin') not in ('new-native','reconstructed'):
            raise ValueError('Declare artOrigin new-native or reconstructed after inspecting new art; legacy upscale prohibited')
        for key in ('overworld','portrait','battle-front','battle-back'):
            if key not in variant:
                raise ValueError(f'Incomplete pack {prefix}: missing {key}')
    # Resolve every source relative to the input document, including forms.
    def sources(node):
        if isinstance(node, dict):
            if 'source' in node:
                node['source'] = str((manifest.parent / node['source']).resolve())
            for value in node.values(): sources(value)
        elif isinstance(node,list):
            for value in node: sources(value)
    sources(cfg)
    output.mkdir(parents=True,exist_ok=True)
    archive = output/f'{champion}-assets.zip'
    target = output/'public/assets/champions'/champion
    if target.exists() or archive.exists() or (output/'manifest.json').exists():
        raise ValueError('Use a fresh output directory to preserve previous versions')
    with tempfile.TemporaryDirectory(dir=output) as tmp:
        stage=Path(tmp)
        dest=stage/'public/assets/champions'/champion
        entries=[]
        for index,(prefix,variant) in enumerate(variants):
            config=stage/f'input-{index}.json'
            config.write_text(json.dumps(variant))
            work=stage/f'work-{index}'
            prepare(config,work)
            pack=dest/prefix
            (pack/'battle').mkdir(parents=True)
            for relative,size in ASSETS.items():
                old={'battle/front.png':'battle-front.png','battle/back.png':'battle-back.png'}.get(relative,relative)
                shutil.copy2(work/old,pack/relative)
                entry=validate_png(pack/relative,size)
                entry['file']=f'{prefix}/{relative}' if prefix else relative
                entries.append(entry)
            review=stage/'review'/ (prefix or 'base')
            review.parent.mkdir(parents=True,exist_ok=True)
            shutil.copytree(work/'review',review)
        result={'championId':champion,'assets':entries}
        (stage/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
        with zipfile.ZipFile(stage/archive.name,'w',zipfile.ZIP_DEFLATED) as z:
            z.write(stage/'manifest.json','manifest.json')
            for entry in entries:
                file=dest/entry['file']
                z.write(file,file.relative_to(stage).as_posix())
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.move(str(dest),target)
        shutil.move(str(stage/'review'),output/f'{champion}-review')
        shutil.move(str(stage/'manifest.json'),output/'manifest.json')
        shutil.move(str(stage/archive.name),archive)
    print(json.dumps({'championId':champion,'assets':len(entries),'zip':str(archive),'output':str(target)}))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest',type=Path);parser.add_argument('output',type=Path)
    args=parser.parse_args();run(args.manifest.resolve(),args.output.resolve())
