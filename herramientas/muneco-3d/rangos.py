# Lo que cada ejercicio tiene que cumplir. Lo revisa biomecanica.py midiendo el esqueleto en el inicio, la mitad y el final.
#   LIMITES: hasta dónde llega cada articulación en personas sanas. Vale para todos los ejercicios.
#   RANGOS:  por ejercicio, mide = {momento: {medida: (mínimo, máximo)}} en grados o cm (las medidas se explican en biomecanica.py).
#            fuentes: claves de FUENTES; cada una dice qué midió ese estudio. criterio: sale de la física o de la técnica usual y TODAVÍA NO tiene estudio citado.
# Los rangos se escribieron con las posturas ya armadas: prueban que nada se sale de lo que dicen los estudios y la técnica, no que otra postura esté mal.
# Regla de Franco (2026-12-25): nada inventado. Si algo no tiene estudio, se dice.
pmc=lambda n:f'https://pmc.ncbi.nlm.nih.gov/articles/PMC{n}/'
FUENTES={
 'articulaciones':('Movimiento normal en 78 adultos sanos de 20 a 29 años: codo 143, rodilla 148, cadera 128 adelante y 17 atrás, punta del pie 52, muñeca 81, tronco 35 adelante, 28 atrás, 23 de lado y 48 de giro','Moromizato et al. 2016',pmc(5045662)),
 'tobillo_carga':('Con el peso encima, el tobillo se dobla 25 grados con la rodilla estirada y 39±7 con la rodilla doblada','Baumbach et al. 2014',pmc(4118219)),
 'banca_apertura':('Se compararon agarres de 1 a 2 veces el ancho de hombros y brazos abiertos 45, 70 y 90 grados; cerca de 90 con agarre ancho preocupa el espacio del hombro','Noteboom et al. 2024',pmc(11224528)),
 'banca_45':('Press de banca y press sentado en máquina hechos con los brazos abiertos cerca de 45 grados y los codos estirados al final','Muyor et al. 2023',pmc(10203828)),
 'inclinado_30':('30 grados de inclinación activa más la parte alta del pecho; sobre 45 trabaja más el hombro','Rodríguez-Ridao et al. 2020',pmc(7579505)),
 'flexion_codo':('Abajo, el codo llega cerca de 90 grados (86 en gimnastas de élite, 94 en el resto), con el cuerpo recto de cabeza a talones','Su et al. 2026',pmc(13881591)),
 'lateral_90':('Elevación lateral medida hasta 90 grados','Coratella et al. 2020',pmc(7503819)),
 'plano_escapula':('Plano de la escápula: unos 30 grados delante del costado','Jobe y Moynes, citados en Reinold et al. 2007',pmc(2140071)),
 'fondos':('En fondos en barras el hombro llega a 78 grados hacia atrás; en banco, a 88, que es el máximo de la persona','McKenzie et al. 2022',pmc(9603242)),
 'jalon':('Jalón por delante con agarre de 1,5 veces el ancho de hombros, tronco entre vertical y 30 grados','estudio de 2025',pmc(12452428)),
 'jalon_agarres':('Jalón por delante con agarre ancho y angosto, prono y supino','Lusk et al. 2010','https://pubmed.ncbi.nlm.nih.gov/20543740/'),
 'dominada':('La dominada muy ancha deja el brazo a 90 grados con poco movimiento de la escápula y más riesgo de pinzamiento; por eso el agarre es apenas más ancho que los hombros','Prinold y Bull 2016',pmc(4916995)),
 'remo_apertura':('En el remo, con el brazo más pegado al cuerpo trabaja más el dorsal; a 60 y 90 grados, más el trapecio y el hombro posterior','revisión de Di Fonza et al. 2026',pmc(13510307)),
 'remo_columna':('Comparó remos y la carga que dejan en la espalda','Fenwick et al. 2009','https://pubmed.ncbi.nlm.nih.gov/19197209/'),
 'curl_recorrido':('El codo recorre 117 grados en el curl con barra recta','Marcolin et al. 2018',pmc(6047503)),
 'triceps_cabeza':('Extensión de codo con el brazo sobre la cabeza y con el brazo al costado','Maeo et al. 2023','https://pubmed.ncbi.nlm.nih.gov/35819335/'),
 'paralela':('Paralela: el pliegue de la cadera queda apenas bajo el borde de la rótula','Cotter et al. 2013','https://pubmed.ncbi.nlm.nih.gov/23085977/'),
 'sentadilla_partes':('Tronco, tibia, pies y profundidad cambian la carga en cadera, rodilla y espalda','Straub y Powers 2024',pmc(10987311)),
 'rodilla_recorrido':('Recorridos estudiados: sentadilla de 0 a 120 grados de rodilla, ejercicios de rodilla de 0 a 90','revisión de Schoenfeld y Grgic 2020',pmc(6977096)),
 'prensa_90':('Prensa: de cerca de 90 grados de rodilla a casi estirada','revisión de Martín-Fuentes et al. 2020',pmc(7369968)),
 'prensa_pies':('Comparó pies altos y bajos en la prensa','Escamilla et al. 2001','https://pubmed.ncbi.nlm.nih.gov/11528346/'),
 'split':('Máximos en sentadilla dividida con un paso del largo de la pierna: cadera 98±8, rodilla 96±7, tobillo cerca de 3','Song et al. 2023',pmc(10667687)),
 'rumano':('Peso muerto rumano: se pide 15 grados de rodilla y en la práctica se midieron 34±13; cadera 80±16','Lee et al. 2018',pmc(6323186)),
 'empuje_cadera':('Hip thrust: la cadera recorre 75±19 grados y la rodilla 21±7; la pelvis queda casi neutra','Brazil et al. 2021',pmc(8006986)),
 'femoral':('Curl femoral de 0 a 90 grados de rodilla, sentado (cadera doblada) y tumbado (cadera casi recta)','Maeo et al. 2021',pmc(7969179)),
 'gemelos':('Elevación de talones con la rodilla estirada (de pie) y a 90 grados (sentado)','Kinoshita et al. 2023',pmc(10753835)),
 'abdominales':('Midió la activación de la rueda, la elevación de piernas colgado y otros abdominales','Escamilla et al. 2006','https://pubmed.ncbi.nlm.nih.gov/16649890/'),
 'core':('La plancha lateral es un ejercicio de estabilidad: poca carga y casi sin movimiento','revisión de Oliva-Lozano y Muyor 2020',pmc(7345922)),
}
# media más una desviación de Moromizato 2016; el tobillo con carga usa Baumbach 2014 y el hombro hacia atrás se mira en cada ejercicio
LIMITES={'codo':(-10,148),'rodilla':(-8,154),'cadera_flex':(-21,135),'tobillo':(-46,58),'muneca':(-99,90),'columna':(-37,45),'columna_lado':(-28,28),'columna_giro':(-59,59),'hombro_abre':(0,180)}
def todo(**r): return {0:dict(r),.5:dict(r),1:dict(r)}
def junta(*ds):
    o={}
    for d in ds:
        for k,v in d.items(): o.setdefault(k,{}).update(v)
    return o
RECTA=todo(columna=(-6,6)); PIE=todo(columna=(-6,6),tronco=(0,8)); BANCO=todo(columna=(-20,0)); SENTADO=todo(columna=(-8,4)); CODO_FIJO=lambda a,b:todo(codo=(a,b))
def R_(mide,fuentes=(),criterio=()): return dict(mide=mide,fuentes=['articulaciones',*fuentes],criterio=list(criterio))
VERT='antebrazo casi vertical bajo el peso'; NEU='columna neutra'; ESCO='el tronco no se balancea'
RANGOS={
 # empuje
 'press_banca_barra':R_(junta(BANCO,{0:{'codo':(0,15),'barra_hombro':(-5,5),'agarre_hombros':(1.5,1.9)},.5:{'hombro_abre':(45,75)},1:{'hombro_abre':(45,75),'antebrazo_vert':(0,20),'barra_cuerpo':(1.3,3.5),'barra_hombro':(-14,-5)}}),['banca_apertura'],['la barra toca el pecho abajo y termina sobre los hombros',VERT,'la distancia entre hombros del esqueleto se mide entre articulaciones, que es menor que el ancho biacromial']),
 'press_banca_mancuernas':R_(junta(BANCO,{0:{'codo':(0,20),'hombro_plano':(70,95),'antebrazo_vert':(0,15)},.5:{'hombro_abre':(45,75),'antebrazo_vert':(0,15)},1:{'hombro_abre':(45,75),'codo':(80,110),'antebrazo_vert':(0,15),'hombro_plano':(-25,5)}}),['banca_apertura'],[VERT,'los codos bajan apenas más que el banco']),
 'press_banca_maquina':R_(junta(SENTADO,{0:{'codo':(70,110),'hombro_abre':(45,75),'antebrazo_vert':(78,100)},1:{'codo':(0,20),'hombro_abre':(45,90)}}),['banca_45'],['la mano empuja horizontal, a la altura del pecho']),
 'press_inclinado_mancuernas':R_(junta(BANCO,todo(tronco=(60,75)),{0:{'codo':(0,20),'antebrazo_vert':(0,15)},1:{'hombro_abre':(45,75),'codo':(85,115),'antebrazo_vert':(0,15)}}),['inclinado_30','banca_apertura'],[VERT]),
 'press_inclinado_smith':R_(junta(BANCO,todo(tronco=(60,75)),{1:{'hombro_abre':(45,75),'antebrazo_vert':(0,20),'barra_cuerpo':(1.3,8)}}),['inclinado_30','banca_apertura'],['la barra baja a la parte alta del pecho','la barra de la Smith solo sube y baja recta']),
 'aperturas_mancuernas':R_(junta(BANCO,CODO_FIJO(10,35),{0:{'hombro_plano':(70,95)},1:{'hombro_abre':(65,90),'hombro_plano':(-20,10)}}),[],['codo apenas doblado y sin cambiar','el brazo baja hasta la altura del cuerpo, no más']),
 'pec_deck':R_(junta(SENTADO,CODO_FIJO(20,40),{0:{'hombro_plano':(-15,15)},1:{'hombro_plano':(70,100)}}),[],['codo casi fijo','manos a la altura del pecho']),
 'cruce_polea':R_(junta(RECTA,CODO_FIJO(10,35),{0:{'hombro_plano':(-15,20)},1:{'hombro_plano':(80,115)}},todo(tronco=(5,25))),[],['codo casi fijo','tronco levemente adelante']),
 'flexiones_con_peso':R_(junta(RECTA,todo(linea_cuerpo=(0,8),linea_cadera=(0,8)),{0:{'codo':(0,15)},1:{'codo':(80,122),'hombro_abre':(30,75)}}),['flexion_codo'],['aquí baja un poco más que los 90 grados del estudio, hasta rozar el suelo con el pecho']),
 'fondos_asistidos':R_(junta(RECTA,{0:{'codo':(0,15)},1:{'codo':(80,110),'hombro_abre':(45,78),'antebrazo_vert':(165,180)}}),['fondos'],['se para antes del máximo del hombro']),
 'press_hombro_mancuernas':R_(junta(SENTADO,todo(antebrazo_vert=(0,12),tronco=(5,20)),{0:{'hombro_abre':(55,90),'codo':(85,115)},.5:{'hombro_plano':(10,45)},1:{'hombro_abre':(155,180),'codo':(0,22)}}),['plano_escapula'],[VERT]),
 'press_hombro_maquina':R_(junta(SENTADO,todo(antebrazo_vert=(0,12),tronco=(5,20)),{0:{'hombro_abre':(55,90),'codo':(85,115)},.5:{'hombro_plano':(10,45)},1:{'hombro_abre':(155,180),'codo':(0,22)}}),['plano_escapula'],[VERT]),
 'press_arnold':R_(junta(SENTADO,todo(antebrazo_vert=(0,12),tronco=(5,20)),{0:{'hombro_plano':(65,95),'codo':(100,130)},1:{'hombro_abre':(155,180),'codo':(0,22),'hombro_plano':(10,45)}}),['plano_escapula'],['parte con las mancuernas delante de la cara y los brazos se abren al subir']),
 'lateral_mancuernas':R_(junta(PIE,CODO_FIJO(5,25),{0:{'hombro_abre':(0,25)},.5:{'hombro_plano':(15,40)},1:{'hombro_abre':(80,95),'hombro_plano':(20,40)}}),['lateral_90','plano_escapula'],['codo apenas doblado',ESCO]),
 'lateral_polea':R_(junta(PIE,{0:{'hombro_abre_l':(0,25)},.5:{'hombro_plano_l':(15,40)},1:{'hombro_abre_l':(80,95),'codo_l':(5,25)}}),['lateral_90','plano_escapula'],['codo apenas doblado',ESCO]),
 'lateral_maquina':R_(junta(RECTA,todo(codo=(80,100),tronco=(0,8)),{0:{'hombro_abre':(0,25)},.5:{'hombro_plano':(10,40)},1:{'hombro_abre':(80,95)}}),['lateral_90','plano_escapula'],['codo a 90 porque empuja el rodillo con el brazo']),
 'triceps_polea':R_(junta(RECTA,todo(hombro_abre=(0,30),tronco=(0,20)),{0:{'codo':(85,120)},1:{'codo':(0,12)}}),['triceps_cabeza'],['el brazo no se mueve: solo se estira el codo']),
 'press_frances':R_(junta(BANCO,todo(hombro_abre=(75,110)),{0:{'codo':(0,15)},1:{'codo':(100,130)}}),[],['el brazo no se mueve: solo se dobla el codo']),
 # tirón
 'jalon_pecho':R_(junta(SENTADO,{0:{'codo':(0,25),'hombro_abre':(125,165),'antebrazo_vert':(0,20)},1:{'hombro_abre':(20,50),'barra_cuerpo':(1.3,6),'antebrazo_vert':(0,36)}},todo(tronco=(0,30))),['jalon','jalon_agarres'],['la barra baja hasta la parte alta del pecho']),
 'jalon_neutro':R_(junta(SENTADO,{0:{'codo':(0,25),'hombro_abre':(140,175)},1:{'hombro_abre':(10,45),'barra_cuerpo':(1.3,8),'antebrazo_vert':(0,36)}},todo(tronco=(0,30))),['jalon'],['la manilla llega a la parte alta del pecho']),
 'dominadas':R_(junta(SENTADO,{0:{'codo':(0,15),'hombro_abre':(140,175)},1:{'codo':(110,140),'hombro_abre':(40,75)}},todo(tronco=(0,25),antebrazo_vert=(0,32))),['dominada'],['sube hasta pasar el mentón sobre la barra','parte con los brazos estirados']),
 'jalon_brazos_rectos':R_(junta(RECTA,CODO_FIJO(5,20),todo(tronco=(5,25)),{0:{'hombro_abre':(110,150)},1:{'hombro_abre':(10,40)}}),[],['codo casi estirado y fijo: solo se mueve el hombro']),
 'pullover_polea':R_(junta(RECTA,CODO_FIJO(5,20),todo(tronco=(10,40)),{0:{'hombro_abre':(140,175)},1:{'hombro_abre':(20,55)}}),[],['codo casi estirado y fijo: solo se mueve el hombro']),
 'pullover_mancuerna':R_(junta(BANCO,CODO_FIJO(10,35),{0:{'hombro_abre':(75,100)},1:{'hombro_abre':(140,175)}}),['remo_apertura'],['codo apenas doblado','la revisión citada avisa que el pullover trabaja más el pecho que el dorsal']),
 'remo_barra':R_(junta(RECTA,todo(tronco=(40,70),antebrazo_vert=(165,180),rodilla=(15,45)),{0:{'codo':(0,12)},1:{'codo':(75,115),'hombro_abre':(20,60),'barra_cuerpo':(0,5)}}),['remo_apertura','remo_columna'],[NEU,ESCO]),
 'remo_t':R_(junta(RECTA,todo(tronco=(40,70),rodilla=(15,45)),{0:{'codo':(0,25)},1:{'codo':(80,120),'hombro_abre':(15,50)}}),['remo_apertura'],[NEU,ESCO]),
 'remo_mancuerna':R_(junta(RECTA,todo(tronco=(65,90),antebrazo_vert_l=(165,180)),{0:{'codo_l':(0,15)},1:{'codo_l':(85,120),'hombro_abre_l':(15,50)}}),['remo_apertura'],[NEU,'una rodilla y una mano apoyadas en el banco']),
 'remo_pecho_apoyado':R_(junta(RECTA,todo(antebrazo_vert=(165,180)),{0:{'codo':(0,15)},1:{'codo':(75,115),'hombro_abre':(20,60)}}),['remo_apertura'],['el pecho no se despega del respaldo']),
 'remo_maquina':R_(junta(RECTA,todo(antebrazo_vert=(78,100),tronco=(0,10)),{0:{'codo':(0,30)},1:{'codo':(100,140),'hombro_abre':(20,60)}}),['remo_apertura'],['la mano viaja horizontal']),
 'remo_polea_baja':R_(junta(RECTA,todo(tronco=(0,15),rodilla=(10,40)),{0:{'codo':(0,15)},1:{'codo':(90,125),'hombro_abre':(10,45),'antebrazo_vert':(80,100)}}),['remo_apertura'],[NEU,'la manilla llega al abdomen']),
 'pec_deck_inverso':R_(junta(RECTA,CODO_FIJO(5,25),{0:{'hombro_plano':(70,100)},1:{'hombro_plano':(-20,10)}},todo(hombro_abre=(70,95))),['remo_apertura'],['la fuente midió el remo sentado, no este ejercicio','codo casi fijo','brazos a la altura del hombro']),
 'vuelos_posteriores':R_(junta(CODO_FIJO(10,30),todo(tronco=(45,80),columna=(-6,20)),{1:{'hombro_abre':(70,95),'hombro_plano':(-20,10)}}),['remo_apertura'],['la fuente midió el remo sentado, no este ejercicio','sentado con el tronco sobre los muslos la espalda se curva un poco: no hay carga pesada','los brazos suben en línea con los hombros']),
 'face_pull':R_(junta(PIE,todo(hombro_abre=(75,100)),{0:{'codo':(0,20),'hombro_plano':(70,95)},1:{'codo':(85,120),'hombro_plano':(-20,10)}}),['remo_apertura'],['la fuente midió el remo sentado, no este ejercicio','codos a la altura del hombro','la cuerda llega a la cara con las manos separadas']),
 'curl_martillo':R_(junta(PIE,todo(hombro_abre=(0,25)),{0:{'codo':(0,20)},1:{'codo':(115,140)}}),['curl_recorrido'],['el codo no se adelanta','palmas mirándose']),
 'curl_barra_z':R_(junta(PIE,todo(hombro_abre=(0,25)),{0:{'codo':(0,20)},1:{'codo':(115,140)}}),['curl_recorrido'],['el codo no se adelanta']),
 'curl_polea':R_(junta(PIE,todo(hombro_abre=(0,25)),{0:{'codo':(0,20)},1:{'codo':(115,140)}}),['curl_recorrido'],['el codo no se adelanta']),
 # pierna
 'sentadilla':R_(junta(RECTA,todo(barra_medio_pie=(-4,4),rodilla_punta=(0,12)),{0:{'rodilla':(0,12)},1:{'muslo_horiz':(-12,2),'rodilla':(100,125),'tibia':(15,40),'tronco':(20,45)}}),['paralela','sentadilla_partes','rodilla_recorrido','tobillo_carga'],['barra sobre el medio del pie, para que el peso quede sobre la base de apoyo','rodilla en la línea del pie',NEU]),
 'hack_smith':R_(junta(SENTADO,todo(tronco=(20,35)),{0:{'rodilla':(0,15)},1:{'rodilla':(90,120),'tobillo':(-30,15)}}),['rodilla_recorrido','sentadilla_partes'],['espalda y cadera pegadas al respaldo','no se traba la rodilla arriba']),
 'prensa':R_(junta(RECTA,{0:{'rodilla':(3,15)},1:{'rodilla':(80,100),'cadera_flex':(90,125),'tobillo':(-39,10)}}),['prensa_90','tobillo_carga'],['la cadera no se despega del asiento','no se traba la rodilla arriba']),
 'prensa_pies_bajos':R_(junta(RECTA,{0:{'rodilla':(3,15)},1:{'rodilla':(80,100),'cadera_flex':(85,120),'tobillo':(-43,0)}}),['prensa_90','prensa_pies','tobillo_carga'],['la cadera no se despega del asiento','con los pies bajos el tobillo queda cerca de su límite: el talón no se levanta']),
 'bulgara':R_(junta(RECTA,todo(rodilla_punta_l=(0,12)),{0:{'rodilla_l':(0,20)},1:{'rodilla_l':(85,105),'cadera_flex_l':(88,112),'tronco':(5,30)}}),['split'],['la mayor parte del peso va en la pierna de adelante','los ángulos son los de la sentadilla dividida: con el pie atrás en un banco no se encontró un estudio que los midiera']),
 'zancadas':R_(junta(PIE,todo(rodilla_punta_l=(0,12)),{1:{'rodilla_l':(85,105),'cadera_flex_l':(88,112),'rodilla_r':(80,110)}}),['split'],['la rodilla de atrás baja cerca del suelo sin golpear']),
 'step_ups':R_(junta(RECTA,todo(rodilla_punta_l=(0,12),tronco=(0,25)),{0:{'rodilla_l':(80,100)},1:{'rodilla_l':(0,12),'cadera_flex_l':(0,15)}}),[],['cajón a la altura en que la rodilla queda cerca de 90 grados','sube con la pierna de arriba, sin impulso de la otra']),
 'hip_thrust':R_(junta(SENTADO,{0:{'cadera_flex':(65,95),'rodilla':(100,122)},1:{'cadera_flex':(-15,8),'rodilla':(80,100),'linea_cadera':(0,12)}}),['empuje_cadera'],['arriba, hombros, cadera y rodillas en línea','la espalda no se arquea para subir más']),
 'extension_espalda':R_(junta(RECTA,{0:{'cadera_flex':(-5,8),'linea_cuerpo':(0,8)},1:{'cadera_flex':(70,100)}}),[],['se dobla en la cadera y no en la espalda','arriba termina recto, sin arquearse']),
 'peso_muerto_rumano':R_(junta(RECTA,todo(rodilla=(10,34),codo=(0,15),barra_cuerpo=(1.3,4)),{1:{'cadera_flex':(64,96),'barra_medio_pie':(-5,5),'tronco':(55,80)}}),['rumano'],[NEU,'brazos estirados, solo sostienen','barra sobre el medio del pie']),
 'rumano_mancuernas':R_(junta(RECTA,todo(rodilla=(10,34),codo=(0,25)),{1:{'cadera_flex':(64,96),'tronco':(55,80)}}),['rumano'],[NEU,'las mancuernas bajan pegadas a las piernas']),
 'extension_cuadriceps':R_(junta(SENTADO,todo(cadera_flex=(60,95)),{0:{'rodilla':(85,105)},1:{'rodilla':(0,10)}}),['rodilla_recorrido'],['la rodilla queda en el eje de la máquina']),
 'curl_femoral_sentado':R_(junta(SENTADO,todo(cadera_flex=(70,95)),{0:{'rodilla':(0,12)},1:{'rodilla':(88,110)}}),['femoral'],['la rodilla queda en el eje de la máquina']),
 'curl_femoral_tumbado':R_(junta(SENTADO,todo(cadera_flex=(-5,30)),{0:{'rodilla':(0,12)},1:{'rodilla':(88,118)}}),['femoral'],['la cadera no se despega del banco']),
 'sissy':R_(junta(RECTA,todo(linea_cadera=(0,8)),{0:{'rodilla':(0,15)},1:{'rodilla':(85,115)}}),[],['hombro, cadera y rodilla en línea: solo se dobla la rodilla','se afirma de un poste']),
 'gemelos_de_pie':R_(junta(PIE,todo(rodilla=(0,10)),{0:{'tobillo':(-25,-12)},1:{'tobillo':(28,52)}}),['gemelos','tobillo_carga'],['rodilla quieta']),
 'gemelos_prensa':R_(junta(RECTA,todo(rodilla=(0,10)),{0:{'tobillo':(-25,-12)},1:{'tobillo':(28,52)}}),['gemelos','tobillo_carga'],['rodilla quieta, sin trabarla']),
 'gemelos_sentado':R_(junta(RECTA,todo(rodilla=(80,110)),{0:{'tobillo':(-39,-12)},1:{'tobillo':(28,52)}}),['gemelos','tobillo_carga'],['el peso va sobre los muslos, cerca de la rodilla']),
 # abdomen
 'crunch_polea':R_(junta({0:{'columna':(-8,8)},1:{'columna':(25,45)}},todo(cadera_flex=(15,50))),[],['se dobla la espalda y la cadera casi no se mueve','las manos no tiran: quedan fijas junto a la cabeza']),
 'elevacion_piernas':R_({0:{'cadera_flex':(-5,10),'columna':(-6,6)},1:{'cadera_flex':(70,100),'columna':(8,35)}},['abdominales'],['al final la pelvis se enrolla: si no, trabaja solo la cadera',ESCO]),
 'rueda_abdominal':R_({0:{'columna':(0,30)},.5:{'columna':(0,30)},1:{'columna':(0,20),'hombro_abre':(140,175),'codo':(0,10)}},['abdominales'],['la espalda baja no se hunde en ningún momento']),
 'pallof_press':R_(junta(PIE,todo(columna_giro=(-3,3),columna_lado=(-3,3)),{0:{'codo':(85,120)},1:{'codo_l':(0,25),'codo_r':(0,25)}}),[],['el tronco resiste el giro: no gira']),
 'lenador_polea':R_(junta(todo(columna=(-6,18)),{0:{'columna_giro':(15,45)},1:{'columna_giro':(-45,-15)}}),[],['el giro se reparte entre pies, cadera y tronco: por eso el talón de atrás se levanta']),
 'inclinacion_lateral':R_(junta(todo(columna=(-6,6),columna_giro=(-3,3)),{0:{'columna_lado':(-3,3)},1:{'columna_lado':(-28,-12)}}),[],['se inclina solo hacia el lado, sin girar ni irse adelante']),
 'plancha_lateral':R_(junta(RECTA,todo(columna_giro=(-3,3)),{1:{'linea_cuerpo':(0,8),'columna_lado':(-4,4),'hombro_abre_l':(75,100)}}),['core'],['codo bajo el hombro','cuerpo en línea de cabeza a pies']),
}
