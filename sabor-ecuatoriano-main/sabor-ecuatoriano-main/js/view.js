// ===== Vista: renderizado del catálogo y del carrito =====

import {
  obtenerCarrito,
  calcularTotales,
  obtenerUltimaActualizacion
} from "./cart.js";

// Helpers cortos
const $ = (sel) => document.querySelector(sel);

/**
 * Renderiza el catálogo de productos como tarjetas.
 */
export function renderCatalogo(productos, onAgregar) {
  const lista = $("#lista-productos");
  const status = $("#status-catalogo");
  lista.innerHTML = "";

  if (!productos || productos.length === 0) {
    status.textContent = "No hay productos disponibles.";
    return;
  }

  status.textContent = "";

  productos.forEach(p => {
    const li = document.createElement("li");
    li.className = "tarjeta";

    // Imagen con manejo de error
    const imgWrap = document.createElement("div");
    imgWrap.className = "tarjeta-img-wrap";

    const img = document.createElement("img");
    img.className = "tarjeta-img";
    img.src = p.imagen;
    img.alt = "Foto de " + p.nombre;
    img.loading = "lazy";

    img.onerror = function () {
      img.style.display = "none";
      const placeholder = document.createElement("div");
      placeholder.className = "tarjeta-img-placeholder";
      placeholder.textContent = "🍽️";
      imgWrap.appendChild(placeholder);
    };

    imgWrap.appendChild(img);

    // Cuerpo de la tarjeta
    const body = document.createElement("div");
    body.className = "tarjeta-body";
    body.innerHTML = `
      <span class="tarjeta-categoria">${p.categoria}</span>
      <h3 class="tarjeta-titulo">${p.nombre}</h3>
      <p class="tarjeta-desc">${p.descripcion}</p>
      <p class="tarjeta-precio">$${p.precio.toFixed(2)}</p>
    `;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary";
    btn.textContent = "Agregar al carrito";
    btn.setAttribute("aria-label", `Agregar ${p.nombre} al carrito`);
    btn.addEventListener("click", () => onAgregar(p));

    body.appendChild(btn);

    li.appendChild(imgWrap);
    li.appendChild(body);
    lista.appendChild(li);
  });
}

/**
 * Renderiza el contenido del carrito.
 */
export function renderCarrito(onActualizar, onEliminar) {
  const contenido = $("#carrito-contenido");
  const resumen = $("#carrito-resumen");
  const navCount = $("#nav-count");
  const items = obtenerCarrito();
  const totales = calcularTotales();

  navCount.textContent = totales.cantidadItems;

  if (items.length === 0) {
    contenido.innerHTML = '<p class="muted">Aún no has agregado platos.</p>';
    resumen.hidden = true;
    return;
  }

  // Tabla del carrito
  let html = `
    <table class="carrito-tabla" aria-label="Productos en el carrito">
      <thead>
        <tr>
          <th scope="col">Producto</th>
          <th scope="col">Precio</th>
          <th scope="col">Cantidad</th>
          <th scope="col">Subtotal</th>
          <th scope="col">Acción</th>
        </tr>
      </thead>
      <tbody>
  `;

  items.forEach(item => {
    const subtotalItem = (item.precio * item.cantidad).toFixed(2);
    html += `
      <tr>
        <td>${item.nombre}</td>
        <td>$${item.precio.toFixed(2)}</td>
        <td>
          <div class="cantidad-control">
            <button type="button" class="btn-icon" data-accion="restar" data-id="${item.id}" aria-label="Disminuir cantidad de ${item.nombre}">−</button>
            <span aria-live="polite">${item.cantidad}</span>
            <button type="button" class="btn-icon" data-accion="sumar" data-id="${item.id}" aria-label="Aumentar cantidad de ${item.nombre}">+</button>
          </div>
        </td>
        <td>$${subtotalItem}</td>
        <td>
          <button type="button" class="btn-icon" data-accion="eliminar" data-id="${item.id}" aria-label="Eliminar ${item.nombre} del carrito">🗑️</button>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  contenido.innerHTML = html;

  // Totales
  $("#subtotal").textContent = totales.subtotal;
  $("#iva").textContent = totales.iva;
  $("#total").textContent = totales.total;
  resumen.hidden = false;

  // Delegación de eventos para botones de cantidad y eliminar
  contenido.querySelectorAll("[data-accion]").forEach(btn => {
    const id = parseInt(btn.dataset.id, 10);
    const accion = btn.dataset.accion;
    btn.addEventListener("click", () => {
      const item = items.find(i => i.id === id);
      if (accion === "sumar") onActualizar(id, item.cantidad + 1);
      if (accion === "restar") onActualizar(id, item.cantidad - 1);
      if (accion === "eliminar") onEliminar(id);
    });
  });

  // Mostrar última actualización (cookie)
  const fecha = obtenerUltimaActualizacion();
  if (fecha) {
    const f = new Date(fecha);
    $("#ultima-actualizacion").textContent =
      `Última actualización: ${f.toLocaleString("es-EC")}`;
  }
}