// Lo arma scripts/ciencia.py desde ciencia/: no lo edites a mano.
const FUENTES = {
"acsm2009": {
"a": "ACSM 2009",
"t": "postura oficial",
"m": "postura oficial",
"r": "Subir la carga 2 a 10 % cuando se logran 1 o 2 repeticiones más de las buscadas.",
"l": "La postura de 2026 la reemplaza en series y cargas. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/19204579/",
"c": "solo el resumen"
},
"acsm2026": {
"a": "ACSM 2026",
"t": "postura oficial",
"m": "137 revisiones, más de 30.000 personas",
"r": "Fuerza: cerca de 80 % del máximo o más, 2 a 3 series por ejercicio y 2 o más días por semana. Crecer: cerca de 10 series semanales por músculo o más. El peso (30 a 100 % del máximo), llegar al fallo y periodizar no cambian el crecimiento de forma consistente.",
"l": "La mayoría de los estudios es con gente de poca experiencia.",
"u": "https://acsm.org/resistance-training-guidelines-update-2026/",
"c": "texto completo"
},
"attarieh2025": {
"a": "Attarieh et al. 2025",
"t": "estudio",
"m": "",
"r": "Curl en polea con el brazo detrás del cuerpo y curl Scott en polea: el bíceps creció y ganó fuerza parecido con los dos",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11906226/",
"c": "texto completo"
},
"bartolomei2023": {
"a": "Bartolomei Sandro 2023",
"t": "experimento",
"m": "24 hombres entrenados según el texto (12 y 10 en las tablas); press de banca, 8 series de 10",
"r": "Las mismas 8 series en dos sesiones con 4 horas entre ellas: a los 15 minutos la potencia bajó 13 % y no 22 %, y a las 24 horas ya no había baja (con una sola sesión seguía 6,6 % abajo).",
"l": "Mide la recuperación de 48 horas, no el crecimiento ni la fuerza a la larga. Pocas personas y un solo ejercicio.",
"u": "https://doi.org/10.1080/02701367.2021.1939848",
"c": "texto completo, con un lector de páginas"
},
"bazvalle2019": {
"a": "Baz-Valle et al. 2019",
"t": "estudio con personas",
"m": "19 hombres entrenados, 8 semanas",
"r": "Cambiar los ejercicios en cada sesión dio las mismas ganancias que mantenerlos fijos, y subió la motivación.",
"l": "Pocas semanas y solo hombres.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6934277/",
"c": "texto completo"
},
"bell2023": {
"a": "Bell et al. 2023",
"t": "consenso de expertos",
"m": "21 a 29 entrenadores expertos",
"r": "La semana de descarga puede ir al inicio, al medio o al final del mesociclo. Se baja series, repeticiones o días, y se mantienen los ejercicios. No hay un plazo fijo.",
"l": "Es opinión de expertos, no un experimento.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/",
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
"bickel2011": {
"a": "Bickel et al. 2011",
"t": "estudio con personas",
"m": "70 adultos, 48 semanas",
"r": "Los jóvenes mantuvieron el músculo 32 semanas con un tercio y hasta un noveno del volumen. Los mayores no.",
"l": "Extensión, prensa y sentadilla. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/21131862/",
"c": "solo el resumen"
},
"boehler2011": {
"a": "Boehler et al. 2011",
"t": "estudio sin revisión de pares",
"m": "15 mujeres",
"r": "Activación del tríceps: flexión diamante 100, patada 87, polea 67, press francés 62, press cerrado 62.",
"l": "Encargado por ACE. Mide activación, no crecimiento. La patada y los fondos no fueron claramente distintos de la flexión diamante. Leído con un lector de páginas.",
"u": "https://acefitness.org/certifiednewsarticle/3008/ace-study-identifies-best-triceps-exercises",
"c": "texto completo, con un lector de páginas"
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
"bull2020": {
"a": "Bull Fiona et al. 2020",
"t": "postura oficial",
"m": "postura oficial de la Organización Mundial de la Salud",
"r": "Adultos: al menos 150 a 300 minutos por semana de actividad aeróbica moderada, o 75 a 150 si es intensa, o una mezcla. Cualquier duración suma: ya no se piden tramos de 10 minutos.",
"l": "Es para la salud en general, no para rendir ni para ganar músculo.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/",
"c": "texto completo"
},
"cabral2022": {
"a": "Cabral et al. 2022",
"t": "estudio con personas",
"m": "",
"r": "El press inclinado activa más la parte alta del pecho.",
"l": "Mide activación. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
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
"caterisano2019": {
"a": "Caterisano et al. 2019",
"t": "consenso de expertos",
"m": "consenso de dos organizaciones",
"r": "Después de 2 semanas o más sin entrenar, volver con la mitad del volumen la primera semana y 30 % menos la segunda. Quien parte de cero o viene de una lesión: 50, 30, 20 y 10 % menos en cuatro semanas. No más de 3 sesiones por músculo la primera semana.",
"l": "Escrito para deportistas universitarios. Con derechos de autor: no se copia.",
"u": "https://journals.lww.com/nsca-scj/fulltext/2019/06000/cscca_and_nsca_joint_consensus_guidelines_for.1.aspx",
"c": "texto completo"
},
"coleman2024": {
"a": "Coleman et al. 2024",
"t": "estudio con personas",
"m": "39 personas entrenadas, 9 semanas",
"r": "Parar una semana completa a la mitad dio el mismo crecimiento y menos fuerza que seguir.",
"l": "Fue parar del todo, no una semana de descarga.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10809978/",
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
"m": "21 hombres",
"r": "En cuatro apoyos, levantar a la vez un brazo y la pierna contraria engruesa más el multífido, un músculo profundo de la espalda, que levantar solo el brazo (medido con ecografía)",
"l": "Mide con ecografía cuánto se engruesa el músculo, no crecimiento ni activación eléctrica. Acostado boca abajo, levantando brazos y tronco, se engrosó más. Leído con un lector de páginas. Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8136566/",
"c": "texto completo, con un lector de páginas"
},
"dickie2017": {
"a": "Dickie et al. 2017",
"t": "estudio con personas",
"m": "19 hombres",
"r": "Dominadas con cuatro agarres en 19 hombres: los músculos trabajan casi igual, y menos al bajar que al subir. El trapecio medio trabajó más con las palmas al frente que enfrentadas (60 contra 37 %).",
"l": "Mide activación, no crecimiento. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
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
"dosveces2022": {
"a": "J Sports Med Phys Fitness 2022",
"t": "experimento",
"m": "23 hombres entrenados, 8 semanas",
"r": "Repartir las series en dos sesiones del mismo día dio un crecimiento parecido al de una sola sesión.",
"l": "Solo se leyó el resumen, y no se encontraron los autores: la ficha nombra la revista. Hay que confirmarlos antes de citarlo por nombre.",
"u": "https://pubmed.ncbi.nlm.nih.gov/33634677/",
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
"evans2019": {
"a": "Evans Jonathan W. 2019",
"t": "revisión",
"m": "revisión narrativa",
"r": "Define los ciclos: el macrociclo suele durar un año, el mesociclo cerca de un mes y el microciclo cerca de una semana. La semana de descarga puede ir al final de cada mesociclo. Periodizar ayuda a la fuerza; para crecer, no está claro que haga falta.",
"l": "Los largos dependen de la meta y del calendario de cada persona.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6351492/",
"c": "texto completo"
},
"feigenbaum_perdido": {
"a": "Jordan Feigenbaum",
"t": "recomendación de experto",
"m": "",
"r": "Ante una sesión perdida, recomienda sumar esos ejercicios a las otras sesiones de la semana en vez de hacer dos sesiones juntas.",
"l": "Es una respuesta a una persona, no un estudio. En otras respuestas dice que también está bien seguir con la semana siguiente.",
"u": "https://forum.barbellmedicine.com/forums/training-q-a-with-dr-jordan-feigenbaum-and-dr-austin-baraki/6651-making-up-a-missed-workout",
"c": "texto completo, con un lector de páginas"
},
"fenwick2009": {
"a": "Fenwick et al. 2009",
"t": "estudio con personas",
"m": "7 hombres",
"r": "El dorsal trabajó 65 % en el remo invertido, 53 % en el inclinado y 15 % en el remo a un brazo en polea. El remo inclinado es el que más comprime la columna (3.576 N, contra 2.339 y 2.457).",
"l": "Pocas personas. Mide activación, no crecimiento. Leído con un lector de páginas.",
"u": "https://pubmed.ncbi.nlm.nih.gov/19197209/",
"c": "texto completo, con un lector de páginas"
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
"m": "9 hombres",
"r": "El gemelo ayuda a doblar la rodilla en el curl femoral.",
"l": "Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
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
"gower1971": {
"a": "J. C. Gower 1971",
"t": "método estadístico",
"m": "",
"r": "El parecido entre dos cosas es el promedio de sus criterios, cada uno de 0 a 1: 1 si son iguales y, en una escala, 1 menos la distancia dividida por el rango.",
"l": "Es un método general de estadística, no de ejercicio. Leído con un lector de páginas.",
"u": "https://mathematics.foi.hr/Rprojekti/BDP%20concept/Gover_metric.pdf",
"c": "texto completo, con un lector de páginas"
},
"grgic2017": {
"a": "Grgic et al. 2017",
"t": "metaanálisis",
"m": "13 estudios",
"r": "Para crecer, la periodización lineal y la ondulante diaria dan lo mismo (d −0,02).",
"l": "Casi todo en gente sin experiencia.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC5571788/",
"c": "texto completo"
},
"haugen2023": {
"a": "Haugen Markus et al. 2023",
"t": "metaanálisis",
"m": "13 estudios",
"r": "Peso libre y máquina hacen crecer igual. La fuerza mejora más en el equipo que se entrena.",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/",
"c": "texto completo"
},
"henselmans_sesion": {
"a": "Menno Henselmans",
"t": "recomendación de experto",
"m": "",
"r": "Entre 6 y 10 series por músculo en una sesión, agregar más casi no suma.",
"l": "Es recomendación suya. No habla de sesiones perdidas.",
"u": "https://mennohenselmans.com/this-is-the-goat-training-split/",
"c": "texto completo, con un lector de páginas"
},
"israetel_sesion": {
"a": "Mike Israetel",
"t": "recomendación de experto",
"m": "",
"r": "Recomienda en promedio 5 a 8 series por músculo en una sesión, y cada músculo entre 2 y 4 veces por semana.",
"l": "Es una entrevista. Se leyó la mayor parte de la transcripción, no toda.",
"u": "https://podscripts.co/podcasts/modern-wisdom/744-dr-mike-israetel-how-to-build-the-most-muscle-using-science",
"c": "texto completo, con un lector de páginas"
},
"iversen2017": {
"a": "Iversen et al. 2017",
"t": "estudio con personas",
"m": "",
"r": "Banda elástica contra pesas en 29 personas: la banda sirve igual para el jalón y el remo, en parte para el peso muerto y activa bastante menos el cuádriceps en la sentadilla",
"l": "Se leyó el resumen. Puede estar dentro de la tesis del autor (Universidad Noruega de Ciencia y Tecnología); su página no se pudo leer.",
"u": "https://pubmed.ncbi.nlm.nih.gov/28628370/",
"c": "solo el resumen"
},
"iversen2021": {
"a": "Iversen Vegard et al. 2021",
"t": "revisión",
"m": "revisión narrativa",
"r": "Mínimo 4 series por músculo a la semana; 10 o más si hay tiempo. Cargas para 6 a 15 repeticiones, o 15 a 40 cerca del fallo, útil en casa. Al menos un ejercicio de pierna, uno de tirar y uno de empujar.",
"l": "Es para quien tiene poco tiempo: marca un piso, no un ideal.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/",
"c": "texto completo"
},
"kassiano2025b": {
"a": "Kassiano et al. 2025",
"t": "estudio con personas",
"m": "63 mujeres jóvenes",
"r": "Ocho semanas de curl inclinado o en banco Scott: el inclinado hizo crecer más la parte alta (0,08 cm) y el Scott, la parte baja (0,10 cm).",
"l": "Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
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
"m": "10 personas",
"r": "Subir derecho activa más el recto (52 %) que el oblicuo (29 %). Llevando el codo a la rodilla contraria, 56 y 36 %.",
"l": "Mide activación, no crecimiento. Leído con un lector de páginas. Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC155519/",
"c": "texto completo, con un lector de páginas"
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
"lasevicius2019": {
"a": "Lasevicius et al. 2019",
"t": "experimento",
"m": "28 hombres entrenados, 10 semanas",
"r": "Con unas 12 series semanales, trabajar cada músculo 2 o 3 veces por semana dio fuerza y grosor parecidos.",
"l": "Solo hombres jóvenes. Leve ventaja, no concluyente, para 2 veces.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6724585/",
"c": "texto completo, con un lector de páginas"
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
"lopes2019": {
"a": "Lopes Jaqueline Santos et al. 2019",
"t": "estudio",
"m": "",
"r": "Entrenar con bandas o con pesas da ganancias de fuerza parecidas",
"l": "",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6383082/",
"c": "texto completo"
},
"lopez2020": {
"a": "LOPEZ et al. 2020",
"t": "metaanálisis",
"m": "28 estudios, 747 personas",
"r": "Si se llega al fallo, el músculo crece igual con cargas bajas, medias o altas. La fuerza máxima mejora más con cargas altas (diferencia 0,60 a 0,63 frente a bajas).",
"l": "Vale para series llevadas al fallo.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8126497/",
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
"m": "21 personas, 12 semanas",
"r": "El tríceps creció más con el brazo sobre la cabeza (19,9 %) que con el brazo al costado (13,9 %). En la cabeza larga, 28,5 contra 19,6 %.",
"l": "Poca gente. Leído con un lector de páginas.",
"u": "https://pubmed.ncbi.nlm.nih.gov/35819335/",
"c": "texto completo, con un lector de páginas"
},
"maeo2024": {
"a": "Maeo et al. 2024",
"t": "estudio con personas",
"m": "42 hombres, 12 semanas",
"r": "Tras 12 semanas de curl nórdico crecieron la cabeza corta del bíceps femoral (22 %), el semitendinoso (20 %) y algo la larga (5 %). El semimembranoso no creció.",
"l": "Leído con un lector de páginas.",
"u": "https://pubmed.ncbi.nlm.nih.gov/38857522/",
"c": "texto completo, con un lector de páginas"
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
"m": "11 personas",
"r": "Zancada, búlgara y sentadilla a una pierna: glúteo mayor (71 a 79 %) y cuádriceps (95 a 101 %) parecidos. El glúteo medio trabaja más a una pierna (82 %) que en la búlgara (55 %) o la dividida (46 %).",
"l": "Mide activación, no crecimiento. Leído con un lector de páginas.",
"u": "https://pubmed.ncbi.nlm.nih.gov/29870422/",
"c": "texto completo, con un lector de páginas"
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
"moesgaard2022": {
"a": "Moesgaard et al. 2022",
"t": "metaanálisis",
"m": "35 estudios",
"r": "Con el mismo volumen, periodizar da algo más de fuerza (0,31) y nada claro en tamaño (0,13). En gente entrenada, la ondulante da más fuerza que la lineal (0,61).",
"l": "Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/35044672/",
"c": "solo el resumen"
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
"a": "Muyor 2022",
"t": "estudio",
"m": "20 personas",
"r": "Pullover con barra y jalón con brazos rectos: el jalón activa más el dorsal, el pullover más el pecho y el tríceps trabaja igual.",
"l": "Mide activación, no crecimiento. Con un peso liviano, 30 % del peso del cuerpo. Leído con un lector de páginas.",
"u": "https://digitum.um.es/entities/publication/ef7df07d-cfcb-49eb-a134-843acdc608f4",
"c": "texto completo, con un lector de páginas"
},
"neto2020": {
"a": "revisión de Neto et al. 2020 2020",
"t": "estudio",
"m": "16 estudios, 231 personas",
"r": "La subida al cajón, la zancada y la sentadilla dividida están entre los ejercicios que más activan el glúteo mayor.",
"l": "Mide activación, no crecimiento. La cifra más alta, la de la subida al cajón, sale de un solo estudio con 15 personas. Leído con un lector de páginas. Falta copiar el título y los autores completos.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033/",
"c": "texto completo, con un lector de páginas"
},
"nice_cintura": {
"a": "National Institute for Health and Care Excellence 2025",
"t": "guía de salud",
"m": "Recomendación oficial para el Reino Unido, no un estudio propio",
"r": "Pide mantener la cintura bajo la mitad de la altura (menos de 0,5).",
"l": "No aplica con IMC de 35 o más. Es una señal de riesgo, no un diagnóstico.",
"u": "https://www.nice.org.uk/guidance/NG246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity",
"c": "texto completo, con un lector de páginas"
},
"nippard_cardio": {
"a": "Jeff Nippard 2023",
"t": "recomendación de Jeff Nippard",
"m": "",
"r": "Si van el mismo día, primero las pesas: un cardio de más de unos 10 minutos va después o en otro momento. El cardio suave, de 20 a 40 minutos por sesión.",
"l": "Es recomendación suya, no un estudio, y habla de bajar grasa. Leído con un lector de páginas.",
"u": "https://jeffnippard.com/blogs/news/the-worst-cardio-mistakes-most-people-make-for-fat-loss-avoid-these",
"c": "texto completo, con un lector de páginas"
},
"nippard_descarga": {
"a": "Jeff Nippard",
"t": "recomendación de Jeff Nippard",
"m": "",
"r": "Semana de descarga cada 4 a 8 semanas. Quien lleva menos de un año, probablemente no la necesita. Bajar el volumen 30 a 50 % (1 o 2 series menos por ejercicio) y el esfuerzo a 6-8 de 10. Versión simple, en el minuto 4:14: quedar más lejos del fallo y hacer una serie menos.",
"l": "Es recomendación suya, no un estudio. Se leyó la transcripción automática completa. Leído con un lector de páginas.",
"u": "https://www.youtube.com/watch?v=LT_aBQatj5s",
"c": "texto completo, con un lector de páginas"
},
"nippard_drop": {
"a": "Jeff Nippard",
"t": "recomendación de Jeff Nippard",
"m": "",
"r": "Recomienda bajar 30 a 50 % en un drop set.",
"l": "Leído en una nota de otro sitio.",
"u": "https://barbend.com/news/jeff-nippard-3-time-saving-tips-for-efficient-workouts/",
"c": "a través de otro sitio"
},
"nippard_espalda": {
"a": "Jeff Nippard 2024",
"t": "recomendación de Jeff Nippard",
"m": "",
"r": "Pullover en polea: inclinarse adelante al soltar para estirar más el dorsal, llevar los codos hacia abajo y usar repeticiones altas.",
"l": "Es recomendación suya, no un estudio. Se leyó la transcripción automática. Leído con un lector de páginas. El puntaje se leyó en una nota de BarBend y en apuntes de un tercero, no en el video. La ficha no nombra ejercicios con banda para la espalda.",
"u": "https://rosetta.to/u/jeffnippard/the-best-and-worst-back-exercises-ranked-by-science",
"c": "texto completo, con un lector de páginas"
},
"nippard_series": {
"a": "Jeff Nippard",
"t": "recomendación de Jeff Nippard",
"m": "",
"r": "Series semanales por músculo. Principiante (menos de 1 año): partir con 4 a 8 y llegar a 8 a 12. Intermedio (1 a 4 años): 8 a 15. Avanzado (más de 4 años): 12 a 20, y 15 a 25 en uno o dos músculos. Mantener: 4 a 8.",
"l": "Es recomendación suya, no un estudio. Cuenta los músculos de apoyo como 1.",
"u": "https://jeffnippard.com/blogs/news/how-many-sets-do-you-need",
"c": "la página oficial"
},
"nuzzo2023": {
"a": "Nuzzo James et al. 2023",
"t": "metaanálisis",
"m": "269 estudios, cerca de 7.300 personas",
"r": "Cuántas repeticiones se logran al fallo con cada porcentaje del máximo. General: 95 % 3,3; 90 % 4,9; 85 % 7,2; 80 % 9,8; 75 % 12,4; 70 % 14,8; 65 % 17,1; 60 % 19,5. Banca: 2,6; 4,1; 6,2; 8,8; 11,5; 14,1; 16,6; 19,3. Prensa: 7,0; 8,7; 10,7; 13,1; 15,8; 19,0; 22,6; 26,7. (Tablas de las figuras 2, 3 y 4.)",
"l": "Varía mucho entre personas: al 80 %, 2,5 repeticiones de desviación.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10933212/",
"c": "texto completo"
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
"pedersen2024": {
"a": "Pedersen et al. 2024",
"t": "experimento",
"m": "22 personas entrenadas (15 mujeres), 8 semanas",
"r": "Con 16 a 20 series semanales de pierna, hacerlas en 1 sesión o en 4 dio un crecimiento parecido del muslo (2,8 y 2,3 mm).",
"l": "Pocas personas y un solo músculo medido.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11235667/",
"c": "texto completo, con un lector de páginas"
},
"pelland2026": {
"a": "Pelland et al. 2026",
"t": "metaanálisis",
"m": "67 estudios, 2.058 personas",
"r": "Más series a la semana hacen crecer más, cada vez con menos ganancia y sin un tope claro. Contar 0,5 las series indirectas fue la mejor de las tres formas probadas (0, 0,5 y 1).",
"l": "El 0,5 es una simplificación, dicen los autores: no dice cuánto trabaja cada músculo en cada ejercicio. Estudios de unas 10 semanas, y pocos con más de 25 series. Es una versión previa a la revista. Leído con un lector de páginas.",
"u": "https://sportrxiv.org/index.php/server/preprint/view/460",
"c": "texto completo, con un lector de páginas"
},
"peng2022": {
"a": "Peng et al. 2022",
"t": "metaanálisis",
"m": "41 ensayos aleatorizados con 5.439 personas; 35 en el cálculo",
"r": "Quienes planificaron cuándo, dónde y cómo hacer ejercicio hicieron más que el grupo de control (0,35; de 0,25 a 0,44): un efecto entre chico y mediano.",
"l": "Mide cuánta actividad física hace la gente, no músculo ni fuerza. Los estudios varían bastante entre sí (I2 61 %) y una de las dos pruebas de sesgo de publicación salió positiva.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9223740/",
"c": "texto completo"
},
"petre2021": {
"a": "Petré et al. 2021",
"t": "metaanálisis",
"m": "27 estudios",
"r": "La fuerza máxima de piernas subió menos con cardio solo en personas entrenadas (-0,35), y solo si iba en la misma sesión que las pesas (-0,66; en otra sesión, -0,10). En principiantes no hubo diferencia.",
"l": "Mide solo sentadilla y prensa a una repetición, en personas de 18 a 40 años.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8053170/",
"c": "texto completo"
},
"piering1993": {
"a": "Piering et al. 1993",
"t": "estudio con personas",
"m": "4 hombres",
"r": "Comparó cuatro abdominales comunes: ninguno activó más que otro, ni la parte alta más que la baja.",
"l": "Muy pocas personas. Mide activación, no crecimiento. Se leyó el resumen: el artículo está abierto en PMC (PMC1317695), pero escaneado como imagen, y el lector no lo puede leer.",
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
"rauch2020": {
"a": "Rauch Jacob T. 2020",
"t": "experimento",
"m": "17 hombres entrenados, 9 semanas, 3 veces por semana",
"r": "Quienes eligieron sus ejercicios subieron 2,47 % de masa magra y los del plan fijo, 1,37 %. La fuerza subió parecido en los dos.",
"l": "Pocas personas y solo hombres con experiencia. La ficha nombra a 3 de los 10 autores. La diferencia entre grupos es chica.",
"u": "https://pubmed.ncbi.nlm.nih.gov/29016481/",
"c": "solo el resumen"
},
"refalo2022": {
"a": "Refalo Martin et al. 2022",
"t": "metaanálisis",
"m": "15 estudios",
"r": "Llegar al fallo no hizo crecer más que quedarse cerca (0,12, sin diferencia clara).",
"l": "Las definiciones de fallo varían entre estudios.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9935748/",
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
"remmert2025": {
"a": "Remmert et al. 2025",
"t": "metaanálisis",
"m": "67 estudios, 2.058 personas",
"r": "Más series por sesión hacen crecer más, cada vez con menos ganancia. Sobre unas 11 series de un músculo por sesión (de apoyo contadas como 0,5) ya no se nota una mejora clara; en fuerza, sobre unas 2 directas.",
"l": "No es un límite: hay pocos estudios con tantas series y los autores piden cautela. Aún sin revisión de otros científicos.",
"u": "https://sportrxiv.org/index.php/server/preprint/view/537",
"c": "texto completo, con un lector de páginas"
},
"robinson2024": {
"a": "Robinson et al. 2024",
"t": "metaanálisis",
"m": "55 estudios",
"r": "El músculo crece más mientras más cerca del fallo termina la serie. La fuerza mejora parecido en un rango amplio.",
"l": "Las repeticiones en reserva las estimaron los autores, no se midieron. No fija un número ideal. Leído con un lector de páginas.",
"u": "https://sportrxiv.org/index.php/server/preprint/view/295",
"c": "texto completo, con un lector de páginas"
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
"rogerson2024": {
"a": "Rogerson et al. 2024",
"t": "encuesta",
"m": "246 competidores de fuerza y físico, con 8,2 años de experiencia",
"r": "Hacen una descarga cada 5,6 semanas (más o menos 2,3), de unos 6,4 días. Bajan las series y el esfuerzo, y mantienen los días y los ejercicios.",
"l": "Es lo que los competidores dicen que hacen, no un experimento. No muestra que sea lo mejor ni sirve para principiantes. Se leyeron el resumen y los resultados principales.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10948666/",
"c": "texto completo"
},
"roth2022": {
"a": "Roth et al. 2022",
"t": "revisión",
"m": "15 estudios",
"r": "Comiendo menos, los programas con 10 o más series semanales por músculo perdieron poco o nada de músculo; subir el volumen fue mejor que bajarlo.",
"l": "Solo 4 de 15 estudios permitían contar series: los autores dicen que la evidencia no alcanza para concluir.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9012799/",
"c": "texto completo"
},
"saeterbakken2011": {
"a": "Saeterbakken et al. 2011",
"t": "estudio con personas",
"m": "12 hombres entrenados",
"r": "En press de banca, el máximo con mancuernas fue 17 % menor que con barra y 14 % menor que en la Smith; con barra, 3 % mayor que en la Smith.",
"l": "Solo press de banca plano y pocas personas. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/21225489/",
"c": "solo el resumen"
},
"saeterbakken2013": {
"a": "Saeterbakken y Fimland 2013",
"t": "estudio con personas",
"m": "15 hombres",
"r": "Press de hombro de pie: el máximo con mancuernas fue cerca de 7 % menor que con barra. Con mancuernas, de pie fue cerca de 10 % menor que sentado.",
"l": "Pocas personas. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/23096062/",
"c": "solo el resumen"
},
"sbs_adaptar": {
"a": "Hayden Pritchard 2023",
"t": "recomendación de experto",
"m": "",
"r": "Ordenar los ejercicios y las sesiones por importancia. Si se pierde un día, seguir con la sesión que tocaba y soltar la última de la semana. Usar rangos de series, con un par por ejercicio como piso.",
"l": "Es experiencia de un entrenador e investigador. No recomienda apretar sesiones perdidas en menos días.",
"u": "https://www.strongerbyscience.com/adaptable-training-program/",
"c": "texto completo, con un lector de páginas"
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
"m": "14 hombres",
"r": "Activación del pecho comparada con el press de banca con barra: pec deck 98 %, cruce en polea 93 %, máquina 79 %, aperturas inclinadas 69 %, fondos 69 %, flexiones 61 %.",
"l": "Encargado por ACE. Mide activación, no crecimiento. Leído con un lector de páginas.",
"u": "https://www.acefitness.org/certifiednewsarticle/2884/ace-sponsored-research-top-3-most-effective-chest-exercises/",
"c": "texto completo, con un lector de páginas"
},
"schoenfeld2013": {
"a": "Schoenfeld et al. 2013",
"t": "estudio con personas",
"m": "19 hombres entrenados",
"r": "Apertura hacia atrás en máquina: con las palmas enfrentadas trabaja algo más el hombro posterior que con las palmas hacia abajo (90 contra 87 % de su máximo). La diferencia es chica y los autores sugieren usar el agarre que acomode.",
"l": "Mide activación, no crecimiento. Es el manuscrito aceptado, sin algunas de sus tablas.",
"u": "https://www.lookgreatnaked.com/articles/effect_of_hand_position_on_EMG_activity_of_the_posterior_shoulder_musculature.pdf",
"c": "texto completo, con un lector de páginas"
},
"schoenfeld_sesion": {
"a": "Brad Schoenfeld",
"t": "recomendación de experto",
"m": "",
"r": "Recomienda un máximo de 8 a 10 series por músculo en una sesión; si se quieren más en la semana, repartirlas en dos. Con el mismo volumen, da igual una o dos sesiones.",
"l": "Es su recomendación en una entrevista, leída en el resumen de otro sitio.",
"u": "https://fitguide.blog/training/podcast-brad-schoenfeld-2/",
"c": "a través de otro sitio"
},
"schumann2021": {
"a": "Schumann et al. 2021",
"t": "metaanálisis",
"m": "43 estudios, 1.090 personas",
"r": "Hacer pesas y cardio en vez de solo pesas no frenó el tamaño del músculo (-0,01) ni la fuerza máxima (-0,06). La fuerza explosiva sí bajó algo (-0,28), más si va en la misma sesión.",
"l": "La mayoría de los estudios es con bicicleta o trote.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8891239/",
"c": "texto completo"
},
"sdal2023": {
"a": "Sødal Lena et al. 2023",
"t": "metaanálisis",
"m": "6 estudios, 142 personas",
"r": "Bajar el peso y seguir (drop set) da un crecimiento parecido en la mitad o un tercio del tiempo. La mayoría bajó cerca de 20 %.",
"l": "Personas de 19 a 27 años.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10390395/",
"c": "texto completo"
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
"singer2024": {
"a": "Singer et al. 2024",
"t": "metaanálisis",
"m": "9 estudios",
"r": "Descansar más de 60 segundos da una leve ventaja para crecer; pasados los 90, no hay diferencia clara.",
"l": "Mucha variación entre estudios.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11349676/",
"c": "texto completo"
},
"solstad2020": {
"a": "Solstad et al. 2020",
"t": "estudio con personas",
"m": "17 hombres",
"r": "En el press trabajan más que en las aperturas con mancuernas: el pecho 16 %, el hombro 25 % y el tríceps 75 %. En las aperturas trabaja más el bíceps (76 %).",
"l": "Mide activación, no crecimiento. Leído con un lector de páginas.",
"u": "https://pubmed.ncbi.nlm.nih.gov/33239937/",
"c": "texto completo, con un lector de páginas"
},
"sousa2024": {
"a": "Sousa Colby et al. 2024",
"t": "revisión",
"m": "revisión",
"r": "Tren inferior, ejercicios de varias articulaciones y series al fallo piden más recuperación. Conviene empezar con poco volumen y subirlo según cómo se recupera la persona.",
"l": "Gran variación entre personas.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11057610/",
"c": "texto completo"
},
"spiering2021": {
"a": "Spiering et al. 2021",
"t": "revisión",
"m": "revisión",
"r": "La fuerza y el músculo se mantienen hasta 32 semanas con una sesión semanal y una serie por ejercicio, si no se baja el peso. En mayores, 2 sesiones y 2 a 3 series.",
"l": "Mantener no es progresar. Se buscó el texto completo el 2026-12-28 y no está abierto: se leyó el resumen.",
"u": "https://pubmed.ncbi.nlm.nih.gov/33629972/",
"c": "solo el resumen"
},
"stone2000": {
"a": "Stone M. H. 2000",
"t": "revisión",
"m": "",
"r": "Recoge los criterios de Siff y Verkhoshansky (1998) para ver cuánto se parece un ejercicio a otro gesto: amplitud y dirección del movimiento, zona donde se hace la fuerza, dinámica del esfuerzo, rapidez de la fuerza y tipo de trabajo muscular.",
"l": "Pensado para elegir ejercicios que sirvan a un deporte. El libro de Siff y Verkhoshansky no se abrió: se cita a través de esta revisión. Leído con un lector de páginas.",
"u": "https://paulogentil.com/pdf/Evaluation%20of%20modes%20and%20methods%20of%20RT.pdf",
"c": "texto completo, con un lector de páginas"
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
},
"wei2023": {
"a": "Wei et al. 2023",
"t": "estudio con personas",
"m": "13 mujeres jóvenes sedentarias, 6 semanas",
"r": "Sentadilla sin peso, con variantes cada vez más difíciles, contra sentadilla con barra: fuerza y músculo subieron sin diferencia entre grupos.",
"l": "Muy pocas personas, principiantes y pocas semanas.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10439966/",
"c": "texto completo"
},
"yang2018": {
"a": "Yang et al. 2018",
"t": "experimento",
"m": "30 hombres jóvenes sanos, 12 semanas",
"r": "Tres días seguidos de pesas a la semana dieron la misma mejora de fuerza y de masa magra que tres días separados.",
"l": "Hombres jóvenes, activos pero sin experiencia en pesas. Un ejercicio por músculo, 3 series de 10. El texto está abierto; se leyeron el resumen y las conclusiones.",
"u": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6015912/",
"c": "solo el resumen"
}
};
const NUMEROS = {
"contar": {
"q": "Cómo se cuentan las series",
"v": "Directa 1, de apoyo 0,5",
"e": "fuente",
"n": "De las tres formas que probó el estudio (0, 0,5 y 1), fue la que mejor explicó cuánto crece el músculo. Es un promedio, no la parte exacta de cada ejercicio.",
"f": [
"pelland2026"
]
},
"nivel": {
"q": "Series por músculo a la semana según tu experiencia",
"v": "8 a 12, 8 a 15 o 12 a 20",
"e": "fuente",
"n": "Recomendación de Jeff Nippard. Con más series se crece más, pero cada vez se gana menos.",
"f": [
"nippard_series",
"pelland2026"
]
},
"metas": {
"q": "Metas de partida de cada músculo",
"v": "De 6 a 16 series",
"e": "persona",
"n": "Las eligió el equipo de Woodgym. Ningún estudio da un número distinto para cada músculo; puedes cambiarlas.",
"f": [
"pelland2026"
]
},
"mantener": {
"q": "Series para mantenerte",
"v": "4 a 8 por músculo",
"e": "fuente",
"n": "Recomendación de Jeff Nippard.",
"f": [
"nippard_series",
"spiering2021"
]
},
"rir": {
"q": "Qué tan cerca del fallo",
"v": "1 o 2 en reserva",
"e": "fuente",
"n": "Más cerca del fallo crece un poco más; llegar siempre al fallo no hace falta. ACSM sugiere dejar 2 o 3, y aclara que la evidencia no alcanza para fijar un número exacto. Dejar el fallo solo para la última serie de los aislados es criterio.",
"f": [
"robinson2024",
"refalo2022",
"acsm2026"
]
},
"fuerza_est": {
"q": "Tu fuerza estimada",
"v": "Según repeticiones y tipo de ejercicio",
"e": "fuente",
"n": "Usa cuántas repeticiones logró la gente con cada porcentaje de su máximo. Sumar las que te quedaban en reserva es una aproximación.",
"f": [
"nuzzo2023"
]
},
"subir": {
"q": "Cuánto subir el peso",
"v": "6 %",
"e": "fuente",
"n": "El rango recomendado es de 2 a 10 %. Elegir 6 dentro de él es criterio.",
"f": [
"acsm2009"
]
},
"mancuernas": {
"q": "Pasar de barra a mancuernas",
"v": "83 % en press de banca, 93 % en press militar de pie",
"e": "fuente",
"n": "Solo en los ejercicios que se midieron. En los demás, la app no sugiere un peso.",
"f": [
"saeterbakken2011",
"saeterbakken2013"
]
},
"drop": {
"q": "Cuánto bajar en un drop set",
"v": "20 %",
"e": "fuente",
"n": "Es lo que usó la mayoría de los estudios. Jeff Nippard recomienda 30 a 50 %.",
"f": [
"sdal2023",
"nippard_drop"
]
},
"descanso": {
"q": "Cuánto descansar",
"v": "Más de 1 minuto",
"e": "fuente",
"n": "Los 2:30 en compuestos y 1:15 en aislados son criterio.",
"f": [
"singer2024"
]
},
"bloques": {
"q": "Cuánto dura el plan",
"v": "De 2 meses a 1 año; recomendamos 3 meses",
"e": "fuente",
"n": "Un plan completo suele durar cerca de un año; un bloque, cerca de un mes. Casi todos los estudios duran unas 12 semanas: por eso recomendamos 3 meses.",
"f": [
"evans2019",
"grgic2017"
]
},
"suave": {
"q": "La semana de descarga",
"v": "Cada 4, 6 u 8 semanas, con la mitad de las series",
"e": "fuente",
"n": "Jeff Nippard recomienda una cada 4 a 8 semanas; quien lleva menos de un año probablemente no la necesita. Los competidores la hacen cada 5,6 en promedio. Partir con 8 es criterio: en un estudio, parar una semana no ayudó a crecer.",
"f": [
"nippard_descarga",
"rogerson2024",
"bell2023",
"coleman2024"
]
},
"minima": {
"q": "La semana con poco tiempo",
"v": "1 serie por ejercicio, con el mismo peso",
"e": "fuente",
"n": "Mantiene hasta 32 semanas en adultos jóvenes. En personas mayores hacen falta 2 a 3 series y 2 sesiones.",
"f": [
"spiering2021",
"bickel2011"
]
},
"vuelta": {
"q": "Volver después de parar 14 días o más",
"v": "50 % y 30 % menos",
"e": "fuente",
"n": "Es una guía de seguridad para deportistas, no un experimento.",
"f": [
"caterisano2019"
]
},
"sumar": {
"q": "Subir las series de a poco",
"v": "1 serie por músculo",
"e": "persona",
"n": "El estudio recomienda partir con poco y subir según cómo te recuperas. Que sea de a 1 por semana es criterio.",
"f": [
"sousa2024"
]
},
"livianas": {
"q": "Entrenar sin pesas",
"v": "Hasta 40 repeticiones, cerca del fallo",
"e": "fuente",
"n": "El músculo crece parecido. La fuerza máxima mejora más con cargas altas.",
"f": [
"iversen2021",
"lopez2020",
"acsm2026"
]
},
"objetivos": {
"q": "Repeticiones y series de cada objetivo",
"v": "Fuerza 5 a 8, músculo 8 a 15",
"e": "fuente",
"n": "Fuerza: cerca del 80 % de tu máximo. Al bajar de peso, 10 o más series cuidan el músculo.",
"f": [
"acsm2026",
"iversen2021",
"nuzzo2023",
"roth2022"
]
},
"ondula": {
"q": "Días pesados y medios para ganar fuerza",
"v": "Se alternan",
"e": "fuente",
"n": "Da algo más de fuerza en gente entrenada. Para crecer no hay diferencia clara.",
"f": [
"moesgaard2022"
]
},
"dias": {
"q": "En qué día va cada rutina",
"v": "Una por día, y piernas nunca dos días seguidos si se puede evitar",
"e": "criterio",
"n": "Las piernas piden de 48 a 72 horas de descanso; el tren superior suele estar listo en 24. Entrenar dos veces en un día no da más músculo, así que la app nunca lo propone. Cuánto pesa cada regla es criterio, y puedes mover los días.",
"f": [
"sousa2024",
"yang2018",
"pelland2026",
"dosveces2022",
"bartolomei2023"
]
},
"racha": {
"q": "Cuándo se pone verde tu semana",
"v": "80 % de la meta",
"e": "persona",
"n": "Es para motivar, no viene de un estudio.",
"f": []
},
"pendientes": {
"q": "Cuánto cabe en Series pendientes",
"v": "18 series y 6 ejercicios",
"e": "persona",
"n": "Lo eligió el equipo de Woodgym.",
"f": []
},
"adaptar": {
"q": "Repartir la semana si tienes menos días",
"v": "Las mismas series en los días que quedan",
"e": "fuente",
"n": "Con las mismas series, el músculo crece parecido en más o menos días; la fuerza mejora algo más con más días. El orden exacto y qué va en cada día son criterio: ningún estudio lo fija, y algunos entrenadores prefieren saltarse lo perdido.",
"f": [
"pedersen2024",
"lasevicius2019",
"pelland2026",
"yang2018",
"feigenbaum_perdido",
"sbs_adaptar"
]
},
"tope_sesion": {
"q": "Series de un músculo en un día",
"v": "Hasta 10 al adaptar la semana",
"e": "fuente",
"n": "Brad Schoenfeld recomienda 8 a 10 como máximo; otros expertos, 5 a 8. Las de apoyo cuentan la mitad.",
"f": [
"schoenfeld_sesion",
"remmert2025",
"israetel_sesion",
"henselmans_sesion"
]
},
"piso": {
"q": "Lo primero si no cabe todo",
"v": "4 series semanales por músculo",
"e": "fuente",
"n": "Es el mínimo recomendado para quien tiene poco tiempo, no un ideal.",
"f": [
"iversen2021",
"pelland2026"
]
},
"mismo_ej": {
"q": "Series de un mismo ejercicio en un día",
"v": "Hasta 5 al adaptar la semana",
"e": "persona",
"n": "Lo eligió el equipo de Woodgym.",
"f": []
},
"lugar_fijo": {
"q": "Una rutina siempre en la casa",
"v": "Mismos músculos y series, hasta 40 repeticiones",
"e": "fuente",
"n": "El músculo crece parecido con poco peso si llegas cerca del fallo. La fuerza máxima mejora más con pesos altos.",
"f": [
"lopez2020",
"wei2023",
"iversen2021"
]
},
"parecido": {
"q": "Cuánto se parecen dos ejercicios",
"v": "Promedio de 5 criterios",
"e": "criterio",
"n": "Los criterios salen de estudios: articulaciones, músculos, ángulo, postura y equipo. Los tres primeros cuentan doble porque cambiarlos cambia qué músculo crece. Cuánto cuenta cada uno lo decidimos nosotros: ningún estudio da un porcentaje.",
"f": [
"gower1971",
"stone2000",
"maeo2023",
"kinoshita2023",
"haugen2023",
"saeterbakken2011"
]
},
"parecido_carga": {
"q": "Reemplazos con banda o con tu propio cuerpo",
"v": "Van después de los que se cargan",
"e": "criterio",
"n": "Con el mismo esfuerzo activan y dan fuerza parecida, pero cuesta más medir y subir la carga. Que vayan en un grupo aparte lo decidimos nosotros.",
"f": [
"iversen2021",
"nippard_espalda",
"iversen2017",
"lopes2019"
]
},
"tope_dia_consejo": {
"q": "Cuándo avisa que son muchas series en un día",
"v": "Más de 11 de un músculo",
"e": "fuente",
"n": "Sobre unas 11 ya no se nota una mejora clara. Es un consejo, no un límite. Contar solo las directas para avisar es criterio.",
"f": [
"remmert2025",
"schoenfeld_sesion"
]
},
"elegir": {
"q": "Elegir tus ejercicios o que los elija la app",
"v": "Resultados parecidos",
"e": "fuente",
"n": "En gente entrenada, elegir los ejercicios dio fuerza y músculo parecidos a un plan fijo. Son estudios chicos y de pocas semanas.",
"f": [
"rauch2020",
"bazvalle2019"
]
},
"cardio_oms": {
"q": "Minutos de cardio por semana",
"v": "150 a 300, o 75 a 150 si es intenso",
"e": "fuente",
"n": "Es para la salud, de la Organización Mundial de la Salud. La app la muestra como referencia, no como meta.",
"f": [
"bull2020"
]
},
"cardio_plan": {
"q": "Cardio al final de las rutinas del plan",
"v": "0, 10, 20 o 30 minutos, tú eliges",
"e": "persona",
"n": "Después de las pesas, como recomienda Jeff Nippard. Sumar cardio no frena el crecimiento del músculo; si ya entrenas hace tiempo y buscas fuerza de piernas, conviene hacerlo en otro momento. Las opciones de minutos las eligió el equipo de Woodgym.",
"f": [
"nippard_cardio",
"schumann2021",
"petre2021"
]
},
"plan_invita": {
"q": "Lo que ayuda planificar el ejercicio",
"v": "35 estudios: quienes planificaron se movieron más",
"e": "fuente",
"n": "Mide cuánto ejercicio hace la gente, no cuánto músculo o fuerza gana. El efecto es entre chico y mediano, y por internet fue menor.",
"f": [
"peng2022"
]
},
"cintura": {
"q": "Medida de cintura en «Peso corporal»",
"v": "Menos de la mitad de la altura",
"e": "fuente",
"n": "Es la recomendación de salud del Reino Unido para adultos. No se muestra con IMC de 35 o más, porque ahí no aplica.",
"f": [
"nice_cintura"
]
},
"peso_minimo": {
"q": "Mínimo de una meta de bajar de peso en «Mis metas»",
"v": "IMC de 18,5 para la altura de la persona",
"e": "fuente",
"n": "Es donde parte el peso saludable de un adulto según la guía. Solo se revisa si se conoce la altura. Woodgym no propone cuánto pesar.",
"f": [
"nice_cintura"
]
}
};
