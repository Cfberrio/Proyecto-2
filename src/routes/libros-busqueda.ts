import express from "express";
import { libros } from "../database";

export const librosBusquedaRouter = express.Router();

// READ Libros (*) con filtros y paginación
librosBusquedaRouter.get("/", function (req: any, res: any) {
  const {
    genero,
    fechaPublicacion,
    casaEditorial,
    autor,
    nombre,
    disponible,
    incluirInhabilitados,
    pagina = "1",
    librosPorPagina = "10"
  } = req.query;

  const paginaNum = parseInt(pagina);
  const librosPorPaginaNum = parseInt(librosPorPagina);

  // Empezar con todos los libros
  let librosFiltrados = [...libros];

  // Excluir inhabilitados por defecto
  if (incluirInhabilitados !== "true") {
    librosFiltrados = librosFiltrados.filter(l => !l.inhabilitado);
  }

  // Aplicar filtros
  if (genero) {
    librosFiltrados = librosFiltrados.filter(l => 
      l.genero.toLowerCase().includes(genero.toLowerCase())
    );
  }

  if (fechaPublicacion) {
    librosFiltrados = librosFiltrados.filter(l => 
      l.fechaPublicacion === fechaPublicacion
    );
  }

  if (casaEditorial) {
    librosFiltrados = librosFiltrados.filter(l => 
      l.casaEditorial.toLowerCase().includes(casaEditorial.toLowerCase())
    );
  }

  if (autor) {
    librosFiltrados = librosFiltrados.filter(l => 
      l.autor.toLowerCase().includes(autor.toLowerCase())
    );
  }

  if (nombre) {
    librosFiltrados = librosFiltrados.filter(l => 
      l.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  if (disponible !== undefined) {
    const disponibleBool = disponible === "true";
    librosFiltrados = librosFiltrados.filter(l => l.disponible === disponibleBool);
  }

  // Paginación
  const totalLibros = librosFiltrados.length;
  const totalPaginas = Math.ceil(totalLibros / librosPorPaginaNum);
  const inicio = (paginaNum - 1) * librosPorPaginaNum;
  const fin = inicio + librosPorPaginaNum;

  const librosPagina = librosFiltrados.slice(inicio, fin).map(l => ({
    id: l.id,
    nombre: l.nombre
  }));

  res.status(200).json({
    libros: librosPagina,
    paginacion: {
      paginaActual: paginaNum,
      totalPaginas: totalPaginas,
      librosPorPagina: librosPorPaginaNum,
      totalLibros: totalLibros
    }
  });
});



