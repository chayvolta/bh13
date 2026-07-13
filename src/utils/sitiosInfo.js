/**
 * SITIOS_INFO - Metadatos adicionales para cada uno de los sitios prioritarios de la Bahía Histórica.
 * Contiene información de dirección, horarios, costo/tipo de acceso y una descripción sintética.
 * Se accede indexado por la posición de visualización del sitio en la interfaz.
 * 
 * @type {Array<{name: string, direccion: string, horario: string, acceso: string, descripcion: string}>}
 */
export const SITIOS_INFO = [
  {
    name: "El Malecón",
    direccion: "Corredor Muelle - Malecón, frente al Zócalo y Playa Tlacopanocha",
    horario: "Espacio peatonal abierto al público durante todo el día",
    acceso: "Acceso libre",
    descripcion: "Este corredor fue el punto clave para la llegada y movimiento de mercancías del Galeón de Manila, además de funcionar como área estratégica de vigilancia del puerto. Su diseño abierto hacia el mar y adaptado al clima permitió el desarrollo de actividades comerciales y sociales. Actualmente conserva su esencia tradicional, ofreciendo vistas hacia la Terminal Marítima, la actividad de los pescadores locales y un agradable recorrido peatonal junto al mar."
  },
  {
    name: "Marinabus",
    direccion: "Estación Zócalo/Fuerte, frente a la Terminal Marítima. Estación Puerto Marqués",
    horario: "Consulta los horarios en taquilla o en sus redes sociales",
    acceso: "Con costo",
    descripcion: "Este servicio de transporte marítimo conecta de forma práctica y escénica el centro histórico con Puerto Marqués. Durante el recorrido es posible disfrutar del contraste entre la vida tradicional de los pescadores, las playas y la modernidad del puerto, en una experiencia cómoda y accesible para descubrir Acapulco desde el mar."
  },
  {
    name: "Jardín del Puerto",
    direccion: "Avenida Costera Miguel Alemán, junto al Malecón y la Terminal Marítima",
    horario: "De 07:00 a 22:00 horas",
    acceso: "Acceso libre",
    descripcion: "Este mirador frente al mar es un lugar ideal para relajarse y disfrutar de la brisa marina, el sonido de las olas y una de las mejores vistas panorámicas de la bahía. Además de ser un espacio perfecto para descansar y caminar al atardecer, forma parte de la historia de Acapulco, ya que en esta zona se establecieron algunas de las primeras familias fundadoras de la ciudad. Su diseño abierto hacia el océano lo ha convertido en un símbolo de tranquilidad y conexión con el mar."
  },
  {
    name: "Fuerte de San Diego",
    direccion: "Calle Hornitos sin número, frente a la Terminal Marítima",
    horario: "Martes a domingo de 09:00 a 18:00 horas",
    acceso: "Sin costo para adultos, domingos acceso gratuito. Acceso gratuito a estudiantes, profesores y adultos mayores con credencial del INAPAM, niños menores de 13 años y personas con discapacidad",
    descripcion: "Esta majestuosa fortificación pentagonal no es solo un monumento, sino la fortaleza más importante del Océano Pacífico, su diseño de traza estrellada protegía el flujo de riquezas como seda y porcelana que conectaba a Asia con Europa a través de la Nueva España. Reconocido por la UNESCO como Sitio de Memoria de las Rutas de las Personas Esclavizadas, constituye la joya de la ingeniería militar más importante del Océano Pacífico."
  },
  {
    name: "Museo de las Ocho Regiones",
    direccion: "Calle Hornitos sin número, a un costado del Fuerte de San Diego",
    horario: "Martes a domingo de 10:00 a 15:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "(Complejo Cultural Siete Regiones) Este museo reúne la riqueza cultural y la identidad de las ocho regiones de Guerrero en un solo espacio en Acapulco. Destaca el mural \"Alegoría: La Divina Danza del Sur\" de Hafid Álvarez Camargo, una obra que celebra las tradiciones, danzas y expresiones comunitarias del estado. Durante la visita, puedes admirar el mural y disfrutar de muestras de arte guerrerense."
  },
  {
    name: "Museo de la Máscara",
    direccion: "Calle Hornitos sin número, dentro del Complejo Siete Regiones",
    horario: "Martes a domingo de 10:00 a 17:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "Inaugurado en 2018, este museo custodia mil piezas rituales y decorativas que representan la dualidad de la vida y la muerte. El recinto pone especial énfasis en la identidad guerrerense y en la herencia africana."
  },
  {
    name: "Museo Histórico Naval de Acapulco",
    direccion: "Calle Hornitos sin número, Nave 3 del Corredor Cultural Siete Regiones",
    horario: "Martes a sábado de 10:00 a 17 horas",
    acceso: "Con costo y acceso gratuito para niños",
    descripcion: "Este recinto explica la importancia de Acapulco como punto clave del comercio transpacífico y la historia de las rutas del Galeón de Manila. A través de salas temáticas y talleres de réplicas navales, los visitantes descubren más de 450 años de exploración marítima, navegación y construcción naval."
  },
  {
    name: "Edificio Oviedo",
    direccion: "Avenida Costera Miguel Alemán 207, junto al Zócalo",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Construido entre 1945 y 1948, este edificio del Zócalo fue pionero en Acapulco al integrar comercio, oficinas y hotel en un mismo espacio. Su estilo neocolonial y su avanzada estructura de concreto y acero lo convirtieron en un símbolo de la modernización turística del puerto y en una obra resistente al paso del tiempo, sismos y huracanes."
  },
  {
    name: "Plaza Juan Álvarez / Zócalo",
    direccion: "Independencia 1 esquina Quebrada, frente al Zócalo",
    horario: "Lunes a domingo de 07:00 a 20:00 horas",
    acceso: "Acceso libre",
    descripcion: "El centro histórico de Acapulco destaca por su singular diseño colonial como una plaza abierta al mar, creada para facilitar el comercio de la Nao de China y la defensa del puerto. Conocido popularmente como \"Zócalo\", hoy es un símbolo de resistencia y el corazón social y cultural del Acapulco tradicional."
  },
  {
    name: "Catedral de Nuestra Señora de la Soledad",
    direccion: "Independencia 1 esquina Quebrada, frente al Zócalo",
    horario: "Lunes a domingo de 07:00 a 20:00 horas",
    acceso: "Acceso libre",
    descripcion: "Diseñada en los años 40 por Federico Mariscal, destaca por su estilo ecléctico con influencias neocoloniales, moriscas y bizantinas, reconocible por sus distintivas cúpulas azules, que se integra abiertamente al entorno del Zócalo sin muros perimetrales. Además, refleja la historia de Acapulco como la antigua \"Ciudad de los Reyes\"."
  },
  {
    name: "Murales de Sofía Bassi",
    direccion: "Roberto Posada sin número, auditorio del Antiguo Ayuntamiento del Centro",
    horario: "Lunes a viernes de 09:00 a 17:00 horas",
    acceso: "Acceso gratuito",
    descripcion: "Esta obra maestra del surrealismo mexicano es un testimonio de libertad intelectual, ya que fue pintada por la artista Sofía Bassi en 1969 mientras se encontraba en prisión. Conocido como el \"Mural a tres manos\", contó con la colaboración de grandes maestros como José Luis Cuevas y Rafael Coronel, quienes se unieron a Bassi para crear una pieza que hoy es patrimonio cultural de Guerrero."
  },
  {
    name: "Hotel Misión",
    direccion: "Calle Profesor José Felipe Valle 12, a una cuadra del Zócalo",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Este hotel marca el inicio de una nueva era para el puerto: el momento exacto en que Acapulco dejó de ser solo un puerto comercial para convertirse en un destino turístico pensado para recibir visitantes. Fundado en 1930 por Alfonso Sayago, el hotel no se construyó desde cero, sino que se adaptó sobre una edificación tradicional con muros de adobe y techos de teja, conservando la esencia de la arquitectura local y transformándola en el primer modelo de turismo organizado de la ciudad."
  },
  {
    name: "Monumento al Galeón de Manila",
    direccion: "Plaza de la Quebrada, accesible a pie desde el Zócalo",
    horario: "",
    acceso: "Acceso libre",
    descripcion: "Inaugurado en 1936, este conjunto de concreto rinde homenaje a los 250 años de la ruta marítima que conectó a Acapulco con Filipinas y China. Es un monumento que celebra el intercambio de especias, sedas y porcelanas, pero también de personas y tradiciones que nos trajeron el arroz, el cocotero y la herencia de las \"Nao de China\" que hoy es parte vital de nuestra cultura."
  },
  {
    name: "Hotel El Mirador",
    direccion: "Zona de acantilados de La Quebrada, junto al monumento al Galeón de Manila",
    horario: "",
    acceso: "Acceso sujeto a la administración del sitio",
    descripcion: "Construido sobre los acantilados de La Quebrada, destaca por su arquitectura escalonada por convertirse en un exclusivo refugio del jet-set internacional durante las décadas de los 40 y 50. Hoy es un símbolo de la época dorada de Acapulco, reconocido por sus vistas al mar, su histórica alberca y su funicular sobre los acantilados."
  },
  {
    name: "La Quebrada",
    direccion: "Avenida Adolfo López Mateos sin número, Barrio 3 Pocitos",
    horario: "Funciones habituales a las 13:00, 19:30, 20:30 y 21:30 horas",
    acceso: "Con costo",
    descripcion: "Aunque parece una formación natural, es un corte artificial realizado en el siglo XVIII para refrescar el centro de Acapulco.\n\nDesde 1934, sus clavadistas la convirtieron en un símbolo cultural de Guerrero, realizando impresionantes saltos de 35 metros sincronizados con el oleaje."
  }
];
