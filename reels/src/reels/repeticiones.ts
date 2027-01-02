import type { Reel } from '../tipos.ts';

export const repeticiones: Reel = {
  id: 'mismo-porcentaje-otras-repeticiones',
  portada: 'El 80 % *no rinde igual* en todo',
  escenas: [
    { tipo: 'gancho', seg: 3.5, texto: 'El 80 % de tu máximo *no rinde igual* en todo', ejercicio: 'prensa' },
    {
      tipo: 'barras', seg: 6.5, titulo: 'Repeticiones al fallo con el 80 %', unidad: 'repeticiones', fuente: 'nuzzo2023',
      barras: [
        { nombre: 'Press de banca', valor: 8.8, ejercicio: 'press_banca_barra' },
        { nombre: 'Prensa', valor: 13.1, ejercicio: 'prensa', destaca: true },
      ],
      nota: 'Es el promedio: cambia harto entre personas',
    },
    { tipo: 'dato', seg: 4.5, valor: 269, texto: 'estudios juntos', nota: 'Con cerca de 7.300 personas', fuente: 'nuzzo2023' },
    { tipo: 'cierre', seg: 4, idea: 'No copies las repeticiones de *un ejercicio a otro*' },
  ],
  descripcion: 'Con el 80 % de tu máximo, el promedio llega a unas 9 repeticiones en press de banca y a unas 13 en prensa. Es un promedio: entre personas cambia harto.\n\n¿En qué ejercicio aguantas más?',
  etiquetas: ['entrenamiento', 'gimnasio', 'fuerza', 'cienciadeldeporte', 'woodgym'],
};
