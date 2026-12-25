# Rangos biomecánicos que cada ejercicio tiene que cumplir. Los revisa biomecanica.py midiendo el esqueleto.
# mide: {momento k: {medida: (mínimo, máximo)}}, en grados o cm. Las medidas se explican en biomecanica.py.
# fuentes: solo estudios que respaldan ese punto. criterio: lo que sale de la física o de la técnica usual y TODAVÍA NO tiene estudio citado.
RANGOS={
 'press_banca_barra':dict(
  mide={0:{'codo':(0,15),'barra_hombro':(-5,5),'agarre_hombros':(1.5,1.9),'columna':(-20,0)},
        .5:{'hombro_abre':(45,75)},
        1:{'hombro_abre':(45,75),'antebrazo_vert':(0,20),'barra_cuerpo':(1.3,3.5),'barra_hombro':(-14,-5)}},
  fuentes={'agarre y apertura del brazo: se estudiaron agarres de 1 a 2 veces el ancho de hombros y 45, 70 y 90 grados; cerca de 90 con agarre ancho preocupa el espacio subacromial':'Noteboom et al. 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC11224528/'},
  criterio=['la barra toca el pecho abajo y termina sobre los hombros','antebrazo casi vertical abajo','la distancia entre hombros del esqueleto se mide entre articulaciones, que es menor que el ancho biacromial']),
 'sentadilla':dict(
  mide={0:{'rodilla':(0,12),'columna':(-5,5),'barra_medio_pie':(-4,4)},
        .5:{'rodilla_punta':(0,12),'columna':(-5,5),'barra_medio_pie':(-4,4)},
        1:{'muslo_horiz':(-12,2),'rodilla_punta':(0,12),'columna':(-5,5),'barra_medio_pie':(-4,4),'tibia':(15,40),'tronco':(20,45)}},
  fuentes={'profundidad paralela: el pliegue de la cadera queda apenas bajo el borde de la rótula':'Cotter et al. 2013, https://pubmed.ncbi.nlm.nih.gov/23085977/','tronco, tibia, pies y profundidad cambian la carga en cadera, rodilla y espalda':'Straub y Powers 2024, https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/'},
  criterio=['barra sobre el medio del pie, para que el peso quede sobre la base de apoyo','rodilla en la línea del pie','columna neutra']),
 'jalon_pecho':dict(
  mide={0:{'codo':(0,25),'hombro_abre':(125,165),'antebrazo_vert':(0,20)},
        1:{'hombro_abre':(20,50),'barra_cuerpo':(1.3,6),'tronco':(0,30),'antebrazo_vert':(0,36)}},
  fuentes={'agarre prono ancho por delante; el ancho de 1,5 veces los hombros y el tronco entre vertical y 30 grados son los que se compararon':'estudio de 2025, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12452428/ y Lusk et al. 2010, https://pubmed.ncbi.nlm.nih.gov/20543740/'},
  criterio=['la barra baja hasta la parte alta del pecho','brazos casi estirados arriba']),
 'lateral_mancuernas':dict(
  mide={0:{'codo':(5,25),'hombro_abre':(0,25)},
        .5:{'hombro_plano':(15,40),'codo':(5,25)},
        1:{'hombro_abre':(80,95),'hombro_plano':(20,40),'codo':(5,25),'tronco':(0,8),'columna':(-5,5)}},
  fuentes={'plano de la escápula, 30 grados delante del plano frontal':'Jobe y Moynes, citados en Reinold et al. 2007, https://pmc.ncbi.nlm.nih.gov/articles/PMC2140071/'},
  criterio=['se sube hasta la altura del hombro','codo apenas doblado']),
 'peso_muerto_rumano':dict(
  mide={0:{'rodilla':(10,20),'codo':(0,15),'barra_cuerpo':(1.3,4),'columna':(-5,5)},
        .5:{'rodilla':(10,20),'codo':(0,15),'barra_cuerpo':(1.3,4),'columna':(-5,5)},
        1:{'rodilla':(10,20),'codo':(0,15),'barra_cuerpo':(1.3,4),'columna':(-5,5),'barra_medio_pie':(-5,5),'tronco':(55,80)}},
  fuentes={'rodilla doblada unos 15 grados y barra pegada a las piernas en toda la bajada':'Lee et al. 2018, https://pmc.ncbi.nlm.nih.gov/articles/PMC6323186/'},
  criterio=['columna neutra','brazos estirados, solo sostienen','barra sobre el medio del pie']),
}
