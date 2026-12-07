export const games = [
  ['voluntario','¿Quién es ese voluntario?','Descubre quién aparece en la foto antes de que se acabe el tiempo.', 'Adivinanza', '◉', 'lilac', 2500],
  ['2048','2048','Desliza las fichas y suma números iguales hasta llegar a 2048.', 'Rompecabezas', '2048', 'sky', 300000],
  ['fusion','Fusión navideña','Deja caer adornos y junta los que sean iguales para descubrir al perrito CENDII.', 'Fusión', '✦', 'mint', 100000],
];
export const categories = [
  'La más chata del CENDII','El más pro en Free Fire','El más arrastrado','El más fosforito',
  'Mejor desintegración','Mejor dúo','El que dice “ya estoy llegando” cuando ni siquiera ha salido de su casa',
];
export const levels = ['Copito de nieve','Explorador navideño','Guardián de regalos','Maestro de chocolatada','Estrella CENDII','Leyenda navideña'];
export const thresholds = [0,100,250,500,950,1600];
export const mascot = ['santa','arbol','reno','capa','corona'];
export const wardrobe = ['Polo Norte','Chocolatada','Bosque encantado','Noche de gala'];
export const fortune = [
  'Compartir una buena historia también abriga.', 'Hoy la suerte viene con una segunda taza de chocolate.',
  'Un gesto pequeño puede ser el recuerdo favorito de alguien.', 'Si la nieve borra tus huellas, dibuja un camino nuevo.',
  'Da las gracias por algo que sueles dar por hecho.', 'El universo sugiere que mandes ese meme.',
  'Tu plan B podría convertirse en una excelente anécdota.', 'Haz espacio para lo inesperado y guarda una galleta para después.',
];
export const tarot = [
  ['El Perrito Sabio','✦','Escucha con calma','Una buena pregunta abrirá una puerta','Hazle espacio a una pausa'],
  ['La Estrella','★','Brillas en los pequeños detalles','Alguien notará tu esfuerzo','Orienta a alguien que acaba de llegar'],
  ['El Regalo','✧','Tienes algo valioso que compartir','Una sorpresa alegrará la tarde','Regala tiempo, aunque sean cinco minutos'],
  ['La Chocolatada','☕','Necesitas un momento acogedor','Una conversación te dará calor','Sirve una taza extra'],
  ['La Luna','☾','Tu intuición pide silencio','Lo que parecía confuso se aclarará','Duerme antes de decidir'],
  ['El Caos','ϟ','Te entusiasman las ideas nuevas','Un cambio de planes traerá risas','Lleva una buena historia como plan B'],
  ['El Voluntario Perdido','⌖','Estás explorando sin mapa','Un desvío te traerá compañía','Pregunta por el camino'],
  ['La Corona','♕','Tu dedicación merece reconocimiento','Tendrás algo que celebrar','Aplaude a alguien más'],
  ['La Campana','♢','Ya puedes hacerte escuchar','Una invitación te sacará de la rutina','Envía ese mensaje pendiente'],
  ['El Abrazo','♡','Tienes espacio para el cariño','Alguien encontrará consuelo en ti','Pregunta qué necesita antes de ayudar'],
  ['La Amistad','∞','Te hace bien sentirte parte','Un recuerdo compartido volverá','Escribe a quien te hizo reír'],
  ['El Renacer','❋','Estás listo para empezar de nuevo','El primer paso será pequeño','Prueba durante diez minutos'],
  ['La Chispa','✷','Estás lleno de ideas','Habrá una oportunidad para improvisar','Dibuja el primer borrador'],
  ['El Meme Supremo','☺','Tu humor desarma tensiones','El chat se llenará de carcajadas','Comparte humor del que todos puedan disfrutar'],
  ['El Destino','✵','Se abren varias posibilidades','Una decisión sencilla marcará el día','Elige lo que te dé curiosidad'],
  ['La Fortuna','❈','Puedes disfrutar de pequeñas victorias','Aparecerá un buen momento para intentar algo','Celebra aunque sea un avance mínimo'],
  ['El Corazón','♥','Sabes cuidar a tu gente','Escucharás un agradecimiento inesperado','Di lo que aprecias de alguien'],
  ['El Sol','☀','Tienes energía para empezar','Una actividad te contagiará entusiasmo','Invita a otra persona a participar'],
  ['El Camino','↟','Tu constancia ya se nota','Un tramo difícil se hará más fácil en grupo','Lleva compañía'],
  ['El Deseo','✶','Sabes qué te ilusiona','Un paso concreto se hará posible','Escríbelo y empieza por lo pequeño'],
  ['La Magia','✴','Miras lo cotidiano con curiosidad','Descubrirás un detalle que nadie vio','Haz una sorpresa sencilla'],
  ['La Gran Celebración','❊','Traes ganas de reunirte','Volverás a reírte de una vieja historia','Guarda un lugar para quien se sume'],
];
export const signs = ['Aries','Tauro','Géminis','Cáncer','Leo','Virgo','Libra','Escorpio','Sagitario','Capricornio','Acuario','Piscis'];
export const signIcons = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
export const gameMap = Object.fromEntries(games.map(game => [game[0],game]));
export const activities = {tarot:20,horoscopo:10,cristal:10,secret:10,personalizar:15};
