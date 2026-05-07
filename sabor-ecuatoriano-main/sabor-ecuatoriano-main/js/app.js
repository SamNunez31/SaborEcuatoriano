// ===== Punto de entrada de la aplicación =====

import { cargarProductos } from "./repo.js";
import {
  cargarCarrito,
  agregarProducto,
  actualizarCantidad,
  eliminarProducto,
  vaciarCarrito,
  guardarPedido,
  registrarVisita,
  obtenerCarrito,
  calcularTotales
} from "./cart.js";
import { renderCatalogo, renderCarrito } from "./view.js";
import { validarFormulario, activarValidacionEnVivo } from "./validation.js";

const $ = (sel) => document.querySelector(sel);

// =============================================================
// INICIALIZACIÓN
// =============================================================
async function init() {
  // 1) Persistencia: carga carrito desde localStorage
  cargarCarrito();

  // 2) sessionStorage: registra visita
  const visitas = registrarVisita();
  console.log(`Visitas en esta sesión: ${visitas}`);

  // 3) Renderiza carrito (puede estar vacío o con datos previos)
  renderCarrito(actualizarCantidad, eliminarProducto);
  conectarEventosCarrito();

  // 4) Carga catálogo desde JSON
  try {
    const productos = await cargarProductos();
    renderCatalogo(productos, manejarAgregar);
  } catch (error) {
    $("#status-catalogo").textContent =
      "❌ Error al cargar el menú. Verifica tu conexión.";
    $("#status-catalogo").classList.add("error");
  }

  // 5) Validación de formulario
  const form = $("#form-contacto");
  activarValidacionEnVivo(form);
  form.addEventListener("submit", manejarEnvioFormulario);

  // 6) Service Worker (PWA)
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(err => {
      console.warn("SW no registrado:", err);
    });
  }
}

// =============================================================
// HANDLERS
// =============================================================
function manejarAgregar(producto) {
  agregarProducto(producto);
  renderCarrito(actualizarCantidad, eliminarProducto);
  conectarEventosCarrito();
}

function conectarEventosCarrito() {
  const btnVaciar = $("#btn-vaciar");
  if (btnVaciar) {
    btnVaciar.onclick = () => {
      if (confirm("¿Seguro que deseas vaciar el carrito?")) {
        vaciarCarrito();
        renderCarrito(actualizarCantidad, eliminarProducto);
        conectarEventosCarrito();
      }
    };
  }
}

async function manejarEnvioFormulario(e) {
  e.preventDefault();
  const form = e.target;
  const feedback = $("#form-feedback");

  if (obtenerCarrito().length === 0) {
    feedback.textContent = "⚠️ Agrega productos al carrito antes de confirmar.";
    feedback.className = "feedback error";
    return;
  }

  if (!validarFormulario(form)) {
    feedback.textContent = "❌ Por favor corrige los errores en el formulario.";
    feedback.className = "feedback error";
    return;
  }

  // Recoge datos
  const datos = {
    nombre: $("#nombre").value.trim(),
    email: $("#email").value.trim(),
    telefono: $("#telefono").value.trim(),
    cedula: $("#cedula").value.trim(),
    items: obtenerCarrito(),
    totales: calcularTotales()
  };

  // Guarda en IndexedDB (historial de pedidos)
  const guardado = await guardarPedido(datos);

  if (guardado) {
    feedback.innerHTML = `
      ✅ ¡Pedido confirmado, <strong>${datos.nombre}</strong>!<br>
      Total: <strong>$${datos.totales.total}</strong><br>
      Te contactaremos al ${datos.telefono}.
    `;
    feedback.className = "feedback ok";

    // Limpia
    vaciarCarrito();
    renderCarrito(actualizarCantidad, eliminarProducto);
    conectarEventosCarrito();
    form.reset();
  } else {
    feedback.textContent = "❌ Error al guardar el pedido. Intenta de nuevo.";
    feedback.className = "feedback error";
  }
}

// Arranca la app
init();