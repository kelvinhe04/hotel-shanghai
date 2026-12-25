# Baja texturas CC0 (ambientCG y Poly Haven) y las deja en public/t como WebP: <id>-c (color), <id>-n (normal), <id>-r (rugosidad)
import urllib.request, zipfile, io, os, json, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = {'User-Agent': 'Mozilla/5.0 (asset fetcher)'}
A = {'marmol-blanco': 'Marble012', 'marmol-crema': 'Marble014', 'marmol-negro': 'Marble016', 'marmol-verde': 'Marble006', 'marmol-cafe': 'Marble007', 'onix': 'Onyx013', 'onix-claro': 'Onyx015', 'onix-verde': 'Onyx011',
     'travertino': 'Travertine009', 'travertino-gris': 'Travertine005', 'alfombra-crema': 'Carpet016', 'alfombra-azul': 'Carpet012', 'papel': 'Wallpaper001A', 'tela-azul': 'Fabric022', 'tela-oliva': 'Fabric028', 'damero': 'Tiles074'}
P = {'nogal': 'american_walnut_veneer', 'nogal-oscuro': 'black_walnut_veneer_02', 'roble': 'oak_veneer_02', 'roble-gris': 'grey_oak_veneer_01', 'roble-negro': 'black_oak_veneer', 'cerezo': 'lacquered_cherry_wood', 'palisandro': 'rosewood_veneer1', 'moca': 'mocha_oak_veneer',
     'espiga': 'herringbone_parquet', 'terciopelo': 'velour_velvet', 'saten': 'crepe_satin', 'jacquard': 'quatrefoil_jacquard_fabric', 'floral': 'floral_jacquard', 'cuero': 'leather_white', 'lino': 'rough_linen', 'toalla': 'terry_cloth', 'boucle': 'wool_boucle', 'estuco': 'clay_plaster', 'granito': 'granite_tile', 'losa': 'floor_tiles_06'}
os.makedirs('public/t', exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=90).read()
def save(b, f, s, q):
    im = Image.open(io.BytesIO(b)); im = im.convert('RGB'); im.thumbnail((s, s), Image.LANCZOS); im.save(f, 'WEBP', quality=q)
def acg(t):
    k, a = t
    try:
        z = zipfile.ZipFile(io.BytesIO(get(f'https://ambientcg.com/get?file={a}_1K-JPG.zip')))
        for n in z.namelist():
            for s, e, q in (('_Color.jpg', 'c', 82), ('_NormalGL.jpg', 'n', 80), ('_Roughness.jpg', 'r', 65)):
                if n.endswith(s): save(z.read(n), f'public/t/{k}-{e}.webp', 1024 if e != 'r' else 512, q)
        return ''
    except Exception as e: return f'FALLO {a} {e}'
def ph(t):
    k, a = t
    try:
        f = json.loads(get('https://api.polyhaven.com/files/' + a))
        for s, e, q in (('Diffuse', 'c', 82), ('nor_gl', 'n', 80), ('Rough', 'r', 65)):
            if s in f: save(get(f[s]['1k']['jpg']['url']), f'public/t/{k}-{e}.webp', 1024 if e != 'r' else 512, q)
        return ''
    except Exception as e: return f'FALLO {a} {e}'
with ThreadPoolExecutor(8) as ex: print([r for r in list(ex.map(acg, A.items())) + list(ex.map(ph, P.items())) if r], len(os.listdir('public/t')))
