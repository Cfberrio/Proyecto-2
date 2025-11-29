// Imports
import express from "express";
import cors from "cors";
import { usuariosRouter } from "./routes/usuarios";
import { librosRouter } from "./routes/libros";
import { librosBusquedaRouter } from "./routes/libros-busqueda";
import { reservasRouter } from "./routes/reservas";

const app = express();
const port = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use("/usuarios", usuariosRouter);
app.use("/libros", librosRouter);
app.use("/libros", librosBusquedaRouter);
app.use("/reservas", reservasRouter);

// Ruta de prueba
app.get("/", function (req: any, res: any) {
  res.json({ message: "API Biblioteca funcionando" });
});

// Endpoint 404
app.use(function (req: any, res: any) {
  res.status(404).json({ message: "Ruta no encontrada" });
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`Servidor corriendo en puerto ${port}`);
});
