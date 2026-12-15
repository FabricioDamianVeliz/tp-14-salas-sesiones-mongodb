const { Buffer } = require("node:buffer");
const bcrypt = require("bcryptjs");
const Usuario = require("../modelos/usuario.js");

function crearErrorAuth(mensaje, tipo) {
  const err = new Error(mensaje);
  err.tipo = tipo;
  return err;
}

function validarCredenciales(datos = {}) {
  if (!datos || typeof datos !== "object") {
    throw crearErrorAuth("Datos inválidos.", "DATOS_INVALIDOS");
  }

  const { email, clave } = datos;

  if (typeof email !== "string" || typeof clave !== "string") {
    throw crearErrorAuth(
      "Email y contraseña deben ser texto.",
      "DATOS_INVALIDOS",
    );
  }

  const emailNormalizado = email.trim().toLowerCase();
  if (
    !emailNormalizado ||
    !emailNormalizado.includes("@") ||
    emailNormalizado.length > 120
  ) {
    throw crearErrorAuth(
      "El email no tiene un formato válido.",
      "DATOS_INVALIDOS",
    );
  }

  if (clave.length < 12) {
    throw crearErrorAuth(
      "La contraseña debe tener al menos 12 caracteres.",
      "DATOS_INVALIDOS",
    );
  }

  if (Buffer.byteLength(clave, "utf8") > 72) {
    throw crearErrorAuth(
      "La contraseña no puede superar los 72 bytes.",
      "DATOS_INVALIDOS",
    );
  }

  return { email: emailNormalizado, clave };
}

function crearServicioUsuarios() {
  return {
    prepararIndices: async () => {
      await Usuario.init();
    },

    registrar: async (datos) => {
      const { email, clave } = validarCredenciales(datos);
      const claveHash = await bcrypt.hash(clave, 10);

      try {
        const nuevo = new Usuario({ email, claveHash });
        const guardado = await nuevo.save();
        return {
          id: guardado._id.toString(),
          email: guardado.email,
        };
      } catch (error) {
        if (error.code === 11000) {
          throw crearErrorAuth(
            "El email ya está registrado.",
            "EMAIL_DUPLICADO",
          );
        }
        throw error;
      }
    },

    autenticar: async (datos) => {
      const { email, clave } = validarCredenciales(datos);
      const usuario = await Usuario.findOne({ email }).select("+claveHash");

      if (!usuario) {
        throw crearErrorAuth(
          "Credenciales inválidas.",
          "CREDENCIALES_INVALIDAS",
        );
      }

      const coincide = await bcrypt.compare(clave, usuario.claveHash);
      if (!coincide) {
        throw crearErrorAuth(
          "Credenciales inválidas.",
          "CREDENCIALES_INVALIDAS",
        );
      }

      return {
        id: usuario._id.toString(),
        email: usuario.email,
      };
    },
  };
}

module.exports = { crearServicioUsuarios };
