// De qué está hecho un reel. Un reel nuevo es un archivo en src/reels/: no hace falta tocar las escenas.
// En los textos, *así* se pinta del color de la madera.

/** La clave de una ficha de ciencia/fichas/ (sin .json). Toda escena que afirma algo lleva la suya. */
export type Fuente = string;

type Base = {
  /** Cuánto dura, en segundos. `npm run revisar` avisa si no alcanza para leerla. */
  seg: number;
};

/** La primera: una pregunta o idea que dé ganas de quedarse. */
export type Gancho = Base & { tipo: 'gancho'; texto: string; ejercicio: string };
/** Un cronómetro que avanza y va diciendo qué pasa en cada tramo. */
export type Reloj = Base & { tipo: 'reloj'; titulo: string; hasta: number; tramos: { desde: number; texto: string }[]; fuente: Fuente };
/** Comparar de 2 a 4 números. Las barras parten siempre en cero. */
export type Barras = Base & {
  tipo: 'barras'; titulo: string; unidad: string; nota?: string; fuente: Fuente;
  barras: { nombre: string; valor: number; ejercicio?: string; destaca?: boolean }[];
};
/** Un solo número, grande. */
export type Dato = Base & { tipo: 'dato'; valor: number; decimales?: number; antes?: string; despues?: string; texto: string; nota?: string; fuente: Fuente };
/** De 2 a 4 ideas cortas que entran de a una. */
export type Lista = Base & { tipo: 'lista'; titulo: string; puntos: string[]; fuente: Fuente };
/** Un ejercicio en movimiento con una idea. */
export type Ejercicio = Base & { tipo: 'ejercicio'; titulo: string; texto: string; ejercicio: string; fuente: Fuente };
/** La última: la idea para llevarse, el logo y nada más. */
export type Cierre = Base & { tipo: 'cierre'; idea: string };

export type Escena = Gancho | Reloj | Barras | Dato | Lista | Ejercicio | Cierre;

export type Reel = {
  /** Nombre del archivo que sale: minúsculas y guiones. */
  id: string;
  portada: string;
  escenas: Escena[];
  /** El texto que acompaña la publicación. Las fuentes se agregan solas al exportar. */
  descripcion: string;
  etiquetas: string[];
};
