import type { Reel } from '../tipos.ts';

export const descanso: Reel = {
  id: 'descanso-entre-series',
  portada: '¿Cuánto *descansar* entre series?',
  escenas: [
    { tipo: 'gancho', seg: 3, texto: '¿Cuánto *descansas* entre series?', ejercicio: 'press_banca_barra' },
    {
      tipo: 'reloj', seg: 9, titulo: 'Para ganar músculo', hasta: 120, fuente: 'singer2024',
      tramos: [
        { desde: 0, texto: 'Hasta 1 minuto: también creces' },
        { desde: 60, texto: 'Más de 1 minuto: *leve ventaja*' },
        { desde: 90, texto: 'Más de 90 segundos: sin diferencia clara' },
      ],
    },
    { tipo: 'dato', seg: 5, valor: 9, texto: 'estudios comparados', nota: 'La mayoría, en gente joven que recién empezaba', fuente: 'singer2024' },
    { tipo: 'cierre', seg: 4, idea: 'Descansa *más de 1 minuto* y dale a la siguiente' },
  ],
  descripcion: 'Si buscas ganar músculo, descansar más de un minuto entre series da una leve ventaja. Pasados los 90 segundos no se vio una diferencia clara. Ojo: la ventaja es chica y casi todos los estudios son en gente joven que recién empezaba.\n\n¿Cuánto descansas tú?',
  etiquetas: ['entrenamiento', 'gimnasio', 'hipertrofia', 'cienciadeldeporte', 'woodgym'],
};
