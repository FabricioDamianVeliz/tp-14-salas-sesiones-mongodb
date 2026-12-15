# Trabajo Práctico 14 - Reservas con autenticación y sesiones

## 1. Origen del Proyecto y Alcance

- **Origen de la copia**: Parte de una copia funcional del Trabajo Práctico 13 (`tp-13-salas-consultas-web-mongodb`), renombrada a `tp-14-salas-sesiones-mongodb`.
- **Alcance del TP 14**: Se incorporan registro de usuarios, inicio y cierre de sesión con sesiones persistentes en MongoDB y protección de todas las operaciones de escritura tanto en la aplicación web como en la API.
- **Funcionalidades heredadas**: Se mantienen intactos el dominio de Reservas, el CRUD completo (web y API), las validaciones de negocio, `/estado`, la búsqueda por fragmento literal (`q`), el filtro exacto por `sala`, el ordenamiento y la paginación. Las consultas permanecen públicas; cualquier usuario autenticado puede realizar escrituras.

## 2. Entorno, Instalación y Variables

- **Base de datos**: MongoDB Atlas (Clúster Free M0), base de datos `reservas_salas_u14`, colecciones `reservas`, `usuarios` y `sesiones` (reutilizando la conexión activa de Mongoose).
- **Dependencias principales**: `express`, `mongoose`, `ejs`, `express-ejs-layouts`, `morgan`, `bcryptjs` (`3.0.3`), `express-session` (`1.18.2`) y `connect-mongo` (`5.1.0`).
- **Cookie de sesión**: `reservas.sid` (`HttpOnly`, `SameSite: Lax`, duración de 1 hora, `Secure` activado solo en producción).

### Instalación

1. Clonar el repositorio e instalar dependencias respetando el lockfile:
   ```bash
   npm ci
   ```
