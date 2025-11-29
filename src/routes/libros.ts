import express from "express";
import { libros, generateId } from "../database";
import { verificarAuth } from "../auth";

export const librosRouter = express.Router();

// CREATE Libro
librosRouter.post("/", function (req: any, res: any) {
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  if (!usuarioAuth.permisos.crearLibros) {
    res.status(403).json({ message: "No tienes permiso para crear libros" });
    return;
  }

  const { nombre, autor, genero, fechaPublicacion, casaEditorial } = req.body;

  if (!nombre || !autor || !genero || !fechaPublicacion || !casaEditorial) {
    res.status(400).json({ message: "Faltan datos obligatorios" });
    return;
  }

  const nuevoLibro = {
    id: generateId(),
    nombre: nombre,
    autor: autor,
    genero: genero,
    fechaPublicacion: fechaPublicacion,
    casaEditorial: casaEditorial,
    disponible: true,
    inhabilitado: false
  };

  libros.push(nuevoLibro);

  res.status(201).json({
    message: "Libro creado",
    libro: nuevoLibro
  });
});

// READ Libro (1)
librosRouter.get("/:id", function (req: any, res: any) {
  const { id } = req.params;

  const libro = libros.find(l => l.id === id && !l.inhabilitado);

  if (!libro) {
    res.status(404).json({ message: "Libro no encontrado" });
    return;
  }

  res.status(200).json({ libro: libro });
});

// UPDATE Libro
librosRouter.patch("/:id", function (req: any, res: any) {
  const { id } = req.params;
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  const libro = libros.find(l => l.id === id && !l.inhabilitado);

  if (!libro) {
    res.status(404).json({ message: "Libro no encontrado" });
    return;
  }

  const { nombre, autor, genero, fechaPublicacion, casaEditorial, disponible } = req.body;

  // Si se modifican campos de información, verificar permisos
  if (nombre || autor || genero || fechaPublicacion || casaEditorial) {
    if (!usuarioAuth.permisos.modificarLibros) {
      res.status(403).json({ message: "No tienes permiso" });
      return;
    }
  }

  if (nombre) libro.nombre = nombre;
  if (autor) libro.autor = autor;
  if (genero) libro.genero = genero;
  if (fechaPublicacion) libro.fechaPublicacion = fechaPublicacion;
  if (casaEditorial) libro.casaEditorial = casaEditorial;
  if (disponible !== undefined) libro.disponible = disponible;

  res.status(200).json({
    message: "Libro actualizado",
    libro: libro
  });
});

// DELETE Libro (Soft Delete)
librosRouter.delete("/:id", function (req: any, res: any) {
  const { id } = req.params;
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  if (!usuarioAuth.permisos.inhabilitarLibros) {
    res.status(403).json({ message: "No tienes permiso" });
    return;
  }

  const libro = libros.find(l => l.id === id);

  if (!libro) {
    res.status(404).json({ message: "Libro no encontrado" });
    return;
  }

  libro.inhabilitado = true;

  res.status(200).json({ message: "Libro inhabilitado" });
});



