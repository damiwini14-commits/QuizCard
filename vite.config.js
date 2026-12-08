import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: { rollupOptions: { input: { main: 'index.html', proyeccion: 'proyeccion.html', tarjetas: 'tarjetas.html' } } }
});
