// ===== Validaciones de formulario con expresiones regulares =====

// Regex (Semana 5)
const REGEX_NOMBRE = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{3,50}$/;
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_TELEFONO = /^\d{10}$/;
const REGEX_CEDULA = /^\d{10}$/;

const reglas = {
  nombre: {
    regex: REGEX_NOMBRE,
    mensaje: "El nombre debe tener entre 3 y 50 letras."
  },
  email: {
    regex: REGEX_EMAIL,
    mensaje: "El correo no tiene un formato válido."
  },
  telefono: {
    regex: REGEX_TELEFONO,
    mensaje: "El teléfono debe tener exactamente 10 dígitos."
  },
  cedula: {
    regex: REGEX_CEDULA,
    mensaje: "La cédula debe tener exactamente 10 dígitos."
  }
};

/**
 * Valida un campo individual y actualiza ARIA + UI.
 */
export function validarCampo(input) {
  const id = input.id;
  const regla = reglas[id];
  if (!regla) return true;

  const valor = input.value.trim();
  const valido = regla.regex.test(valor);
  const errorEl = document.getElementById(`err-${id}`);

  input.setAttribute("aria-invalid", !valido);
  input.classList.toggle("valido", valido && valor.length > 0);

  if (!valido) {
    errorEl.textContent = regla.mensaje;
  } else {
    errorEl.textContent = "";
  }

  return valido;
}

/**
 * Valida todos los campos del formulario.
 */
export function validarFormulario(form) {
  const inputs = form.querySelectorAll("input");
  let todoValido = true;
  inputs.forEach(input => {
    if (!validarCampo(input)) todoValido = false;
  });
  return todoValido;
}

/**
 * Conecta validación en tiempo real (evento input).
 */
export function activarValidacionEnVivo(form) {
  form.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", () => validarCampo(input));
    input.addEventListener("blur", () => validarCampo(input));
  });
}