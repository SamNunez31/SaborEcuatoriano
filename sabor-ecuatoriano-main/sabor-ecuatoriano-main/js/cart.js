// ===== Carrito: lógica + persistencia con 4 mecanismos =====
// localStorage  -> productos del carrito (permanente)
// sessionStorage-> contador de visitas a esta sesión
// IndexedDB     -> historial de pedidos confirmados
// cookies       -> última fecha de actualización

const KEY_CARRITO = "sabor_ecuatoriano_carrito";
const KEY_VISITAS = "sabor_ecuatoriano_visitas";
const DB_NAME = "SaborEcuatorianoDB";
const STORE = "pedidos";

// ----- Estado en memoria -----
let carrito = []; // [{ id, nombre, precio, cantidad }]

// =============================================================
// localStorage: carrito persistente
// =============================================================
export function cargarCarrito() {
  try {
    const data = localStorage.getItem(KEY_CARRITO);
    carrito = data ? JSON.parse(data) : [];
  } catch {
    carrito = [];
  }
  return carrito;
}

function guardarCarrito() {
  localStorage.setItem(KEY_CARRITO, JSON.stringify(carrito));
  registrarFechaCookie(); // se actualiza cada cambio
}

// =============================================================
// sessionStorage: contador de visitas a la sesión
// =============================================================
export function registrarVisita() {
  const actual = parseInt(sessionStorage.getItem(KEY_VISITAS) || "0", 10);
  sessionStorage.setItem(KEY_VISITAS, actual + 1);
  return actual + 1;
}

// =============================================================
// Cookies: última fecha de actualización
// =============================================================
function registrarFechaCookie() {
  const fecha = new Date().toISOString();
  // max-age en segundos (1 día), SameSite recomendado
  document.cookie = `ultimaActualizacion=${fecha}; max-age=86400; path=/; SameSite=Strict`;
}

export function obtenerUltimaActualizacion() {
  const cookies = document.cookie.split(";").map(c => c.trim());
  const cookie = cookies.find(c => c.startsWith("ultimaActualizacion="));
  return cookie ? cookie.split("=")[1] : null;
}

// =============================================================
// IndexedDB: historial de pedidos confirmados
// =============================================================
function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function guardarPedido(pedido) {
  try {
    const db = await abrirDB();
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).add({ ...pedido, fecha: new Date().toISOString() });
    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (error) {
    console.error("Error guardando pedido:", error);
    return false;
  }
}

// =============================================================
// API pública del carrito
// =============================================================
export function obtenerCarrito() {
  return [...carrito];
}

export function agregarProducto(producto) {
  const existente = carrito.find(item => item.id === producto.id);
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }
  guardarCarrito();
}

export function actualizarCantidad(id, cantidad) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  if (cantidad <= 0) {
    eliminarProducto(id);
  } else {
    item.cantidad = cantidad;
    guardarCarrito();
  }
}

export function eliminarProducto(id) {
  carrito = carrito.filter(item => item.id !== id);
  guardarCarrito();
}

export function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
}

export function calcularTotales() {
  const subtotal = carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  const iva = subtotal * 0.15;
  const total = subtotal + iva;
  const cantidadItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  return {
    subtotal: subtotal.toFixed(2),
    iva: iva.toFixed(2),
    total: total.toFixed(2),
    cantidadItems
  };
}