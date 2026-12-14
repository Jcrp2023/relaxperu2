export const topics = {
  barrios:['Barrios y ciudad','City walks & tours'],
  arqueologia:['Arqueología','Archaeology'],
  museos:['Arte y museos','Art & museums'],
  sabores:['Gastronomía y talleres','Food & workshops'],
  naturaleza:['Naturaleza y fauna','Nature & wildlife'],
  aventura:['Aventura y deporte','Adventure & sports'],
  noche:['Lima de noche','Lima by night'],
  escapadas:['Escapadas y regiones','Day trips & regions']
};

const guides = {
  barrios:['tour-centro-historico-fwtp','tour-monumental-callao','guia-turismo-callao'],
  sabores:['lima-gastronomia'],
  naturaleza:['guia-lomas-lucumo'],
  escapadas:['ica-escapadas','cusco-rutas','piura-costa','iquitos-amazonia']
};
export function tourismTopic(item){
  if(item.topic) return item.topic;
  for(const [key,ids] of Object.entries(guides)) if(ids.includes(item.id)) return key;
  if(item.days){
    if(/huallamarca|pachacamac|puruchuco|pucllana/i.test(item.title)) return 'arqueologia';
    if(/museo|mali|mac lima|lugar de la memoria/i.test(item.venue+' '+item.title)) return 'museos';
  }
  if(item.kind==='event'){
    if(/^full day/i.test(item.title)) return 'escapadas';
    if(/tour del miedo|bar crawl/i.test(item.title)) return 'noche';
    if(/^tour monumental/i.test(item.title)) return 'barrios';
  }
  return '';
}

const trips = [
  ["sabores","barranco","Ruta gastronómica de Barranco","Barranco food walk","Barranco","Exquisito Perú","Degusta platos peruanos en una caminata guiada por el barrio.","Taste Peruvian dishes on a guided walk through the neighbourhood.","4 h","https://www.exquisitoperu.com/es/tour/barranco-lima-food-tour/"],
  ["sabores","ceviche","Del mercado al ceviche","From the market to ceviche","Surquillo","Mercado de Surquillo","Elige ingredientes en el mercado y prepara ceviche con un chef.","Explore the market and prepare ceviche with a chef.","2 h 30 min","https://www.exquisitoperu.com/es/tour/lima-ceviche-cooking-class-market-tour/"],
  ["sabores","desayuno","Desayuno limeño a pie","Lima breakfast walk","Miraflores","Exquisito Perú","Desayuna en negocios de Miraflores y recorre el mercado de Surquillo.","Visit local breakfast spots and browse Surquillo Market.","2 h 30 min","https://www.exquisitoperu.com/es/tour/miraflores-peruvian-breakfast-tour/"],
  ["sabores","chocolate","Del cacao a la barra de chocolate","Bean-to-bar chocolate workshop","Miraflores","ChocoMuseo","Prepara tu propio chocolate. Calcula una hora adicional para recogerlo.","Make your own chocolate. Allow an extra hour for pickup.","2 h","https://chocomuseo.com/eng/peru/lima-miraflores/miraflores-bean-to-bar/"],
  ["barrios","puente","Paseo al Puente de los Suspiros","Walk to the Bridge of Sighs","Barranco","Parque Municipal de Barranco","Camina por el centro de Barranco hasta el puente y la Bajada de Baños.","Walk from the heart of Barranco to the bridge and Bajada de Baños.","A tu ritmo","https://www.peru.travel/lima2019/es/conoce-lima/lugares-turisticos-cerca-a-las-sedes.html","Gratis"],
  ["barrios","colonial","Lima histórica y catacumbas de San Francisco","Historic Lima and San Francisco catacombs","Miraflores","Av. Petit Thouars 5492","Viaja en bus al Centro Histórico y visita el convento de San Francisco.","Ride to the historic centre and visit San Francisco Convent.","3 h 30 min · 11:00 / mar–dom también 14:30","https://www.mirabusperu.com/en/collections/tours/products/lima-de-dia-catacumbas-de-san-francisco","S/ 100 (adulto)",[0,1,2,3,4,5,6],"3 h 30 min · 11:00 / Tue–Sun also 14:30"],
  ["barrios","panorama","Costa Verde en bus panorámico","Costa Verde sightseeing bus","Miraflores","Av. Petit Thouars 5492","Recorre los parques y acantilados de Miraflores y Barranco.","Explore the parks and cliffs of Miraflores and Barranco.","2 h · 16:00","https://www.mirabusperu.com/products/expreso-costa-verde","S/ 30",[1]],
  ["noche","fuentes","Lima de noche y Circuito Mágico del Agua","Lima by night and the Magic Water Circuit","Miraflores","Av. Petit Thouars 5492","Combina un paseo panorámico con un espectáculo de fuentes, luces y música.","Take a sightseeing ride and enjoy a fountain, light and music show.","3 h · 18:30","https://www.mirabusperu.com/products/lima-colonial-y-circuito-magico-del-agua","S/ 80 (adulto)",[0,2,3,4,5,6]],
  ["aventura","bicicleta","En bicicleta de Barranco a Miraflores","Cycle from Barranco to Miraflores","Barranco","Barranco Bikes","Pedalea por los malecones y las calles de ambos distritos con un guía.","Cycle along the clifftops and through both districts with a guide.","3 h","https://barrancobikes.com/tours/"],
  ["naturaleza","villa","Caminata a la Laguna Mayor","Laguna Mayor wetland walk","Chorrillos","Pantanos de Villa","Recorre 1,5 km entre ida y vuelta hasta los miradores de la laguna.","Walk 1.5 km round trip to the wetland viewpoints.","1 h · 08:30 / 10:30 / 13:00 / 15:00","https://pantanosdevilla.pe/tradicional/","Consultar",[0,1,2,3,4,5,6]],
  ["naturaleza","genesis","Paseo en bote por la laguna Génesis","Boat ride on Génesis Lagoon","Chorrillos","Pantanos de Villa","Observa la vegetación y las aves del humedal desde el bote.","Watch wetland birds and plants from a boat.","30 min · 08:30 / 10:30 / 13:00 / 15:00","https://pantanosdevilla.pe/genesis/","Consultar",[0,1,2,3,4,5,6]],
  ["aventura","palomino","Navegación a los islotes Palomino","Boat trip to the Palomino islets","Callao","Islotes Palomino","Observa lobos marinos. Confirma embarque y condiciones del mar con un operador autorizado por Sernanp.","Watch sea lions. Check sea conditions and departure details with a Sernanp-authorised operator.","Consultar","https://www.gob.pe/institucion/sernanp/noticias/587903-islotes-palomino-la-colonia-mas-grande-de-lobos-marinos-para-visitar-este-verano"]
];

export const touristActivities = trips.map(([topic,slug,title,titleEn,district,venue,description,descriptionEn,scheduleNote,url,price='Consultar',days,scheduleNoteEn])=>({
  id:'turismo-'+slug, topic, title, titleEn, city: district==='Callao'?'Callao':'Lima',district,venue,
  description,descriptionEn,scheduleNote,days,url,price,
  scheduleNoteEn:scheduleNoteEn||({'Consultar':'Check with operator','A tu ritmo':'Self-guided'})[scheduleNote]||scheduleNote,
  category:topic==='sabores'?'food':'travel',agendaCategory:'trips',kind:'experience',
  source:new URL(url).hostname.replace(/^www\./,''),reviewedAt:'2026-12-13',
  tags:['turismo','tour',...topics[topic]]
}));
