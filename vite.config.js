import { defineConfig } from 'vite';
// Rutas relativas: funciona igual en local y en kelvinhe04.github.io/hotel-shanghai/
export default defineConfig({ base: './', server: { port: 5231, strictPort: true, host: '127.0.0.1', watch: { ignored: ['**/modelos/**', '**/pruebas/**'] } }, build: { target: 'es2022', chunkSizeWarningLimit: 2500 } });
