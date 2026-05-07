// ===== Repositorio: carga el catálogo desde productos.json =====

const URL_PRODUCTOS = "./data/products.json";

/**
 * Carga los productos desde el archivo JSON local.
 * Usa Fetch + async/await + try/catch (Semana 4).
 */
export async function cargarProductos() {
  try {
    const respuesta = await fetch(URL_PRODUCTOS);
    if (!respuesta.ok) {
      throw new Error(`HTTP ${respuesta.status}`);
    }
    const productos = await respuesta.json();
    return productos;
  } catch (error) {
    console.error("Error al cargar productos:", error.message);
    throw error;
  }
}