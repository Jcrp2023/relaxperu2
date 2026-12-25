// Provincial divisions from INEI ubigeo codes, grouped by department.
export const provinces = {
  "Amazonas": ["Bagua", "Bongará", "Chachapoyas", "Condorcanqui", "Luya", "Rodríguez de Mendoza", "Utcubamba"],
  "Áncash": ["Aija", "Antonio Raymondi", "Asunción", "Bolognesi", "Carhuaz", "Carlos Fermín Fitzcarrald", "Casma", "Corongo", "Huaraz", "Huari", "Huarmey", "Huaylas", "Mariscal Luzuriaga", "Ocros", "Pallasca", "Pomabamba", "Recuay", "Santa", "Sihuas", "Yungay"],
  "Apurímac": ["Abancay", "Andahuaylas", "Antabamba", "Aymaraes", "Chincheros", "Cotabambas", "Grau"],
  "Arequipa": ["Arequipa", "Camaná", "Caravelí", "Castilla", "Caylloma", "Condesuyos", "Islay", "La Unión"],
  "Ayacucho": ["Cangallo", "Huamanga", "Huanca Sancos", "Huanta", "La Mar", "Lucanas", "Parinacochas", "Páucar del Sara Sara", "Sucre", "Vilcas Huamán", "Víctor Fajardo"],
  "Cajamarca": ["Cajabamba", "Cajamarca", "Celendín", "Chota", "Contumazá", "Cutervo", "Hualgayoc", "Jaén", "San Ignacio", "San Marcos", "San Miguel", "San Pablo", "Santa Cruz"],
  "Callao": ["Callao"],
  "Cusco": ["Acomayo", "Anta", "Calca", "Canas", "Canchis", "Chumbivilcas", "Cusco", "Espinar", "La Convención", "Paruro", "Paucartambo", "Quispicanchi", "Urubamba"],
  "Huancavelica": ["Acobamba", "Angaraes", "Castrovirreyna", "Churcampa", "Huancavelica", "Huaytará", "Tayacaja"],
  "Huánuco": ["Ambo", "Dos de Mayo", "Huacaybamba", "Huamalíes", "Huánuco", "Lauricocha", "Leoncio Prado", "Marañón", "Pachitea", "Puerto Inca", "Yarowilca"],
  "Ica": ["Chincha", "Ica", "Nazca", "Palpa", "Pisco"],
  "Junín": ["Chanchamayo", "Chupaca", "Concepción", "Huancayo", "Jauja", "Junín", "Satipo", "Tarma", "Yauli"],
  "La Libertad": ["Ascope", "Bolívar", "Chepén", "Gran Chimú", "Julcán", "Otuzco", "Pacasmayo", "Pataz", "Santiago de Chuco", "Sánchez Carrión", "Trujillo", "Virú"],
  "Lambayeque": ["Chiclayo", "Ferreñafe", "Lambayeque"],
  "Lima": ["Barranca", "Cajatambo", "Canta", "Cañete", "Huaral", "Huarochirí", "Huaura", "Lima", "Oyón", "Yauyos"],
  "Loreto": ["Alto Amazonas", "Datem del Marañón", "Loreto", "Mariscal Ramón Castilla", "Maynas", "Putumayo", "Requena", "Ucayali"],
  "Madre de Dios": ["Manú", "Tahuamanu", "Tambopata"],
  "Moquegua": ["General Sánchez Cerro", "Ilo", "Mariscal Nieto"],
  "Pasco": ["Daniel Alcides Carrión", "Oxapampa", "Pasco"],
  "Piura": ["Ayabaca", "Huancabamba", "Morropón", "Paita", "Piura", "Sechura", "Sullana", "Talara"],
  "Puno": ["Azángaro", "Carabaya", "Chucuito", "El Collao", "Huancané", "Lampa", "Melgar", "Moho", "Puno", "San Antonio de Putina", "San Román", "Sandia", "Yunguyo"],
  "San Martín": ["Bellavista", "El Dorado", "Huallaga", "Lamas", "Mariscal Cáceres", "Moyobamba", "Picota", "Rioja", "San Martín", "Tocache"],
  "Tacna": ["Candarave", "Jorge Basadre", "Tacna", "Tarata"],
  "Tumbes": ["Contralmirante Villar", "Tumbes", "Zarumilla"],
  "Ucayali": ["Atalaya", "Coronel Portillo", "Padre Abad", "Purús"],
};
export const limaDistricts = ["Cercado de Lima", "Ancón", "Ate", "Barranco", "Breña", "Carabayllo", "Chaclacayo", "Chorrillos", "Cieneguilla", "Comas", "El Agustino", "Independencia", "Jesús María", "La Molina", "La Victoria", "Lince", "Los Olivos", "Lurigancho", "Lurín", "Magdalena del Mar", "Pueblo Libre", "Miraflores", "Pachacámac", "Pucusana", "Puente Piedra", "Punta Hermosa", "Punta Negra", "Rímac", "San Bartolo", "San Borja", "San Isidro", "San Juan de Lurigancho", "San Juan de Miraflores", "San Luis", "San Martín de Porres", "San Miguel", "Santa Anita", "Santa María del Mar", "Santa Rosa", "Santiago de Surco", "Surquillo", "Villa El Salvador", "Villa María del Triunfo"];

const key=s=>(s||'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const cities={Pucallpa:'Coronel Portillo',Iquitos:'Maynas',Tarapoto:'San Martín',Chimbote:'Santa',Juliaca:'San Román',Mollendo:'Islay',Ayacucho:'Huamanga',Tacna:'Tacna',Cabana:'Pallasca','Chavín de Huántar':'Huari',Chancay:'Huaral',Paracas:'Pisco',Huacho:'Huaura',Huaral:'Huaral'};
const territory=new Map(Object.entries(provinces).flatMap(([region,list])=>list.map(p=>[key(p),region])));
export function provinceOf(item){
  if(!item.province && item.city==='Lima' && key(item.district)==='chilca') return 'Cañete';
  return item.province || cities[item.city] || (territory.has(key(item.city))?item.city:'');
}
export function departmentOf(item){
  return item.department || territory.get(key(provinceOf(item))) || '';
}
export function sameDistrict(a,b){
  const alias={'huachipa':'lurigancho','lima cercado':'cercado de lima','lima':'cercado de lima','surco':'santiago de surco','chosica':'lurigancho','lurigancho-chosica':'lurigancho','magdalena':'magdalena del mar'};
  const name=x=>alias[key(x)]||key(x);
  return name(a)===name(b);
}
