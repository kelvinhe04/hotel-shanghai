# Baja de OpenStreetMap agua, parques y calles de Lujiazui y el Bund (los edificios van en edificios.json)
import urllib.request, urllib.parse, json
B = '31.212,121.470,31.264,121.535'
q = f'''[out:json][timeout:50];(way["natural"="water"]({B});relation["natural"="water"]({B});way["leisure"~"park|garden"]({B});relation["leisure"="park"]({B});
way["highway"~"^(motorway|trunk|primary|secondary|tertiary|motorway_link|trunk_link|primary_link)$"]({B});way["highway"="footway"]["bridge"](31.236,121.495,31.245,121.505););out tags geom qt;'''
for h in ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']:
    try:
        b = urllib.request.urlopen(urllib.request.Request(h, data=urllib.parse.urlencode({'data': q}).encode(), headers={'User-Agent': 'osm-fetch/1.0'}), timeout=55).read()
        d = json.loads(b); open('modelos/osm/suelo.json', 'wb').write(b); print(h, len(d['elements']), len(b) // 1024); break
    except Exception as e: print(h, e)
