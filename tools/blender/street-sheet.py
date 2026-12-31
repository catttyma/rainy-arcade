"""Contact sheet of captures: python tools/blender/street-sheet.py OUT COLS NAME..."""
import sys
from PIL import Image
o,c,*n=sys.argv[1:];c=int(c);W=800 if c==2 else 1600//c;H=round(W*.594);g=Image.new('RGB',(W*c,H*((len(n)+c-1)//c)))
for i,k in enumerate(n):
    try: g.paste(Image.open(f'shots/{k}.jpg').resize((W,H)),(i%c*W,i//c*H))
    except OSError: pass
g.save(f'shots/{o}.jpg',quality=90)
