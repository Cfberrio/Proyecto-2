# Guía de Uso - Backend Biblioteca

## Cómo está Organizado el Código

El proyecto está dividido en varios archivos para que sea más fácil de entender:

### 📁 Estructura de Carpetas

```
src/
├── index.ts                    ← Archivo principal
├── database.ts                 ← Donde se guardan los datos
├── auth.ts                     ← Verificación de autenticación
└── routes/                     ← Carpeta de rutas/endpoints
    ├── usuarios.ts             ← Endpoints de usuarios
    ├── libros.ts               ← Endpoints de libros
    ├── libros-busqueda.ts      ← Búsqueda de libros
    └── reservas.ts             ← Endpoints de reservas
```

### 📄 Explicación de Cada Archivo

#### `database.ts` - Base de Datos
Contiene 3 arrays donde se guardan los datos:
```typescript
usuarios[]   // Lista de usuarios
libros[]     // Lista de libros
reservas[]   // Lista de reservas
```
Y la función `generateId()` para crear IDs únicos.

#### `auth.ts` - Autenticación
Contiene la función `verificarAuth()` que:
1. Revisa si el usuario envió un token
2. Busca el token en la lista de usuarios
3. Retorna el usuario si el token es válido

#### `routes/usuarios.ts` - Endpoints de Usuarios
5 endpoints:
- POST `/usuarios` → Registrar usuario
- POST `/usuarios/login` → Login
- GET `/usuarios/:id` → Ver usuario
- PATCH `/usuarios/:id` → Actualizar usuario
- DELETE `/usuarios/:id` → Inhabilitar usuario

#### `routes/libros.ts` - Endpoints de Libros
4 endpoints:
- POST `/libros` → Crear libro
- GET `/libros/:id` → Ver un libro
- PATCH `/libros/:id` → Actualizar libro
- DELETE `/libros/:id` → Inhabilitar libro

#### `routes/libros-busqueda.ts` - Búsqueda
1 endpoint:
- GET `/libros` → Buscar libros con filtros

Este está separado porque tiene mucha lógica de filtros.

#### `routes/reservas.ts` - Reservas
4 endpoints:
- POST `/reservas` → Reservar libro
- GET `/reservas/libro/:id` → Historial de libro
- GET `/reservas/usuario/:id` → Historial de usuario
- PATCH `/reservas/:id/entregar` → Entregar libro

#### `index.ts` - Archivo Principal
Este archivo conecta todo:
1. Importa Express
2. Importa todas las rutas
3. Conecta las rutas a la aplicación
4. Inicia el servidor

## Instalación y Uso

```bash
npm install      # Instalar dependencias
npm run build    # Compilar TypeScript
npm start        # Iniciar servidor
```

## Cómo Probar con Thunder Client

### Paso 1: Crear Admin

**POST** `http://localhost:3000/usuarios`

```json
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

### Paso 2: Login

**POST** `http://localhost:3000/usuarios/login`

```json
{
  "correo": "admin@biblioteca.com",
  "contraseña": "admin123"
}
```

**Copia el token de la respuesta.**

### Paso 3: Crear Libros

**POST** `http://localhost:3000/libros`

Headers: `Authorization: Bearer <tu_token>`

```json
{
  "nombre": "Cien años de soledad",
  "autor": "Gabriel García Márquez",
  "genero": "Realismo mágico",
  "fechaPublicacion": "1967",
  "casaEditorial": "Sudamericana"
}
```

Crea 3-4 libros diferentes.

### Paso 4: Buscar Libros

**GET** `http://localhost:3000/libros`

Sin headers (no necesita token).

### Paso 5: Buscar con Filtros

**GET** `http://localhost:3000/libros?disponible=true&pagina=1&librosPorPagina=5`

**GET** `http://localhost:3000/libros?genero=Realismo`

### Paso 6: Crear Usuario Normal

**POST** `http://localhost:3000/usuarios`

```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@ejemplo.com",
  "contraseña": "juan123"
}
```

### Paso 7: Login Usuario Normal

**POST** `http://localhost:3000/usuarios/login`

```json
{
  "correo": "juan@ejemplo.com",
  "contraseña": "juan123"
}
```

Guarda este token también.

### Paso 8: Reservar Libro

**POST** `http://localhost:3000/reservas`

Headers: `Authorization: Bearer <token_de_juan>`

```json
{
  "libroId": "1"
}
```

### Paso 9: Ver Historial

**GET** `http://localhost:3000/reservas/usuario/2`

Headers: `Authorization: Bearer <token_de_juan>`

### Paso 10: Entregar Libro

**PATCH** `http://localhost:3000/reservas/1/entregar`

Headers: `Authorization: Bearer <token_de_juan>`

## Cómo Funciona la Autenticación

1. Usuario hace login
2. Se genera un token: `token_1_1234567890`
3. El token se guarda en el objeto del usuario
4. Para acceder a endpoints protegidos, se envía el token en el header
5. La función `verificarAuth()` busca el token en la lista de usuarios

## Códigos HTTP

- **200** - OK
- **201** - Creado
- **400** - Faltan datos
- **401** - No autorizado (sin token o token inválido)
- **403** - Prohibido (sin permisos)
- **404** - No encontrado
- **409** - Conflicto (correo ya existe)

## Permisos

Un usuario tiene estos permisos (true/false):

- `crearLibros` - Puede crear libros
- `modificarLibros` - Puede modificar información de libros
- `inhabilitarLibros` - Puede inhabilitar libros
- `modificarUsuarios` - Puede modificar cualquier usuario
- `inhabilitarUsuarios` - Puede inhabilitar usuarios

Los usuarios normales (sin permisos) solo pueden:
- Ver libros
- Reservar libros
- Ver sus propias reservas
- Modificar su propia información
- Inhabilitarse a sí mismos

## Filtros de Búsqueda

En `GET /libros` puedes usar:

- `?genero=Ficción` - busca por género
- `?autor=García` - busca por autor
- `?nombre=años` - busca por nombre del libro
- `?disponible=true` - solo libros disponibles
- `?fechaPublicacion=1967` - por año
- `?casaEditorial=Sud` - por editorial
- `?pagina=2` - página 2
- `?librosPorPagina=5` - 5 libros por página
- `?incluirInhabilitados=true` - incluir libros inhabilitados

Puedes combinarlos:
```
GET /libros?genero=Ficción&disponible=true&pagina=1
```

## Soft Delete

Cuando "borras" algo, en realidad solo se marca como `inhabilitado: true`.

Por ejemplo, un usuario inhabilitado:
```json
{
  "id": "1",
  "nombre": "Juan",
  "correo": "juan@ejemplo.com",
  "inhabilitado": true    ← Marcado como inhabilitado
}
```

Los endpoints por defecto NO muestran entidades inhabilitadas.
