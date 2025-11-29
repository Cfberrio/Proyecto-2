import express from "express";
import { reservas, libros, usuarios, generateId } from "../database";
import { verificarAuth } from "../auth";

export const reservasRouter = express.Router();

// CREATE Reserva
reservasRouter.post("/", function (req: any, res: any) {
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  const { libroId } = req.body;

  if (!libroId) {
    res.status(400).json({ message: "Falta el ID del libro" });
    return;
  }

  const libro = libros.find(l => l.id === libroId && !l.inhabilitado);

  if (!libro) {
    res.status(404).json({ message: "Libro no encontrado" });
    return;
  }

  if (!libro.disponible) {
    res.status(400).json({ message: "Libro no disponible" });
    return;
  }

  const nuevaReserva = {
    id: generateId(),
    libroId: libro.id,
    libroNombre: libro.nombre,
    usuarioId: usuarioAuth.id,
    usuarioNombre: usuarioAuth.nombre,
    fechaReserva: new Date(),
    fechaEntrega: null
  };

  reservas.push(nuevaReserva);
  libro.disponible = false;

  res.status(201).json({
    message: "Reserva creada",
    reserva: nuevaReserva
  });
});

// GET Historial de reservas de un libro
reservasRouter.get("/libro/:libroId", function (req: any, res: any) {
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  const { libroId } = req.params;

  const libro = libros.find(l => l.id === libroId);

  if (!libro) {
    res.status(404).json({ message: "Libro no encontrado" });
    return;
  }

  const reservasLibro = reservas.filter(r => r.libroId === libroId);

  res.status(200).json({
    libro: {
      id: libro.id,
      nombre: libro.nombre
    },
    historial: reservasLibro
  });
});

// GET Historial de reservas de un usuario
reservasRouter.get("/usuario/:usuarioId", function (req: any, res: any) {
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  const { usuarioId } = req.params;

  const usuario = usuarios.find(u => u.id === usuarioId);

  if (!usuario) {
    res.status(404).json({ message: "Usuario no encontrado" });
    return;
  }

  const reservasUsuario = reservas.filter(r => r.usuarioId === usuarioId);

  res.status(200).json({
    usuario: {
      id: usuario.id,
      nombre: usuario.nombre
    },
    historial: reservasUsuario
  });
});

// PATCH Entregar libro
reservasRouter.patch("/:id/entregar", function (req: any, res: any) {
  const usuarioAuth = verificarAuth(req, res);
  if (!usuarioAuth) return;

  const { id } = req.params;

  const reserva = reservas.find(r => r.id === id);

  if (!reserva) {
    res.status(404).json({ message: "Reserva no encontrada" });
    return;
  }

  if (reserva.fechaEntrega) {
    res.status(400).json({ message: "El libro ya fue entregado" });
    return;
  }

  reserva.fechaEntrega = new Date();

  const libro = libros.find(l => l.id === reserva.libroId);
  if (libro) {
    libro.disponible = true;
  }

  res.status(200).json({
    message: "Libro entregado",
    reserva: reserva
  });
});



