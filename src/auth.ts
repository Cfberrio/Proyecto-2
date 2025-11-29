import { usuarios } from "./database";

// Función para verificar autenticación
export function verificarAuth(req: any, res: any): any {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "No autorizado" });
    return null;
  }

  const token = authHeader.substring(7);
  const usuario = usuarios.find(u => u.token === token && !u.inhabilitado);

  if (!usuario) {
    res.status(401).json({ message: "Token inválido" });
    return null;
  }

  return usuario;
}



