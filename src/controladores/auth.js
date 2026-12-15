function regenerarYGuardarSesion(req, usuario) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((errRegen) => {
      if (errRegen) return reject(errRegen);
      req.session.usuario = { id: usuario.id, email: usuario.email };
      req.session.save((errSave) => {
        if (errSave) return reject(errSave);
        resolve();
      });
    });
  });
}

function destruirSesion(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    req.session.destroy((err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

function crearControladorAuth(servicioUsuarios) {
  return {
    // --- WEB ---
    mostrarRegistro: (req, res) => {
      res.status(200).render("auth/registro", {
        titulo: "Reservas de Salas",
        seccion: "Crear cuenta",
        error: null,
        mensaje: null,
        email: "",
      });
    },

    registrarWeb: async (req, res, next) => {
      const cuerpo = req.body && typeof req.body === "object" ? req.body : {};
      const email = typeof cuerpo.email === "string" ? cuerpo.email.trim() : "";

      try {
        await servicioUsuarios.registrar(cuerpo);
        return res.status(201).render("auth/registro", {
          titulo: "Reservas de Salas",
          seccion: "Crear cuenta",
          error: null,
          mensaje: "Cuenta creada correctamente. Ya podés iniciar sesión.",
          email: "",
        });
      } catch (error) {
        if (error.tipo === "DATOS_INVALIDOS") {
          return res.status(400).render("auth/registro", {
            titulo: "Reservas de Salas",
            seccion: "Crear cuenta",
            error: error.message,
            mensaje: null,
            email,
          });
        }
        if (error.tipo === "EMAIL_DUPLICADO") {
          return res.status(409).render("auth/registro", {
            titulo: "Reservas de Salas",
            seccion: "Crear cuenta",
            error: error.message,
            mensaje: null,
            email,
          });
        }
        next(error);
      }
    },

    mostrarLogin: (req, res) => {
      res.status(200).render("auth/login", {
        titulo: "Reservas de Salas",
        seccion: "Iniciar sesión",
        error: null,
        email: "",
      });
    },

    loginWeb: async (req, res, next) => {
      const cuerpo = req.body && typeof req.body === "object" ? req.body : {};
      const email = typeof cuerpo.email === "string" ? cuerpo.email.trim() : "";

      try {
        const usuario = await servicioUsuarios.autenticar(cuerpo);
        await regenerarYGuardarSesion(req, usuario);
        return res.redirect(303, "/reservas");
      } catch (error) {
        if (error.tipo === "DATOS_INVALIDOS") {
          return res.status(400).render("auth/login", {
            titulo: "Reservas de Salas",
            seccion: "Iniciar sesión",
            error: error.message,
            email,
          });
        }
        if (error.tipo === "CREDENCIALES_INVALIDAS") {
          return res.status(401).render("auth/login", {
            titulo: "Reservas de Salas",
            seccion: "Iniciar sesión",
            error: error.message,
            email,
          });
        }
        next(error);
      }
    },

    salirWeb: async (req, res, next) => {
      try {
        await destruirSesion(req);
        res.clearCookie("reservas.sid");
        return res.redirect(303, "/reservas");
      } catch (error) {
        next(error);
      }
    },

    // --- API ---
    registrarAPI: async (req, res, next) => {
      try {
        const usuario = await servicioUsuarios.registrar(req.body);
        return res.status(201).json(usuario);
      } catch (error) {
        if (error.tipo === "DATOS_INVALIDOS") {
          return res.status(400).json({ error: error.message });
        }
        if (error.tipo === "EMAIL_DUPLICADO") {
          return res.status(409).json({ error: error.message });
        }
        next(error);
      }
    },

    loginAPI: async (req, res, next) => {
      try {
        const usuario = await servicioUsuarios.autenticar(req.body);
        await regenerarYGuardarSesion(req, usuario);
        return res.status(200).json(usuario);
      } catch (error) {
        if (error.tipo === "DATOS_INVALIDOS") {
          return res.status(400).json({ error: error.message });
        }
        if (error.tipo === "CREDENCIALES_INVALIDAS") {
          return res.status(401).json({ error: error.message });
        }
        next(error);
      }
    },

    obtenerSesionAPI: (req, res) => {
      if (!req.session || !req.session.usuario) {
        return res.status(401).json({ error: "No hay una sesión activa." });
      }
      return res.status(200).json(req.session.usuario);
    },

    salirAPI: async (req, res, next) => {
      try {
        await destruirSesion(req);
        res.clearCookie("reservas.sid");
        return res.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  };
}

module.exports = { crearControladorAuth };
