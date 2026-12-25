# Junta en un solo archivo los pocos caracteres chinos que usa la interfaz (Noto Serif SC, licencia OFL).
import glob, io, sys
from fontTools.ttLib import TTFont; from fontTools.subset import Subsetter, Options; from fontTools.merge import Merger
T = set('上海中心金茂大厦环球融国酒店楼层客房欢迎'); partes = []
for f in glob.glob('node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-600-normal-*.woff2') + glob.glob('node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-[0-9]*-600-normal.woff2'):
    t = TTFont(f); hay = {c for c in T if ord(c) in t.getBestCmap()}
    if not hay: continue
    T -= hay; o = Options(); o.layout_features = []; s = Subsetter(o); s.populate(unicodes=[ord(c) for c in hay]); s.subset(t); t.flavor = None
    for k in ('GSUB', 'GPOS', 'GDEF', 'vhea', 'vmtx', 'VORG', 'BASE'):
        if k in t: del t[k]
    p = f'{sys.argv[1]}/zh{len(partes)}.ttf'; t.save(p); partes.append(p)
m = Merger().merge(partes); m.flavor = 'woff2'; m.save('src/ui/letras/noto-serif-sc-hotel.woff2'); print('faltan', T, 'partes', len(partes))
