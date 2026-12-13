import { dayOffset } from '../catalog.js';

const reviewedAt = '2026-11-11';
const bookFairDates = Array.from({ length: 13 }, (_, index) => dayOffset('2026-11-27', index));

export const localAgenda = [
  {
    id: 'annie-plaza-norte-nov-2026', kind: 'event', agendaCategory: 'theater', city: 'Lima',
    district: 'Independencia', venue: 'Teatro Plaza Norte', title: 'Annie, el musical de la esperanza',
    titleEn: 'Annie, the musical of hope',
    description: 'Annie llega a la mansión de Olivia Warbucks y encuentra la posibilidad de una nueva familia.',
    descriptionEn: 'Annie arrives at Olivia Warbucks’s mansion and finds the possibility of a new family.',
    sessions: ['2026-11-12T19:00:00-05:00', '2026-11-13T19:00:00-05:00'],
    kids: true, ageNote: 'La ficha recomienda la obra para todos. Los menores ingresan con un adulto y ambos requieren entrada.',
    ageNoteEn: 'Recommended for all audiences. Minors must attend with an adult and both need a ticket.',
    source: 'Teleticket', url: 'https://teleticket.com.pe/evento/alicia-el-musical-de-la-esperanza-teatro-plaza-norte',
    reviewedAt, tags: ['musical', 'familia']
  },
  {
    id: 'ricitos-oro-arlequin-nov-2026', kind: 'event', agendaCategory: 'theater', city: 'Lima',
    district: 'Miraflores', venue: 'Teatro Auditorio Miraflores', title: 'Ricitos de Oro · Arlequín Teatro',
    titleEn: 'Goldilocks · Arlequín Teatro',
    description: 'Adaptación teatral del cuento de Ricitos de Oro y los tres osos.',
    descriptionEn: 'A stage adaptation of Goldilocks and the Three Bears.',
    sessions: ['2026-11-14T14:30:00-05:00', '2026-11-15T14:30:00-05:00'],
    kids: true, minAge: 2, ageNote: 'Los menores ingresan con un adulto. Ambos requieren entrada.',
    ageNoteEn: 'Minors must attend with an adult. Both need a ticket.',
    source: 'Teleticket', url: 'https://teleticket.com.pe/evento/ricitos-de-oro-arlequin-teatro-teatro-auditorio-miraflores',
    reviewedAt, tags: ['familia', 'cuento']
  },
  {
    id: 'desencuentros-ccpucp-nov-2026', kind: 'event', agendaCategory: 'theater', city: 'Lima',
    district: 'San Isidro', venue: 'Centro Cultural PUCP', title: 'Desencuentros',
    description: 'Obra de Gino Luque sobre vínculos que se resquebrajan. El Centro Cultural PUCP anuncia la temporada del 5 de noviembre al 7 de diciembre.',
    descriptionEn: 'A play by Gino Luque about fractured relationships. Centro Cultural PUCP lists the run from November 5 to December 7.',
    sessions: ['2026-11-12T20:00:00-05:00'],
    status: 'pending',
    confirmationNote: 'La temporada y el horario de los jueves constan en la PUCP. Joinnus muestra el 12 de noviembre en su cartelera, pero la ficha individual restringió el acceso. Cupos y demás funciones por verificar.',
    confirmationNoteEn: 'PUCP lists the run and Thursday times. Joinnus lists November 12, but the individual page restricted access. Availability and other performances remain unverified.',
    source: 'Centro Cultural PUCP', url: 'https://facultad-artes-escenicas.pucp.edu.pe/actividades/desencuentros-una-mirada-a-los-vinculos-fracturados-y-las-huellas-del-pasado-teatro-pucp/',
    referenceSource: 'Joinnus', referenceUrl: 'https://www.joinnus.com/events/theater/lima-desencuentros-79815',
    reviewedAt, tags: ['teatro', 'joinnus']
  },
  {
    id: 'buraco-barranco-nov-2026', kind: 'event', agendaCategory: 'concerts', city: 'Lima',
    district: 'Barranco', venue: 'Sargento Pimienta', title: 'Buraco en concierto',
    description: 'Reencuentro de la banda de rock con sus integrantes originales.',
    descriptionEn: 'A reunion concert with the rock band’s original members.',
    sessions: ['2026-11-13T20:00:00-05:00'], minAge: 18, kids: false,
    ageNote: 'Evento marcado 18+ por la boletería.', ageNoteEn: 'The ticket seller marks this event as 18+.',
    source: 'Passline', url: 'https://www.passline.com/eventos/buraco-en-concierto',
    reviewedAt, tags: ['rock']
  },
  {
    id: 'explosion-latina-bellavista-nov-2026', kind: 'event', agendaCategory: 'concerts', city: 'Callao',
    district: 'Bellavista', venue: 'Rústica Mallplaza Bellavista', title: 'Explosión Latina con Josimar y su Yambú',
    description: 'Concierto de salsa, reparto y cumbia con Josimar y su Yambú y JP El Chamaco.',
    descriptionEn: 'Salsa, reparto and cumbia with Josimar y su Yambú and JP El Chamaco.',
    sessions: ['2026-11-14T23:00:00-05:00'],
    source: 'VAOPE', url: 'https://vaope.com/eventos/salsa/explosion-latina-con-josimar-y-su-yambu-jp-el-chamaco-y-mas-en-rustica-mallplaza-bellavista',
    reviewedAt, tags: ['salsa', 'cumbia']
  },
  {
    id: 'gala-campeones-callao-nov-2026', kind: 'event', agendaCategory: 'concerts', city: 'Callao',
    district: 'Callao Cercado', venue: 'Teatro Municipal del Callao', title: 'Gala de Campeones · Callao',
    description: 'Espectáculo musical con Mr. Nik, Paulina Villalobos, Favio Enríquez y Sasha.',
    descriptionEn: 'A live musical show with Mr. Nik, Paulina Villalobos, Favio Enríquez and Sasha.',
    sessions: ['2026-11-27T19:00:00-05:00'], kids: true, minAge: 5,
    ageNote: 'Los menores ingresan con un adulto. Ambos requieren entrada.',
    ageNoteEn: 'Minors must attend with an adult. Both need a ticket.',
    source: 'Teleticket', url: 'https://teleticket.com.pe/evento/gala-de-campeones-callao-teatro-municipal-del-callao',
    reviewedAt, tags: ['música', 'familia']
  },
  {
    id: 'chayanne-lima-dic-2026', kind: 'event', agendaCategory: 'concerts', city: 'Lima',
    district: 'Lima Cercado', venue: 'Estadio Nacional', title: 'Chayanne · Bailemos Otra Vez',
    description: 'El cantante puertorriqueño vuelve a Lima con su gira de pop latino.',
    descriptionEn: 'The Puerto Rican singer returns to Lima with his Latin pop tour.',
    sessions: ['2026-12-02T21:00:00-05:00'], minAge: 6,
    ageNote: 'Recomendado desde los 14 años. Ingreso desde los 6 años con un adulto y entrada para ambos.',
    ageNoteEn: 'Recommended for ages 14+. Admission starts at 6 with an adult and a ticket for each attendee.',
    source: 'Ticketmaster Perú', url: 'https://www.ticketmaster.pe/event/chayanne-bailemos-otra-vez-tour-2026-home',
    reviewedAt, tags: ['pop latino']
  },
  {
    id: 'martin-garrix-lima-dic-2026', kind: 'event', agendaCategory: 'concerts', city: 'Lima',
    district: 'Ate', venue: 'Arena Monumental', title: 'Martin Garrix · Americas Tour',
    description: 'Fecha de la gira de música electrónica en Lima. La boletería anuncia al artista principal después de medianoche.',
    descriptionEn: 'An electronic music tour date in Lima. The ticket seller lists the headliner after midnight.',
    sessions: ['2026-12-07T21:00:00-05:00'], minAge: 10,
    ageNote: 'Recomendado para adultos. Los menores de 10 a 17 años ingresan con un adulto responsable.',
    ageNoteEn: 'Recommended for adults. Attendees aged 10 to 17 need an accompanying adult.',
    source: 'Ticketmaster Perú', url: 'https://www.ticketmaster.pe/event/martin-garrix-americas-tour',
    reviewedAt, tags: ['música electrónica']
  },
  {
    id: 'feria-libro-ricardo-palma-2026', kind: 'event', agendaCategory: 'fairs', city: 'Lima',
    district: 'Miraflores', venue: 'Parque Kennedy', title: '47.ª Feria del Libro Ricardo Palma',
    titleEn: '47th Ricardo Palma Book Fair',
    description: 'Feria de acceso libre con librerías, editoriales y actividades culturales. La programación de cada presentación se consulta en la fuente.',
    descriptionEn: 'Free-entry fair with booksellers, publishers and cultural activities. See the source for individual presentations.',
    dates: bookFairDates, kids: true, minAge: 0,
    scheduleNote: 'Del 27 de noviembre al 9 de diciembre de 2026. Consulta los horarios del programa en la fuente.',
    scheduleNoteEn: 'November 27 to December 9, 2026. Check the source for programme times.',
    source: 'Cámara Peruana del Libro',
    url: 'https://cpl.org.pe/la-47-feria-del-libro-ricardo-palma-regresa-con-mas-de-200-actividades-culturales-del-27-de-noviembre-al-9-de-diciembre/',
    reviewedAt, tags: ['libros', 'familia', 'entrada libre']
  },
  {
    id: 'feria-tecnologica-ate-dic-2026', kind: 'event', agendaCategory: 'fairs', city: 'Lima',
    district: 'Ate', title: 'Feria Tecnológica Universitaria 2026', titleEn: 'University Technology Fair 2026',
    description: 'Anuncio de una feria estudiantil en Ate. La dirección publicada está incompleta.',
    descriptionEn: 'A listing for a student fair in Ate. The published address is incomplete.',
    dates: ['2026-12-05'], status: 'pending',
    scheduleNote: '5 de diciembre, de 10:00 a 18:00 según el anuncio. Horario por confirmar.',
    scheduleNoteEn: 'December 5, 10:00 to 18:00 per the listing. Times remain unverified.',
    confirmationNote: 'Eventbrite mostró el anuncio indexado. Falta verificar con el organizador el recinto, el horario y la inscripción.',
    confirmationNoteEn: 'Eventbrite indexed the listing. The venue, times and registration still need confirmation from the organizer.',
    source: 'Eventbrite', url: 'https://www.eventbrite.com/e/feria-tecnologica-universitaria-2026-tickets-2003535860693',
    reviewedAt, tags: ['tecnología', 'estudiantes']
  },
  {
    id: 'guia-lomas-lucumo', kind: 'guide', agendaCategory: 'trips', city: 'Lima',
    district: 'Pachacámac', venue: 'Quebrada Verde', title: 'Senderos de las Lomas de Lúcumo',
    titleEn: 'Lomas de Lúcumo trails',
    description: 'Guía para una caminata por las lomas costeras de Pachacámac. Consulta la temporada, el estado de los senderos y el horario antes de salir.',
    descriptionEn: 'A guide to walking in the coastal hills of Pachacámac. Check the season, trail conditions and hours before leaving.',
    source: 'Municipalidad de Lima', url: 'https://visitalima.pe/atractivos/lomas-de-lucumo/',
    referenceSource: 'Vamos Perú · El Comercio', referenceUrl: 'https://elcomercio.pe/vamos/consejos-de-viajes/lomas-de-lucumo-un-destino-ideal-cerca-de-lima-para-las-parejas-aventureras-fotos-noticia/?outputType=amp',
    reviewedAt, tags: ['senderismo', 'naturaleza']
  },
  {
    id: 'tour-centro-historico-fwtp', kind: 'experience', agendaCategory: 'trips', city: 'Lima',
    district: 'Lima Cercado', venue: 'Centro Histórico de Lima', title: 'Caminata guiada por el Centro Histórico',
    titleEn: 'Guided walk through Lima’s historic center',
    description: 'Recorrido a pie por el centro de Lima con un guía. La modalidad a base de propinas se ofrece a visitantes extranjeros.',
    descriptionEn: 'A guided walk through downtown Lima. The tip-based option is offered to foreign visitors.',
    scheduleNote: 'El operador indica salidas de lunes a sábado. Confirma tu horario y punto de encuentro antes de salir.',
    scheduleNoteEn: 'The operator lists Monday to Saturday departures. Confirm your time and meeting point before leaving.',
    confirmationNote: 'Para peruanos, el operador ofrece otra modalidad. Revisa las condiciones de la opción que elijas.',
    confirmationNoteEn: 'The operator offers a separate option for Peruvian residents. Review the terms for your selection.',
    source: 'Free Walking Tours Peru', url: 'https://freewalkingtoursperu.com/es/tours-lima/free-walking-tour-lima/',
    reviewedAt, tags: ['caminata', 'centro histórico']
  },
  {
    id: 'tour-monumental-callao', kind: 'experience', agendaCategory: 'trips', city: 'Callao',
    district: 'Callao Cercado', venue: 'Zona Monumental del Callao', title: 'Recorrido por Monumental Callao',
    titleEn: 'Monumental Callao walking tour',
    description: 'Recorrido de arte urbano, historia y patrimonio por el centro del primer puerto.',
    descriptionEn: 'A tour of street art, history and heritage in the historic port district.',
    kids: true, ageNote: 'El operador publica tarifa infantil para edades de 6 a 12 años. Consulta si admite menores de 6.',
    ageNoteEn: 'The operator lists a child price for ages 6 to 12. Check whether children under 6 can attend.',
    scheduleNote: 'El operador anuncia recorridos de martes a domingo. Consulta horario y reserva.',
    scheduleNoteEn: 'The operator lists tours from Tuesday to Sunday. Check times and reservations.',
    source: 'Monumental Callao', url: 'https://www.monumentalcallao.com/turismo',
    reviewedAt, tags: ['caminata', 'arte urbano']
  },
  {
    id: 'guia-turismo-callao', kind: 'guide', agendaCategory: 'trips', city: 'Callao',
    district: 'Varios distritos', venue: 'Callao y La Punta', title: 'Guía para recorrer el Callao',
    titleEn: 'Guide to exploring Callao',
    description: 'Guía municipal de patrimonio, museos y recorridos en la bahía para planificar una salida a tu ritmo.',
    descriptionEn: 'A municipal guide to heritage, museums and trips around the bay, to help plan your own outing.',
    source: 'Municipalidad Provincial del Callao', url: 'https://www.municallao.gob.pe/culturayturismo/',
    reviewedAt, tags: ['museos', 'bahía', 'La Punta']
  }
];
