from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path('tmp/git-camera')
font=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',14)
for topic in ('software-delivery','git-for-cicd'):
    for width in (1500,390):
        paths=sorted((root/topic/'beats').glob(f'{width}-*.png'),key=lambda p:tuple(map(int,p.stem.split('-'))))
        w,h=256,134
        board=Image.new('RGB',(w*6,h*((len(paths)+5)//6)),'#e3dbcf')
        draw=ImageDraw.Draw(board)
        for i,p in enumerate(paths):
            im=Image.open(p).convert('RGB')
            im.thumbnail((w-14,h-25))
            _,step,beat=p.stem.split('-')
            x=i%6*w; y=i//6*h
            board.paste(im,(x+(w-im.width)//2,y+21))
            draw.text((x+8,y+3),f'Step {step} · Beat {beat}',font=font,fill='#2d261f')
        board.save(root/f'{topic}-{width}.jpg',quality=89)
