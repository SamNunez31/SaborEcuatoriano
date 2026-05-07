# 🇪🇨 Sabor Ecuatoriano - Carrito de Compras

Proyecto académico para la asignatura **Desarrollo en Plataformas** (PUCE Virtual).
Sitio web tipo carrito de compras de comida ecuatoriana, totalmente funcional, accesible y persistente.

## 🚀 Tecnologías utilizadas

- **HTML5 semántico** (header, nav, main, section, footer)
- **CSS3** adaptable con Flexbox y Grid + Media Queries (Mobile First)
- **JavaScript ES6+** con módulos (import/export), arrow functions, async/await, clases
- **Fetch API** para cargar productos desde JSON local
- **Persistencia web** con 4 mecanismos:
  - `localStorage` → carrito persistente entre sesiones
  - `sessionStorage` → contador de visitas a la sesión actual
  - `IndexedDB` → historial de pedidos confirmados
  - `cookies` → fecha de última actualización
- **Validaciones con expresiones regulares** (nombre, email, teléfono, cédula)
- **Accesibilidad ARIA** (aria-invalid, aria-describedby, aria-live, aria-label)
- **PWA** (manifest + service worker para soporte offline)

## 📁 Estructura del proyecto