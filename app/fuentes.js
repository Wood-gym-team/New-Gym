// Lo arma scripts/ciencia.py desde ciencia/: no lo edites a mano.
const FUENTES = {
"attarieh2025": {
"a": "Attarieh et al. 2025",
"t": "estudio",
"m": "",
"r": "Curl en polea con el brazo detrás del cuerpo y curl Scott en polea: el bíceps creció y ganó fuerza parecido con los dos",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/",
"c": "texto completo"
},
"berry2019": {
"a": "Berry David et al. 2019",
"t": "estudio con personas",
"m": "14 pacientes con dolor lumbar, 10 semanas",
"r": "Extensión lumbar en máquina: mejoró la fuerza, pero los músculos lumbares no cambiaron de tamaño en promedio.",
"l": "Son pacientes con dolor, no personas sanas.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6580468/",
"c": "texto completo"
},
"boehler2011": {
"a": "Boehler et al. 2011",
"t": "estudio sin revisión de pares",
"m": "15 personas",
"r": "Activación del tríceps: flexión diamante 100, patada 87, polea 67, press francés 62, press cerrado 62.",
"l": "Encargado por ACE. Mide activación.",
"u": "https://acefitness.org/certifiednewsarticle/3008/ace-study-identifies-best-triceps-exercises",
"c": "la página oficial"
},
"brandao2020": {
"a": "Brandão et al. 2020",
"t": "estudio con personas",
"m": "43 hombres sin experiencia, 10 semanas",
"r": "Solo press de banca: pecho +9,1 %, tríceps +4,8 % (sin cambio claro; la cabeza lateral sí, +7,2 %, y la larga no, +2,1 %). Solo extensión de tríceps: tríceps +9,5 %. O sea, la banca hizo crecer el tríceps cerca de la mitad.",
"l": "Personas sin experiencia.",
"u": "https://pubmed.ncbi.nlm.nih.gov/32149887/",
"c": "texto completo"
},
"cabral2022": {
"a": "Cabral et al. 2022",
"t": "estudio con personas",
"m": "",
"r": "El press inclinado activa más la parte alta del pecho.",
"l": "Mide activación.",
"u": "https://pubmed.ncbi.nlm.nih.gov/34644424/",
"c": "solo el resumen"
},
"campos2020": {
"a": "Campos Yuri A. et al. 2020",
"t": "estudio con personas",
"m": "13 hombres entrenados",
"r": "Activación con 60 % del máximo. Hombro de adelante: press de hombro 33 %, banca 21 %, elevación lateral 21 %, aperturas 19 %. Hombro del lado: lateral 30 %, press de hombro 28 %, banca 5 %, aperturas 3 %. Hombro de atrás: lateral 24 %, press de hombro 11 %, banca 4 %, aperturas 3 %.",
"l": "Mide activación, no crecimiento.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7706677/",
"c": "texto completo"
},
"coratella2020": {
"a": "Coratella et al. 2020",
"t": "estudio",
"m": "",
"r": "Elevación lateral medida hasta 90 grados",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7503819/",
"c": "texto completo"
},
"coratella2022": {
"a": "Coratella et al. 2022",
"t": "estudio con personas",
"m": "10 fisicoculturistas",
"r": "En el peso muerto rumano y el de piernas rígidas trabajan glúteo mayor, isquiotibiales y espalda baja; el de piernas rígidas carga más el glúteo y el rumano, el semitendinoso.",
"l": "Mide activación.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8835508/",
"c": "texto completo"
},
"coratella2023": {
"a": "Coratella et al. 2023",
"t": "estudio",
"m": "",
"r": "Curl con la palma arriba, enfrentada y abajo: con la palma arriba el bíceps trabaja más",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10054060/",
"c": "texto completo"
},
"dafkou2021": {
"a": "Dafkou et al. 2021 2021",
"t": "estudio",
"m": "",
"r": "En cuatro apoyos, levantar a la vez un brazo y la pierna contraria engruesa más el multífido, un músculo profundo de la espalda, que levantar solo el brazo (medido con ecografía)",
"l": "Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8136566/",
"c": "solo el resumen"
},
"dickie2017": {
"a": "Dickie et al. 2017",
"t": "estudio con personas",
"m": "",
"r": "Dominadas con cuatro agarres en 19 hombres: los músculos trabajan casi igual, y menos al bajar que al subir",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/28011412/",
"c": "solo el resumen"
},
"difonza2026": {
"a": "Di Fonza et al. 2026",
"t": "estudio",
"m": "",
"r": "En el remo, con el brazo más pegado al cuerpo trabaja más el dorsal; a 60 y 90 grados, más el trapecio y el hombro posterior",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC13510307/",
"c": "texto completo"
},
"distefano2009": {
"a": "DiStefano et al. 2009",
"t": "estudio con personas",
"m": "",
"r": "De los ejercicios que comparó, la abducción acostado de lado fue el que más activó el glúteo medio (81% del máximo)",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/19574661/",
"c": "solo el resumen"
},
"edelburg2017": {
"a": "Edelburg 2017",
"t": "tesis",
"m": "19 personas",
"r": "Activación de la espalda en dominadas, jalones y remos.",
"l": "Tesis, sin revisión de pares.",
"u": "https://minds.wisc.edu/server/api/core/bitstreams/fbcbc957-be96-4dd5-8358-1cfb6e570f13/content",
"c": "texto completo"
},
"ekstrom2003": {
"a": "Ekstrom et al. 2003",
"t": "estudio con personas",
"m": "30 personas",
"r": "Midió el trapecio y el serrato en varios ejercicios. Abrir los brazos hacia atrás es de lo que más activa el trapecio medio.",
"l": "Mide activación; se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/12774999/",
"c": "solo el resumen"
},
"escamilla2006": {
"a": "Escamilla et al. 2006",
"t": "estudio con personas",
"m": "",
"r": "Midió la activación de la rueda, la elevación de piernas colgado y otros abdominales",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/16649890/",
"c": "solo el resumen"
},
"evangelista2025": {
"a": "Evangelista et al. 2025",
"t": "modelo biomecánico",
"m": "modelo por computador",
"r": "En press de banca y press de hombro el hombro manda al partir y el tríceps al final.",
"l": "Es un modelo, no una medición de crecimiento.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12372072/",
"c": "texto completo"
},
"fenwick2009": {
"a": "Fenwick et al. 2009",
"t": "estudio con personas",
"m": "",
"r": "Comparó remos y la carga que dejan en la espalda",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/19197209/",
"c": "solo el resumen"
},
"franke2015": {
"a": "Franke et al. 2015",
"t": "estudio con personas",
"m": "12 hombres",
"r": "El hombro de atrás trabaja más en el pec deck inverso que en el remo sentado y el jalón inclinado. El del lado, más en los dos primeros que en el jalón.",
"l": "Mide activación; se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/24947920/",
"c": "solo el resumen"
},
"gemelo_curl": {
"a": "Universidad de Pensilvania",
"t": "estudio con personas",
"m": "",
"r": "El gemelo ayuda a doblar la rodilla en el curl femoral.",
"l": "Se leyó el resumen.",
"u": "https://pure.psu.edu/en/publications/examining-the-role-of-the-gastrocnemius-during-the-leg-curl-exerc/",
"c": "solo el resumen"
},
"gentil2015": {
"a": "Gentil et al. 2015",
"t": "estudio con personas",
"m": "29 hombres sin experiencia, 10 semanas",
"r": "Los flexores del codo crecieron igual con jalones (6,1 %) que con curl (5,8 %).",
"l": "Contradice a Mannarino 2019, que vio la mitad con remo.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4592763/",
"c": "texto completo"
},
"kassiano2025b": {
"a": "Kassiano et al. 2025",
"t": "estudio con personas",
"m": "",
"r": "Nueve semanas de curl inclinado o en banco Scott: el inclinado hizo crecer más la parte alta y el Scott, la parte baja",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/39809454/",
"c": "solo el resumen"
},
"kinoshita2023": {
"a": "Kinoshita et al. 2023",
"t": "estudio",
"m": "",
"r": "Elevación de talones con la rodilla estirada (de pie) y a 90 grados (sentado)",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835/",
"c": "texto completo"
},
"kinoshita2026": {
"a": "Kinoshita et al. 2026",
"t": "estudio con personas",
"m": "17 adultos sin experiencia, 12 semanas",
"r": "Con prensa: glúteo mayor +15 %, cuádriceps +5 %, aductor mayor +6 %, isquiotibiales +3 %; el recto femoral no creció. Con extensión de rodilla: cuádriceps +7 % (recto femoral +13 %) y nada en glúteo ni aductores.",
"l": "El cambio de cada músculo se calculó de las medias de su tabla 1. Se leyó una copia del artículo en otro sitio.",
"u": "https://www.fisiologiadelejercicio.com/wp-content/uploads/2026/02/hypertrophic_effects_of_single__versus_multi_joint.1002-1.pdf",
"c": "texto completo"
},
"konrad2001": {
"a": "Konrad, Schmitz y Denner 2001 2001",
"t": "estudio",
"m": "",
"r": "Comparó ejercicios de tronco, entre ellos subir derecho y subir llevando el codo hacia la rodilla contraria",
"l": "Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC155519/",
"c": "solo el resumen"
},
"kubo2019": {
"a": "Kubo et al. 2019",
"t": "estudio con personas",
"m": "17 hombres, 10 semanas",
"r": "Sentadilla profunda y media: cuádriceps 4,9 y 4,6 %; aductores 6,2 y 2,7 %; glúteo mayor 6,7 y 2,2 %. El recto femoral y los isquiotibiales no crecieron con ninguna.",
"l": "",
"u": "https://link.springer.com/article/10.1007/s00421-019-04181-y",
"c": "solo el resumen"
},
"larsen2025": {
"a": "Larsen et al. 2025",
"t": "estudio",
"m": "24 personas entrenadas, 8 semanas",
"r": "Elevación lateral con polea o con mancuernas: el hombro creció entre 3,3 y 4,6 %, sin diferencia.",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC12277279/",
"c": "texto completo"
},
"lauver2016": {
"a": "Lauver et al. 2016",
"t": "estudio con personas",
"m": "",
"r": "Banca a 0, 30, 45 y -15 grados",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/25799093/",
"c": "solo el resumen"
},
"lehman2004": {
"a": "Lehman Gregory et al. 2004",
"t": "estudio con personas",
"m": "12 personas",
"r": "El trapecio medio trabaja más en el remo sentado. Cambiar el agarre del jalón cambia poco el dorsal y no cambia el bíceps.",
"l": "Mide activación, con contracciones quietas.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC449729/",
"c": "texto completo"
},
"maeo2020": {
"a": "Maeo et al. 2020",
"t": "estudio",
"m": "",
"r": "Curl femoral de 0 a 90 grados de rodilla, sentado (cadera doblada) y tumbado (cadera casi recta)",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179/",
"c": "texto completo"
},
"maeo2023": {
"a": "Maeo et al. 2023",
"t": "estudio con personas",
"m": "",
"r": "El tríceps creció más con el brazo sobre la cabeza que con el brazo al costado.",
"l": "",
"u": "https://pubmed.ncbi.nlm.nih.gov/35819335/",
"c": "solo el resumen"
},
"maeo2024": {
"a": "Maeo et al. 2024",
"t": "estudio con personas",
"m": "",
"r": "El femoral crece distinto con el curl nórdico que con un ejercicio con el músculo estirado.",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/38857522/",
"c": "solo el resumen"
},
"mannarino2019": {
"a": "Mannarino et al. 2019",
"t": "estudio con personas",
"m": "10 hombres sin experiencia, 8 semanas",
"r": "Los flexores del codo crecieron 11,1 % con curl y 5,2 % con remo a un brazo: cerca de la mitad.",
"l": "Diez personas. Gentil 2015 no vio diferencia con jalones.",
"u": "https://paulogentil.com/pdf/Single-Joint%20Exercise%20Results%20in%20Higher%20Hypertrophy%20of%20Elbow%20Flexors%20Than%20Multijoint%20Exercise.pdf",
"c": "texto completo"
},
"martinfuentes2020": {
"a": "Martín-Fuentes et al. 2020",
"t": "estudio",
"m": "19 estudios",
"r": "En el peso muerto y sus variantes, la espalda baja y el cuádriceps se activan más que el glúteo mayor y el femoral. En el rumano, el femoral trabaja más que la espalda baja.",
"l": "Mide activación.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7046193/",
"c": "texto completo"
},
"mausehund2019": {
"a": "Mausehund et al. 2019",
"t": "estudio con personas",
"m": "",
"r": "Zancada, búlgara y sentadilla a una pierna: activación parecida en la mayoría de los músculos.",
"l": "Mide activación; se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/29870422/",
"c": "solo el resumen"
},
"mcallister2013": {
"a": "McAllister et al. 2013",
"t": "estudio con personas",
"m": "",
"r": "Remo al mentón con agarre de 0,5, 1 y 2 veces el ancho de hombros: más ancho, más hombro y trapecio y menos bíceps",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/22362088/",
"c": "solo el resumen"
},
"mcgill1998": {
"a": "McGill 1998",
"t": "revisión",
"m": "",
"r": "Ejercicios de extensión de espalda: los que levantan el tronco son los que más comprimen la columna",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/9672547/",
"c": "solo el resumen"
},
"mckenzie2022": {
"a": "McKenzie et al. 2022",
"t": "estudio",
"m": "",
"r": "En fondos en barras el hombro llega a 78 grados hacia atrás; en banco, a 88, que es el máximo de la persona",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/",
"c": "texto completo"
},
"monajati2017": {
"a": "Monajati et al. 2017",
"t": "estudio",
"m": "",
"r": "Curl con balón y curl nórdico en 10 futbolistas mujeres: en ambos trabajan por igual los dos lados del femoral y el nórdico es más intenso",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5765783/",
"c": "texto completo"
},
"muyor2022": {
"a": "Muyor y López-Miñarro 2022 2022",
"t": "estudio",
"m": "",
"r": "Pullover con barra y jalón con brazos rectos: el jalón activa más el dorsal",
"l": "Falta copiar el título y los autores completos.",
"u": "https://digitum.um.es/entities/publication/ef7df07d-cfcb-49eb-a134-843acdc608f4",
"c": "solo el resumen"
},
"neto2020": {
"a": "revisión de Neto et al. 2020 2020",
"t": "estudio",
"m": "",
"r": "La subida al cajón, la zancada y la sentadilla dividida están entre los ejercicios que más activan el glúteo mayor",
"l": "Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033/",
"c": "solo el resumen"
},
"paz2022": {
"a": "Paz et al. 2022",
"t": "estudio con personas",
"m": "",
"r": "Máquina de abductores comparada con dos ejercicios acostado de lado: la máquina trabaja más el glúteo medio y menos el músculo de al lado (tensor)",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/35500965/",
"c": "solo el resumen"
},
"piering1993": {
"a": "Piering et al. 1993",
"t": "estudio con personas",
"m": "",
"r": "Comparó cuatro abdominales comunes midiendo la activación.",
"l": "Mide activación; se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/16558218/",
"c": "solo el resumen"
},
"pizzari2014": {
"a": "Pizzari et al. 2014",
"t": "estudio con personas",
"m": "",
"r": "Encogimiento con los brazos al costado y con los brazos abiertos 30 grados: en los dos trabaja el trapecio de arriba y con 30 grados algo más",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/24342452/",
"c": "solo el resumen"
},
"plotkin2023": {
"a": "Plotkin Daniel et al. 2023",
"t": "estudio con personas",
"m": "34 personas, 9 semanas",
"r": "Sentadilla y hip thrust hacen crecer igual el glúteo mayor. Cuádriceps y aductores crecen más con la sentadilla. Isquiotibiales y glúteo medio casi no crecen con ninguno.",
"l": "Personas sin experiencia.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/",
"c": "texto completo"
},
"reinold2004": {
"a": "Reinold et al. 2004",
"t": "estudio con personas",
"m": "",
"r": "Siete ejercicios de rotación externa, entre ellos acostado de lado y de pie con el codo pegado al cuerpo",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/15296366/",
"c": "solo el resumen"
},
"rodriguezridao2020": {
"a": "Rodríguez-Ridao et al. 2020",
"t": "estudio",
"m": "",
"r": "30 grados de inclinación activa más la parte alta del pecho; sobre 45 trabaja más el hombro",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7579505/",
"c": "texto completo"
},
"schaber2021": {
"a": "Schaber et al. 2021",
"t": "estudio",
"m": "",
"r": "El ejercicio de Copenhague sube la fuerza y la activación de los aductores en futbolistas; se hace de lado, con la pierna de arriba sostenida",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8486394/",
"c": "texto completo"
},
"schanke2012": {
"a": "Schanke et al. 2012",
"t": "estudio sin revisión de pares",
"m": "14 personas",
"r": "Activación del pecho comparada con el press de banca con barra: pec deck 98 %, cruce en polea 93 %, máquina 79 %, flexiones 61 %.",
"l": "Encargado por ACE. Mide activación.",
"u": "https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/",
"c": "la página oficial"
},
"schoenfeld2013": {
"a": "Schoenfeld et al. 2013",
"t": "estudio con personas",
"m": "",
"r": "Apertura hacia atrás en máquina: con las palmas enfrentadas trabaja más el hombro posterior que con las palmas hacia abajo",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/23302754/",
"c": "solo el resumen"
},
"serner2014": {
"a": "Serner et al. 2014",
"t": "estudio con personas",
"m": "",
"r": "Ocho ejercicios de aductores en 40 futbolistas; entre ellos la máquina y la banda elástica, que resultó de alta intensidad",
"l": "Se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/23511698/",
"c": "solo el resumen"
},
"solstad2020": {
"a": "Solstad et al. 2020",
"t": "estudio con personas",
"m": "",
"r": "En el press trabajan más el tríceps y el hombro que en las aperturas con mancuernas.",
"l": "Mide activación.",
"u": "https://pubmed.ncbi.nlm.nih.gov/33239937/",
"c": "solo el resumen"
},
"tsartsapakis2024": {
"a": "Tsartsapakis et al. 2024",
"t": "estudio",
"m": "",
"r": "Comparó siete ejercicios de estabilidad del tronco, entre ellos el bicho muerto y la plancha",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11036226/",
"c": "texto completo"
},
"vigotsky2015": {
"a": "Vigotsky Andrew et al. 2015",
"t": "estudio",
"m": "",
"r": "Buenos días con cinco cargas: cadera cerca de 75 grados, rodilla entre 17 y 25 y zona lumbar entre 25 y 28",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4304869/",
"c": "texto completo"
},
"vinstrup2015": {
"a": "Vinstrup et al. 2015",
"t": "estudio",
"m": "",
"r": "Giro del tronco de pie con banda elástica y sentado en máquina, de un lado al otro y en forma controlada",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4628648/",
"c": "texto completo"
},
"walker2023": {
"a": "Walker Cody et al. 2023",
"t": "estudio",
"m": "",
"r": "Muscle-up en barra y en anillas en 10 hombres: midió los músculos en cada parte del movimiento",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10824315/",
"c": "texto completo"
}
};
const NUMEROS = {};
