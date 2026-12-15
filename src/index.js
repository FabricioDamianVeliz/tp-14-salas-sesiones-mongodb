const { cargarConfiguracion } = require("./config/entorno.js");
const { conectarBD, desconectarBD } = require("./config/base-datos.js");
const { crearServicioReservas } = require("./servicios/reservas.js");
const { crearServicioUsuarios } = require("./servicios/usuarios.js");
const { crearApp } = require("./app.js");

async function iniciarServidor() {
  try {
    const config = cargarConfiguracion();
    const sessionSecret = process.env.SESSION_SECRET;

    if (!sessionSecret || sessionSecret.trim() === "") {
      throw new Error(
        "Falta la variable de entorno SESSION_SECRET en el archivo .env.",
      );
    }

    // 1. Esperar la conexión a MongoDB Atlas antes de escuchar el puerto
    await conectarBD();
    console.log("Conectado a MongoDB Atlas correctamente.");

    // 2. Instanciar servicios y preparar índice único de Usuario antes de recibir tráfico
    const servicioReservas = crearServicioReservas();
    const servicioUsuarios = crearServicioUsuarios();
    await servicioUsuarios.prepararIndices();

    // 3. Crear aplicación Express con sesiones y rutas protegidas
    const app = crearApp(
      servicioReservas,
      servicioUsuarios,
      config.entorno,
      sessionSecret.trim(),
    );

    // 4. Iniciar servidor HTTP
    const servidor = app.listen(config.puerto, () => {
      console.log(
        `Servidor escuchando en http://localhost:${config.puerto} (Entorno: ${config.entorno})`,
      );
    });

    // 5. Cierre ordenado ante señales SIGINT y SIGTERM
    const cerrarServidor = async (senal) => {
      console.log(
        `\nSeñal ${senal} recibida. Cerrando servidor y conexión a base de datos...`,
      );
      servidor.close(async () => {
        await desconectarBD();
        console.log("Conexión a MongoDB cerrada. Proceso finalizado.");
        process.exit(0);
      });
    };

    process.on("SIGINT", () => cerrarServidor("SIGINT"));
    process.on("SIGTERM", () => cerrarServidor("SIGTERM"));
  } catch (error) {
    console.error(
      "Fallo crítico al arrancar el servidor:",
      error.name,
      "-",
      error.message,
    );
    process.exit(1);
  }
}

iniciarServidor();
