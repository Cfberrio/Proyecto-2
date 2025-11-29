// Base de datos en memoria
export let usuarios: any[] = [];
export let libros: any[] = [];
export let reservas: any[] = [];

// Variable para generar IDs
let idCounter = 1;

// Función para generar IDs
export function generateId(): string {
  const id = idCounter.toString();
  idCounter = idCounter + 1;
  return id;
}



