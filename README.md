# Evaluemos

Sistema de respuestas con tarjetas (tipo Plickers): el celular escanea las tarjetas y una pantalla aparte proyecta la pregunta y la lista de alumnos (rojo = falta, verde = respondió).

## Publicar
1. Sube todo este contenido a un repositorio de GitHub (rama `main`).
2. En Settings > Pages, elige Source: **GitHub Actions**.
3. En la pestaña Actions espera a que terminen los dos flujos: `Web` y `APK`.
4. APK: entra al flujo `APK` y descarga `evaluemos-apk` (Artifacts). Instálalo en el celular permitiendo apps de origen desconocido.
5. Web: `https://TU-USUARIO.github.io/TU-REPO/` (la proyección está en `proyeccion.html` y las tarjetas en `tarjetas.html`).

## Uso
1. En una computadora abre `tarjetas.html`, genera e imprime las tarjetas (cartulina o laminadas).
2. En la laptop/tablet/celular de proyección abre `proyeccion.html`: muestra un código de 5 dígitos.
3. En la app: clase, letras, alumnos presentes, escribe la pregunta, vincula con el código y escanea.
4. El alumno levanta su tarjeta con la letra elegida hacia ARRIBA.

## Cambiar el nombre
Edita `appName` en `capacitor.config.json` y el texto de los `.html`.
