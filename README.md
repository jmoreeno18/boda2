# Boda de María y Sergio

Invitación digital: **sábado 26 de junio de 2027, Casa Lorenzo (Villarrobledo, Albacete)**.

| Hora  | Qué        |
|-------|------------|
| 19:00 | Ceremonia  |
| 20:15 | Cóctel     |
| 21:30 | Cena       |

Página estática, sin dependencias ni compilación.

```
index.html               La invitación (estilos y código dentro)
img/                     Fotos: portada.jpg (la principal), galeria-1..3.jpg, og.jpg (vista previa al compartir)
img/roma.jpg, sobre.png, morro.png   Montaje de Roma con el sobre: van juntas
fuentes/                 Letras (Imperial Script y Alegreya)
apps-script/Code.gs      Código para la hoja de Google
boda-maria-sergio.ics    Evento para «Otro calendario» (iPhone, Outlook)
```

## Probar en local

```bash
npx serve .
```

## Conectar la hoja de Google

1. En la hoja: **Extensiones > Apps Script**. Borra lo que haya, pega `apps-script/Code.gs` y guarda.
2. En el desplegable junto a **Ejecutar**, elige `ponerBonita` y pulsa **Ejecutar**. Crea las pestañas **Confirmaciones** y **Resumen** sin tocar las que ya tengáis.
3. **Implementar > Nueva implementación > Aplicación web**. Ejecutar como: tú. Quién tiene acceso: **Cualquier usuario** (no «con cuenta de Google»).
4. Copia la dirección que acaba en `/exec` en `LISTA`, al final de `index.html`.
5. Abre esa dirección en el navegador: debe decir que el formulario está conectado.

Si cambias el código más adelante: **Implementar > Gestionar implementaciones > lápiz > Nueva versión**. Así la dirección no cambia.

Sin `LISTA`, el formulario abre WhatsApp con la respuesta escrita (número en `WHATSAPP`).

## Publicar

- **Netlify:** conecta el repositorio y despliega sin configurar nada.
- **GitHub Pages:** Settings > Pages > `main` / `(root)`. Con el repositorio privado hace falta un plan de pago de GitHub.

La vista previa de WhatsApp necesita la dirección completa de `img/og.jpg`: cuando tengas la web publicada, cambia `og:image` por `https://tu-direccion/img/og.jpg`.
