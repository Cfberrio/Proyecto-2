# Backend de Biblioteca

Sistema simple de biblioteca para reservar libros.

## Estructura

```
src/
├── index.ts              
├── database.ts           
├── auth.ts               
└── routes/               
    ├── usuarios.ts
    ├── libros.ts
    ├── libros-busqueda.ts
    └── reservas.ts
```

## Como usar

```bash
npm install
npm run build
npm start
```

El servidor corre en http://localhost:3000

## Endpoints

### Usuarios
- POST /usuarios - registrar usuario
- POST /usuarios/login - iniciar sesión
- GET /usuarios/:id - ver perfil
- PATCH /usuarios/:id - actualizar perfil
- DELETE /usuarios/:id - desactivar usuario

### Libros
- POST /libros - crear libro (necesita permisos)
- GET /libros/:id - ver libro
- GET /libros - buscar libros
- PATCH /libros/:id - editar libro
- DELETE /libros/:id - desactivar libro

### Reservas
- POST /reservas - hacer reserva
- GET /reservas/libro/:id - ver reservas de un libro
- GET /reservas/usuario/:id - ver mis reservas
- PATCH /reservas/:id/entregar - devolver libro

## Ejemplo de uso

Crear admin:
```json
POST /usuarios
{
  "nombre": "Admin",
  "correo": "admin@biblioteca.com",
  "contraseña": "admin123",
  "permisos": {
    "crearLibros": true,
    "modificarLibros": true,
    "inhabilitarLibros": true,
    "modificarUsuarios": true,
    "inhabilitarUsuarios": true
  }
}
```

Login:
```json
POST /usuarios/login
{
  "correo": "admin@biblioteca.com",
  "contraseña": "admin123"
}
```

Crear libro (con token en header Authorization):
```json
POST /libros
{
  "nombre": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "genero": "Ficción",
  "fechaPublicacion": "1967",
  "casaEditorial": "Sudamericana"
}
```




