const mongoose = require("mongoose");
const Reserva = require("../modelos/reserva.js");

function mapearDocumento(doc) {
  return {
    id: doc._id.toString(),
    estudiante: doc.estudiante,
    email: doc.email,
    sala: doc.sala,
    fecha: doc.fecha,
    turno: doc.turno,
    personas: doc.personas,
    estado: doc.estado,
  };
}

function crearServicioReservas() {
  return {
    // NUEVO MÉTODO TP 13: Búsqueda literal, filtro exacto, orden y paginación compartidos (Web y API)
    buscar: async (criterios) => {
      const filtro = {};
      if (criterios.qRegex) {
        filtro.estudiante = criterios.qRegex;
      }
      if (criterios.sala) {
        filtro.sala = criterios.sala;
      }

      let opcionesOrden = { estudiante: 1, _id: 1 };
      if (criterios.orden === "personas-asc") {
        opcionesOrden = { personas: 1, _id: 1 };
      } else if (criterios.orden === "personas-desc") {
        opcionesOrden = { personas: -1, _id: 1 };
      }

      const salto = (criterios.pagina - 1) * criterios.limite;
      const total = await Reserva.countDocuments(filtro);
      const paginas = total === 0 ? 0 : Math.ceil(total / criterios.limite);

      const docs = await Reserva.find(filtro)
        .select("estudiante email sala fecha turno personas estado _id")
        .sort(opcionesOrden)
        .skip(salto)
        .limit(criterios.limite)
        .lean();

      return {
        datos: docs.map(mapearDocumento),
        pagina: criterios.pagina,
        limite: criterios.limite,
        total,
        paginas,
      };
    },

    // MÉTODO TP 10: Para listar en la API con filtros, orden y paginación
    consultar: async (sala, orden, pagina, limite) => {
      // 1. Filtro
      const filtro = {};
      if (sala) {
        filtro.sala = sala.trim();
      }

      // 2. Orden (desempate siempre por _id ascendente)
      let opcionesOrden = { estudiante: 1, _id: 1 };
      if (orden === "personas-asc") {
        opcionesOrden = { personas: 1, _id: 1 };
      } else if (orden === "personas-desc") {
        opcionesOrden = { personas: -1, _id: 1 };
      }

      // 3. Paginación y conteo
      const salto = (pagina - 1) * limite;
      const total = await Reserva.countDocuments(filtro);
      const paginas = Math.ceil(total / limite);

      // 4. Búsqueda con Select
      const docs = await Reserva.find(filtro)
        .select("estudiante email sala fecha turno personas estado _id")
        .sort(opcionesOrden)
        .skip(salto)
        .limit(limite)
        .lean();

      return {
        datos: docs.map(mapearDocumento),
        pagina,
        limite,
        total,
        paginas,
      };
    },

    // Mantenemos obtenerTodas intacto
    obtenerTodas: async (filtroSala) => {
      const criterio = {};
      if (filtroSala !== undefined) {
        criterio.sala = String(filtroSala);
      }
      const docs = await Reserva.find(criterio);
      return docs.map(mapearDocumento);
    },

    obtenerPorId: async (id) => {
      if (!mongoose.isValidObjectId(id)) {
        const error = new Error("ID de reserva mal formado");
        error.tipo = "ID_INVALIDO";
        throw error;
      }
      const doc = await Reserva.findById(id);
      if (!doc) {
        return null;
      }
      return mapearDocumento(doc);
    },

    contar: async () => {
      return await Reserva.countDocuments();
    },

    crear: async (datos) => {
      // Copiamos explícitamente solo los 6 campos admitidos (ignora estado o _id del cliente)
      const camposPermitidos = {
        estudiante: datos.estudiante,
        email: datos.email,
        sala: datos.sala,
        fecha: datos.fecha,
        turno: datos.turno,
        personas: datos.personas,
      };
      const nueva = new Reserva(camposPermitidos);
      const guardada = await nueva.save();
      return mapearDocumento(guardada);
    },

    actualizar: async (id, datosValidados) => {
      if (!mongoose.isValidObjectId(id)) {
        const error = new Error("ID de reserva mal formado");
        error.tipo = "ID_INVALIDO";
        throw error;
      }
      // Reemplazo completo (PUT). runValidators obliga a Mongoose a chequear las reglas de nuevo.
      const doc = await Reserva.findByIdAndUpdate(id, datosValidados, {
        new: true,
        runValidators: true,
        upsert: false,
      });
      return doc ? mapearDocumento(doc) : null;
    },

    modificarParcial: async (id, datosValidados) => {
      if (!mongoose.isValidObjectId(id)) {
        const error = new Error("ID de reserva mal formado");
        error.tipo = "ID_INVALIDO";
        throw error;
      }
      // Modificación parcial (PATCH) usando $set.
      const doc = await Reserva.findByIdAndUpdate(
        id,
        { $set: datosValidados },
        { new: true, runValidators: true, upsert: false },
      );
      return doc ? mapearDocumento(doc) : null;
    },

    eliminar: async (id) => {
      if (!mongoose.isValidObjectId(id)) {
        const error = new Error("ID de reserva mal formado");
        error.tipo = "ID_INVALIDO";
        throw error;
      }
      // Borrado físico (DELETE)
      const resultado = await Reserva.findByIdAndDelete(id);
      return resultado !== null; // Retorna true si encontró y borró, false si ya no existía
    },
  };
}

module.exports = { crearServicioReservas };
