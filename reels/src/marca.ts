// La marca en los reels. Los colores son los del tema Wood de app/index.html: si cambian allá, se cambian acá.
export const COLOR = {
  tinta: '#F2F0ED',
  suave: '#C5C1BC',
  madera: '#E0B597', // lo que se destaca
  lleno: '#9A5830',
  lineaVidrio: 'rgba(255, 255, 255, .16)',
  vidrio: 'rgba(255, 255, 255, .07)', // el vidrio nunca lleva color propio (REGLAS.md 25)
  fotoFondo: 'radial-gradient(circle at 50% 30%, #43362A, #2B2219 80%)', // --foto-fondo: lo que va detrás del muñeco
  riel: 'rgba(255, 255, 255, .12)',
};

export const LETRA = 'Google Sans';

export const ANCHO = 1080;
export const ALTO = 1920;
export const FPS = 30;

// Lo que Instagram tapa con sus botones y textos. Todo lo que hay que leer va adentro (fuentes en LEEME.md).
export const ZONA = { arriba: 270, abajo: 420, lado: 108 };

// Tamaños sobre 1080 px. En un celular de 390 px se ven a poco más de un tercio: 40 acá son unos 14 allá.
export const T = { gancho: 108, titulo: 76, grande: 260, texto: 52, nota: 40 };
