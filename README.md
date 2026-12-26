# Habitación 8808

Cuatro hoteles de Shanghái en 3D que se recorren cuarto por cuarto: https://kelvinhe04.github.io/hotel-shanghai/

![La Torre de Shanghái al atardecer, vista desde el río](public/portada.jpg)

Hay 1172 habitaciones amuebladas y ninguna es igual a otra. En la 8808 del J Hotel, en el piso 88 de la Torre de Shanghái, está la laptop, una ASUS ROG Strix G16 con su teclado RGB y su barra de luz: te sientas y usas su escritorio, con carpetas, programas y ocho juegos. Las demás habitaciones no la tienen.

## Recorrido

1. Pasa el cursor por la torre: se enciende un piso y aparece su ficha.
2. Con un clic, la cámara vuela hasta esa fachada y abre la habitación como maqueta, sin techo.
3. Elige una estancia para bajar a verla. Desde ahí también puedes caminar por el cuarto, el pasillo y todo el hotel.

«Mi habitación» lleva directo a la maqueta de la 8808.

## Hoteles

| Hotel | Torre | Además de las habitaciones |
|---|---|---|
| J Hotel | Torre de Shanghái | bar en el 84, piscina en el 85, recepción en el 101, restaurante en el 120 |
| Park Hyatt | Shanghai World Financial Center | piscina en el 85, recepción en el 87, restaurante en el 91 |
| Grand Hyatt | Torre Jin Mao | patio interior de 33 pisos, recepción en el 54, piscina en el 57, bar en el 87 |
| The Ritz-Carlton | Shanghai IFC | piscina en el 52, recepción en el 53, bar en el 58 |

La ciudad sale de datos reales de OpenStreetMap. El interior de los hoteles es inventado.

## Controles

| Tecla | Acción |
|---|---|
| W A S D | caminar, con Mayús más rápido |
| Ratón | mirar |
| E o clic | abrir puertas y roperos, luces, televisor, cortinas, ascensor, laptop |
| M | mapa de hoteles, pisos y habitaciones |
| V | vista aérea |
| T | día, atardecer o noche |
| H | ir a tu habitación |
| O | ajustes de calidad, sonido y sensibilidad |
| Esc | soltar el ratón, levantarte de la laptop o volver de la maqueta a la torre |

En el teléfono se camina con el pulgar izquierdo, se mira con el derecho y se usa todo con el botón dorado.

## Calidad de imagen

La imagen sale siempre a la resolución real de la pantalla (hasta 2 puntos por punto de CSS). Si la tarjeta gráfica no llega a dibujarla entera en cada cuadro, dibuja una parte distinta cada vez y las va sumando (`src/mundo/nitidez.js`), así que los bordes quedan limpios sin perder fluidez. En Ajustes se ve qué tarjeta y qué resolución está usando. Si el equipo tiene dos y el navegador usa la integrada, se cambia en Windows: Configuración, Sistema, Pantalla, Gráficos.

## Uso

```
npm install
npm run dev        # servidor local
npm run build      # compila en dist/
npm run publicar   # compila y publica dist/ en la rama gh-pages
```

## Dónde cambiar cada cosa

- Hoteles, pisos y número de tu habitación: `src/hotel/hoteles.js`
- Muebles y colores de cada estilo: `src/hotel/estilos.js`
- Cómo se reparten los muebles: `src/hotel/distribuir.js`
- Pasillos y salones: `src/hotel/pasillo.js`, `src/hotel/salon.js`
- Ciudad, cielo y luz: `src/mundo/`; fachadas en `fachada.js`, torres de los hoteles en `torres.js`, maqueta en `maqueta.js`
- Portada, ficha del piso y estancias: `src/ui/recorrido.js`
- Contornos de las torres, piso por piso: `npm run torres`
- Laptop y RGB: `src/laptop/`; su modelo 3D se genera con `npm run laptop` (`tools/laptop/`)
- Escritorio, programas y juegos: `src/os/`
- Modelos 3D: `tools/seleccion.json` y `tools/ajustes.mjs`, y después `npm run modelos`

## Créditos

Modelos, texturas, mapas y letras, con autor y licencia, en [CREDITOS.md](CREDITOS.md). Siete modelos no permiten uso comercial.

Proyecto personal, sin relación con ASUS, Microsoft ni los hoteles. Sus nombres y marcas son de sus dueños.
