function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function crearErrorCriterio(mensaje) {
  const err = new Error(mensaje);
  err.tipo = "CRITERIO_INVALIDO";
  return err;
}

function leerCriterios(query = {}) {
  const permitidos = ["q", "sala", "orden", "pagina", "limite"];
  const claves = Object.keys(query);

  // 1. Claves desconocidas
  const extras = claves.filter((k) => !permitidos.includes(k));
  if (extras.length > 0) {
    throw crearErrorCriterio(
      "Se enviaron parámetros no permitidos en la consulta.",
    );
  }

  // 2. Parámetros repetidos o tipos no textuales
  for (const key of claves) {
    const valor = query[key];
    if (Array.isArray(valor)) {
      throw crearErrorCriterio(`El parámetro "${key}" no puede repetirse.`);
    }
    if (typeof valor !== "string") {
      throw crearErrorCriterio(`El parámetro "${key}" debe ser texto.`);
    }
  }

  // 3. q (fragmento literal de estudiante, max 60)
  const q = query.q !== undefined ? query.q.trim() : "";
  if (q.length > 60) {
    throw crearErrorCriterio(
      "El parámetro q no puede superar los 60 caracteres.",
    );
  }

  // 4. sala (igualdad exacta tras trim, max 80)
  const sala = query.sala !== undefined ? query.sala.trim() : "";
  if (sala.length > 80) {
    throw crearErrorCriterio(
      "El parámetro sala no puede superar los 80 caracteres.",
    );
  }

  // 5. orden (vacío es inválido; predeterminado: estudiante)
  const ordenesPermitidos = ["estudiante", "personas-asc", "personas-desc"];
  let orden = "estudiante";
  if (query.orden !== undefined) {
    const ordenLimpio = query.orden.trim();
    if (!ordenesPermitidos.includes(ordenLimpio)) {
      throw crearErrorCriterio(
        "El orden debe ser estudiante, personas-asc o personas-desc.",
      );
    }
    orden = ordenLimpio;
  }

  // 6. pagina (entero 1..1000, predeterminado 1)
  let pagina = 1;
  if (query.pagina !== undefined) {
    const pagTexto = query.pagina.trim();
    const numPagina = Number(pagTexto);
    if (
      pagTexto === "" ||
      !Number.isInteger(numPagina) ||
      numPagina < 1 ||
      numPagina > 1000
    ) {
      throw crearErrorCriterio("La página debe ser un entero entre 1 y 1000.");
    }
    pagina = numPagina;
  }

  // 7. limite (entero 1..20, predeterminado 2)
  let limite = 2;
  if (query.limite !== undefined) {
    const limTexto = query.limite.trim();
    const numLimite = Number(limTexto);
    if (
      limTexto === "" ||
      !Number.isInteger(numLimite) ||
      numLimite < 1 ||
      numLimite > 20
    ) {
      throw crearErrorCriterio("El límite debe ser un entero entre 1 y 20.");
    }
    limite = numLimite;
  }

  return {
    q,
    qRegex: q ? new RegExp(escaparRegex(q), "i") : null,
    sala,
    orden,
    pagina,
    limite,
  };
}

module.exports = { leerCriterios, escaparRegex };
