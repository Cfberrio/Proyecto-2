import express from "express";
import { usuarios, generateId } from "../database";
import { verificarAuth } from "../auth";

export const usuariosRouter = express.Router();

// CREATE Usuario (Registro)
usuariosRouter.post("/", function (req: any, res: any) {
  const { nombre, correo, contraseña, permisos } = req.body;

  if (!nombre || !correo || !contraseña) {
    res.status(400).json({ message: "Faltan datos obligatorios" });
    return;
  }

  // Verificar que el correo no exista
  const existe = usuarios.find(u => u.correo === correo && !u.inhabilitado);
  if (existe) {
    res.status(409).json({ message: "El correo ya está registrado" });
    return;
  }

  // Crear usuario
  const nuevoUsuario = {
    id: generateId(),
    nombre: nombre,
    correo: correo,
    contraseña: contraseña,
    permisos: permisos || {
      crearLibros: false,
      modificarLibros: false,
      inhabilitarLibros: false,
      modificarUsuarios: false,
      inhabilitarUsuarios: false
    },
    token: "",
    inhabilitado: false
  };

  usuarios.push(nuevoUsuario);

  res.status(201).json({
    message: "Usuario creado",
    usuario: {
      id: nuevoUsuario.id,
      nombre: nuevoUsuario.nombre,
      correo: nuevoUsuario.correo
    }
  });
});

// READ Usuario (Login)
usuariosRouter.post("/login", function (req: any, res: any) {
  const { correo, contraseña } = req.body;

  if (!correo || !contraseña) {
    res.status(400).json({ message: "Faltan correo o contraseña" });
    return;
  }

  const usuario = usuarios.find(u => u.correo === correo && !u.inhabilitado);

  if (!usuario || usuario.contraseña !== contraseña) {
    res.status(401).json({ message: "Credenciales incorrectas" });
    return;
  }

  // Generar token simple
  const token = "token_" + usuario.id + "_" + Date.now();
  usuario.token = token;

  res.status(200).json({
    message: "Login exitoso",
    token: token,
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      permisos: usuario.permisos
    }
  });
});

// READ Usuario
usuariosRouter.get("/:id", function (req: any, res: any) {
  const { id } = req.params;

  const usuario = usuarios.find(u => u.id === id && !u.inhabilitado);

  if (!usuario) {
    res.status(404).json({ message: "Usuario no encontrado" });
    return;
  }

  res.status(200).json({
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo,
      permisos: usuario.permisos
    }
  });
});

// UPDATE Usuario
usuariosRouter.patch("/:id", function (req: any, res: any) {
  const { id } = req.params;
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  // Verificar permisos
  if (usuarioAuth.id !== id && !usuarioAuth.permisos.modificarUsuarios) {
    res.status(403).json({ message: "No tienes permiso" });
    return;
  }

  const usuario = usuarios.find(u => u.id === id && !u.inhabilitado);

  if (!usuario) {
    res.status(404).json({ message: "Usuario no encontrado" });
    return;
  }

  const { nombre, correo, contraseña, permisos } = req.body;

  if (nombre) usuario.nombre = nombre;
  if (correo) usuario.correo = correo;
  if (contraseña) usuario.contraseña = contraseña;
  if (permisos) usuario.permisos = permisos;

  res.status(200).json({
    message: "Usuario actualizado",
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre,
      correo: usuario.correo
    }
  });
});

// DELETE Usuario (Soft Delete)
usuariosRouter.delete("/:id", function (req: any, res: any) {
  const { id } = req.params;
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  // Verificar permisos
  if (usuarioAuth.id !== id && !usuarioAuth.permisos.inhabilitarUsuarios) {
    res.status(403).json({ message: "No tienes permiso" });
    return;
  }

  const usuario = usuarios.find(u => u.id === id);

  if (!usuario) {
    res.status(404).json({ message: "Usuario no encontrado" });
    return;
  }

  usuario.inhabilitado = true;

  res.status(200).json({ message: "Usuario inhabilitado" });
});



