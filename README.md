# UXDigital — sitio web

Sitio estático (HTML, CSS y JavaScript, sin compilación) de UXDigital, unidad especializada de TEAM OF MARKETING PERU S.A.C. (RUC 20613010441).
Rehecho el 2026-12-23 con la estructura de Perú Técnicos y Studio Lima 4K, pero con los colores, tipografías, textos e imágenes de uxdigital.pe.

## Páginas
- `index.html`: portada con fotos que se van cambiando, servicios (carrusel 3D), clientes, testimonios, nosotros, «Trabaja con nosotros» y contacto.
- Una página por servicio, en la misma dirección que tenía la web anterior (para no perder posicionamiento):
  - `branding-e-identidad-de-marca/index.html`: Identidad de Marca
  - `gestion-de-redes/index.html`: Gestión de Redes
  - `paid-media/index.html`: Paid Media
  - `paginas-web/index.html`: Páginas Web
  - `landing-page/index.html`: Landing Page
  - `e-mail-marketing/index.html`: E-mail Marketing
- `politicas-de-privacidad/index.html`: Políticas de Privacidad (texto de la web anterior).

## Cómo verlo en local
```
python -m http.server 8080
```
Y abrir http://localhost:8080

## Publicar
Cualquier hosting estático sirve: Vercel, Netlify o cPanel. En Vercel, importar el repositorio sin configurar nada: no tiene paso de compilación.
El dominio uxdigital.pe todavía apunta a la web anterior (WordPress); hay que cambiarlo cuando se apruebe esta versión.

## Formularios
Cotizar no usa servidor: abre WhatsApp (+51936688382) con el mensaje armado. Postular sí envía al CRM:
- **Cotiza aquí** (`#contacto`): nombre, empresa, celular, correo, servicio y mensaje.
- **Trabaja con nosotros** (`#trabaja-con-nosotros`, `assets/js/jobs.js`): el mismo formulario que «Forma parte de nuestro equipo» de pluxore.pe. La postulación y el CV (PDF o Word, hasta 5 MB) se guardan en el CRM de Pluxore (Usuarios y Permisos › Web, columna Web).

El número está en `data-wa` de cada formulario y en los enlaces `wa.me`.

## Marca
- Colores: principal `#f75b2c`, acento `#00c8f7`, oscuro `#001c43`.
- Tipografías incluidas en `assets/fonts`: Lexend Deca (títulos) y Poppins (textos).
- Imágenes: tomadas de uxdigital.pe y convertidas a WebP en `assets/img`.

## Movimiento e interacción
- `assets/js/motion.js` (el mismo de Perú Técnicos y Studio Lima 4K): entradas de izquierda a derecha, brillo en tarjetas, luces de fondo y curvas con línea luminosa entre secciones.
- `assets/js/interact.js`: carrusel 3D (servicios, testimonios, galería y «Otros servicios»), paneles que se expanden («Qué incluye»), mazo de tarjetas («Por qué elegirnos»), tarjetas que giran (beneficios, misión y visión), línea de tiempo (proceso) y cintas que corren (logos, sectores y beneficios).
- Todo respeta «reducir movimiento» del sistema.
