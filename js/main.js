/* =========================================================
   A&M Universe · interacciones
   Tema (claro/oscuro), idioma (ES/EN), WhatsApp, menú, reveal
   ========================================================= */
(function () {
  "use strict";

  /* El número y los mensajes de WhatsApp están en js/config.js y js/whatsapp.js */

  /* ---------- Traducciones ---------- */
  var I18N = {
    es: {
      "shop.size": "Talla", "nav.faq": "FAQ",
      "aria.lang": "Cambiar idioma", "aria.theme": "Cambiar tema", "aria.cart": "Ver carrito",
      "aria.menu": "Menú", "aria.cartclose": "Cerrar carrito", "aria.totop": "Volver arriba",
      "fit.regular": "Regular fit", "fit.oversized": "Oversized",
      "faq.eyebrow": "Preguntas frecuentes", "faq.title": "Resolvemos tus dudas",
      "faq.q1": "¿Hacen envíos a toda Colombia?", "faq.a1": "Sí. Estamos en Calarcá, Quindío y enviamos a todas las ciudades del país. Coordinamos el envío contigo por WhatsApp.",
      "faq.q2": "¿Qué tallas manejan?", "faq.a2": "Nuestras camisetas están disponibles en tallas S, M, L y XL. Si tienes dudas con tu talla, escríbenos y te asesoramos.",
      "faq.q3": "¿Cómo pago mi pedido?", "faq.a3": "Aceptamos Nequi, Daviplata y Bre-B (al 321 579 9683), transferencia bancaria y contra entrega según tu ciudad. Cuando nos envías tu pedido por WhatsApp, acordamos contigo la forma de pago. Fácil y seguro.",
      "faq.q4": "¿Cómo ayuda mi compra a los animales?", "faq.a4": "Un porcentaje de cada venta se destina a fundaciones y a los animales de la calle: comida, cuidado y apoyo para su adopción.",
      "faq.q5": "¿De qué material son las camisetas?", "faq.a5": "Son de algodón suave y cómodo, con estampados originales de cada colección, pensados para durar.",
      "faq.q6": "¿Puedo cambiar la talla?", "faq.a6": "Claro. Escríbenos por WhatsApp y te ayudamos con el cambio de talla de la forma más sencilla.",
      "nav.essentials": "Esenciales", "footer.explore": "Explora",
      "ess.eyebrow": "Esenciales",
      "ess.title": "Los básicos que no fallan.",
      "ess.lead": "Básicos en algodón suave, para usar con todo.",
      "ess.note": "👕 Imágenes de referencia (mockups) — se reemplazan fácilmente desde el panel cuando lleguen las fotos reales.",
      "nav.shop": "Tienda", "hero.badge": "Colección Océano",
      "shop.eyebrow": "Camisetas",
      "shop.lead": "Cada horma tiene sus propios diseños. Elige tu horma, tu talla y, si quieres, el color.",
      "shop.add": "Agregar",
      "oceano.eyebrow": "Colección · Disponible", "oceano.title": "Océano",
      "oceano.lead": "El mar que nos inspira. Conoce su historia, la vida que lo habita y por qué todavía estamos a tiempo de cuidarlo.",
      "oceano.back": "← Volver a la tienda",
      "oceano.ver": "Ver camisetas", "fel.shop.title": "Las camisetas de Felina",
      "esp.regular.lead": "Corte clásico, a tu medida.",
      "esp.oversized.lead": "Corte amplio y relajado, con diseños propios.",
      "esp.esenciales.lead": "Básicos en algodón suave, para usar con todo.",
      "esp.vacio": "Muy pronto, nuevos diseños en este espacio. Escríbenos y te avisamos.",
      "fel.eyebrow": "Colección 002", "fel.title": "Felina",
      "fel.lead": "Un mundo de instintos, misterios y supervivencia.", "fel.btn": "Ver camisetas",
      "fel.s1.eyebrow": "La historia de esta colección",
      "fel.s1.title": "Una familia extraordinaria",
      "fel.s1.p1": "Desde los pequeños gatos que comparten nuestro hogar hasta los grandes felinos que recorren los bosques y montañas del planeta, todos pertenecen a una familia extraordinaria: los felinos.",
      "fel.s1.p2": "¿Sabías que existen <strong>40 especies de felinos silvestres</strong> reconocidas por el Grupo de Especialistas en Felinos de la Unión Internacional para la Conservación de la Naturaleza (UICN)? (IUCN – Cat Specialist Group)",
      "fel.s1.p3": "Sin embargo, muchos de ellos enfrentan un futuro incierto. El tigre, por ejemplo, está clasificado como En Peligro y su población mundial se estima <strong>entre 2.608 y 3.905 individuos maduros</strong>, según la evaluación de la Lista Roja de la UICN publicada en 2022 (evaluación del tigre). La pérdida de hábitat, la caza furtiva y la disminución de sus presas siguen amenazando su supervivencia.",
      "fel.s1.p4": "En Latinoamérica, el jaguarundi, protagonista de nuestra identidad, también enfrenta desafíos. En julio de 2026 fue reclasificado como Casi Amenazado por la UICN, debido a presiones como la fragmentación de su hábitat y los atropellamientos (IUCN Cat Specialist Group).",
      "fel.stat1.num": "40",
      "fel.link1": "especies silvestres",
      "fel.stat2.num": "2.608–3.905",
      "fel.link2": "tigres adultos",
      "fel.stat3.num": "2.663",
      "fel.link3": "linces ibéricos",
      "fel.s2.eyebrow": "Buenas noticias",
      "fel.s2.title": "Pero hay razones para tener esperanza",
      "fel.s2.p1": "El lince ibérico, que estuvo al borde de la extinción, alcanzó <strong>2.663 ejemplares</strong> registrados en España y Portugal durante 2025, un crecimiento del 10,9 % frente al año anterior. Un resultado extraordinario de décadas de conservación (Fundación Biodiversidad, 2026).",
      "fel.s3.eyebrow": "Del bosque a casa",
      "fel.s3.title": "También en nuestros hogares",
      "fel.s3.p1": "La historia de los felinos también llega hasta nuestros hogares. Los gatos domésticos descienden del gato montés africano (<em>Felis lybica</em>). Un estudio publicado en la revista científica Science en 2025, que analizó 87 genomas antiguos y modernos, aportó nuevas evidencias sobre su expansión desde el norte de África hacia Europa hace aproximadamente 2.000 años (Science, 2025).",
      "fel.s3.p2": "Porque incluso los grandes depredadores tienen algo en común con el pequeño gato que duerme a nuestro lado: todos forman parte de una historia natural que merece continuar.",
      "fel.cur.eyebrow": "Dato curioso",
      "fel.cur.title": "¿Sabías que casi todos los gatos naranjas son machos?",
      "fel.cur.p1": "El secreto está en sus cromosomas. El gen responsable de su característico pelaje está ligado al cromosoma X, por eso los machos necesitan una sola copia de la variante naranja, mientras que las hembras normalmente necesitan dos.",
      "fel.cur.p2": "¡Un pequeño detalle en su ADN que hace que estos felinos sean todavía más fascinantes!",
      "fel.end.p1": "Conocerlos es el primer paso para comprenderlos. Protegerlos es una oportunidad para que las próximas generaciones también puedan maravillarse con ellos.",
      "fel.end.quote": "Cada felino tiene un mundo. Cada mundo merece seguir existiendo.",

      "size.title": "Guía de tallas", "size.note": "Medidas de referencia de la prenda (Regular fit). El Oversized queda más holgado. ¿Dudas con tu talla? Escríbenos.",
      "shop.note": "👕 Imágenes de referencia (mockups) — se reemplazan fácilmente cuando lleguen las fotos reales de las camisetas.",
      "shop.ocean.name": "Camiseta Océano", "shop.ocean.desc": "Estampado del mar y la vida que lo habita. Algodón suave, tallas S–XL.",
      "shop.animal.name": "Camiseta Coral", "shop.animal.desc": "Los arrecifes de coral y su color de vida. Algodón suave, tallas S–XL.",
      "shop.stars.name": "Camiseta Ballena", "shop.stars.desc": "Las ballenas jorobadas que visitan el Pacífico colombiano. Algodón suave, tallas S–XL.",
      "shop.origen.name": "Camiseta Tortuga", "shop.origen.desc": "Las tortugas marinas que anidan en nuestras costas. Algodón suave, tallas S–XL.",
      "cart.title": "Tu carrito", "cart.empty": "Tu carrito está vacío.", "cart.total": "Total",
      "cart.checkout": "Finalizar pedido por WhatsApp", "cart.continue": "Seguir comprando",
      "cart.note": "Coordinamos el pago y el envío contigo por WhatsApp.",
      "topbar": "🐾 Un porcentaje de cada venta ayuda a los animales de la calle · Envíos a toda Colombia",
      "nav.purpose": "Propósito", "nav.impact": "Impacto", "nav.contact": "Contacto",
      "cta.write": "Escríbenos",
      "hero.eyebrow": "Moda con propósito · Calarcá, Quindío",
      "hero.title": "Diseño con propósito.",
      "hero.sub": "Prendas que cuentan historias. Un proyecto orgánico y diferente que viste tu piel mientras cuida la de los animales y la del planeta.",
      "hero.cta1": "Ver colección Océano",
      "hero.cta2": "Escríbenos por WhatsApp",
      "hero.h1": "Camisetas estampadas de animales con propósito",
      "hero.ver": "Ver camisetas",
      "dest.title": "Lo más nuevo de la tienda",
      "dest.lead": "Elige tu talla y agrégala al carrito. Pides por WhatsApp y te la enviamos a cualquier ciudad de Colombia.",
      "values.title": "Nuestros valores",
      "value.1.t": "Ayuda animal", "value.1.d": "Un porcentaje de cada venta va a fundaciones y animales de la calle.",
      "value.2.t": "Conciencia", "value.2.d": "Cada colección invita a cuidar el medio ambiente y a los animales.",
      "value.3.t": "Hecho con alma", "value.3.d": "Un proyecto orgánico y diferente, creado con cariño desde el Quindío.",
      "value.4.t": "Envíos nacionales", "value.4.d": "Desde Calarcá enviamos a todas las ciudades de Colombia.",
      "purpose.eyebrow": "Nuestro propósito",
      "purpose.title": "Vestir con conciencia, dejar huella",
      "purpose.lead": "A&M Universe nace de una idea sencilla: que lo que usas también pueda hacer el bien. Creamos camisetas estampadas que cuentan historias sobre la naturaleza y los animales que amamos, y con cada una ayudamos a quienes más lo necesitan.",
      "purpose.c1.t": "Animales de la calle", "purpose.c1.d": "Destinamos parte de cada venta a fundaciones y a los animalitos de la calle que buscan una segunda oportunidad.",
      "purpose.c2.t": "Nuestros valores", "purpose.c2.d": "Conciencia, respeto por los animales, autenticidad y transparencia en cada diseño.",
      "purpose.c3.t": "Medio ambiente", "purpose.c3.d": "Creamos conciencia sobre el cuidado del planeta con cada historia y cada colección que lanzamos.",
      "purpose.c4.t": "Marca con causa", "purpose.c4.d": "No es solo ropa: es un proyecto con propósito que crece contigo y suma personas que quieren un mundo mejor.",
      "collections.eyebrow": "Colecciones",
      "coll.index": "Colección",
      "collections.title": "Lleva contigo una parte del océano.",
      "collections.lead": "Lanzamos por colecciones temáticas. Cada una nace de una historia real sobre la naturaleza y los animales, para que lleves contigo algo más que un diseño.",
      "tag.available": "Disponible", "tag.soon": "Próximamente",
      "portal.title": "Cada colección es un nuevo mundo.",
      "portal.lead": "Creemos que cada mundo tiene una historia que contar. Por eso creamos colecciones inspiradas en lugares, criaturas, aventuras, emociones y todo aquello que nos invita a mirar el mundo de manera diferente.",
      "portal.lead2": "Explora cada universo. Descubre su historia. Hazlo parte de la tuya.",
      "portal.ocean.name": "Océano",
      "portal.ocean.desc": "Hay un mundo entero bajo la superficie.",
      "portal.ocean.cta": "Ver colección →",
      "portal.felina.tag": "Nueva colección",
      "portal.felina.name": "Felina",
      "portal.felina.desc": "Un mundo de instintos, misterios y supervivencia.",
      "portal.felina.cta": "Ver colección →",
      "ocn.s1.eyebrow": "La historia de esta colección",
      "ocn.s1.title": "Un mundo entero bajo la superficie",
      "ocn.s1.p1": "El océano cubre cerca de tres cuartas partes de nuestro planeta y es hogar de una enorme diversidad de vida. Sin embargo, todavía conocemos muy poco de este universo.",
      "ocn.s1.p2": "Una de sus habitantes más amenazadas es la tortuga carey (<em>Eretmochelys imbricata</em>), clasificada como En Peligro Crítico por la UICN (Unión Internacional para la Conservación de la Naturaleza). La pérdida de hábitat, la captura, la contaminación y el comercio ilegal de su caparazón se encuentran entre las amenazas que enfrenta.",
      "ocn.s1.p3": "Y no solo sus habitantes están en riesgo. Los arrecifes de coral también enfrentan una amenaza creciente: el blanqueamiento coralino que ocurre por el calentamiento del mar. Cuando el agua permanece demasiado caliente, los corales expulsan las microalgas que viven en sus tejidos y que proporcionan gran parte de su color y energía. Si el estrés térmico persiste, pueden enfermar o morir. El evento global de blanqueamiento coralino entre 2023 y 2025 fue registrado y documentado por la NOAA (Administración Nacional Oceánica y Atmosférica de Estados Unidos), convirtiéndose en el episodio más extenso observado hasta la fecha, afectando aproximadamente al <strong>84,4 % de los arrecifes de coral del mundo</strong>.",
      "ocn.s2.eyebrow": "Buenas noticias",
      "ocn.s2.title": "Pero todavía hay esperanza",
      "ocn.s2.p1": "La conservación funciona. Proteger ecosistemas, restaurar áreas degradadas y reducir las presiones sobre el océano puede ayudar a que la vida marina se recupere. A nivel mundial, existe el objetivo de conservar y gestionar eficazmente al menos el <strong>30 % de los océanos y zonas costeras para 2030</strong>.",
      "ocn.stat1.num": "84,4%",
      "ocn.stat1": "de los arrecifes de coral del mundo afectados por el blanqueamiento (2023–2025)",
      "ocn.stat2.num": "30%",
      "ocn.stat2": "de los océanos y zonas costeras: la meta global de conservación para 2030",
      "ocn.stat3.num": "8.500 km",
      "ocn.stat3": "recorren las ballenas jorobadas desde la Antártida hasta el Pacífico colombiano",
      "ocn.link1": "coral blanqueado", "ocn.link2": "meta 2030", "ocn.link3": "las ballenas",
      "ocn.cur.eyebrow": "Dato curioso",
      "ocn.cur.title": "Un viaje de miles de kilómetros",
      "ocn.cur.p1": "Cada año, las ballenas jorobadas llegan al Pacífico colombiano después de recorrer cerca de 8.500 kilómetros desde la Antártida. Entre julio y octubre, las aguas cálidas del Pacífico se convierten en escenario de reproducción, nacimiento y crianza de sus ballenatos.",
      "ocn.cur.p2": "Su llegada puede observarse en lugares como Bahía Málaga, Gorgona y Utría, donde el avistamiento responsable busca disfrutar de este espectáculo sin alterar el comportamiento de los animales.",
      "ocn.cur.quote": "Ver una ballena es un privilegio. Dejarla tranquila también es parte de admirarla.",
      "ocn.s5.eyebrow": "Cómo ayudar",
      "ocn.s5.title": "Pequeñas acciones, grandes mareas",
      "ocn.s5.lead": "No hace falta vivir frente al mar para protegerlo.",
      "ocn.a1.t": "Reduce los plásticos de un solo uso",
      "ocn.a1.d": "Lleva siempre una botella reutilizable y una bolsa de tela, y evita los desechables cuando tengas alternativa.",
      "ocn.a2.t": "La basura que ves, no la ignores",
      "ocn.a2.d": "Si encuentras residuos en una caminata, recógelos con cuidado y deposítalos donde corresponde. Lo que termina en una calle puede llegar a un río, y lo que llega a un río puede terminar en el océano.",
      "ocn.a3.t": "Consume de forma responsable",
      "ocn.a3.d": "Infórmate sobre el origen de los productos marinos que consumes y apoya la pesca responsable.",
      "ocn.a4.t": "Aprende y comparte",
      "ocn.a4.d": "Hablar del océano también es protegerlo: lo que conocemos, lo valoramos; y lo que valoramos, queremos conservarlo.",
      "impact.eyebrow": "Tu compra deja huella",
      "impact.title": "Cada camiseta ayuda a un animalito",
      "impact.lead": "Un porcentaje de las ganancias de cada venta se destina a fundaciones y a los animales de la calle. Al vestir A&M Universe te unes a una causa que da de comer, protege y busca hogar para quienes no tienen voz.",
      "impact.cta": "Suma tu granito de arena",
      "impact.count.live": "🟢 En vivo", "impact.count.shirts": "camisetas vendidas", "impact.count.money": "apartado para los animalitos",
      "impact.quote": "“Queremos que la gente adopte, se concientice sobre el medio ambiente y los animales, y que cada compra se convierta en ayuda real.”",
      "rescue.eyebrow": "Nuestra causa",
      "rescue.title": "Ellos son la razón",
      "rescue.lead": "Cada camiseta ayuda a animales de la calle como estos a encontrar comida, cuidado y, ojalá, un hogar para siempre.",
      "rescue.note": "📸 Fotos de referencia temporales — pronto pondremos las historias reales de los animalitos que ayudamos.",
      "shipping.eyebrow": "Cómo comprar",
      "shipping.title": "Fácil, y con envíos a toda Colombia",
      "shipping.lead": "Estamos en Calarcá, Quindío, y enviamos a todo el país. Comprar es tan simple como escribirnos.",
      "step.1.t": "Elige tu diseño", "step.1.d": "Explora nuestras colecciones y encuentra la historia que más te representa.",
      "step.2.t": "Escríbenos por WhatsApp", "step.2.d": "Cuéntanos qué quieres, tu talla y tu ciudad. Te asesoramos con gusto.",
      "step.3.t": "Recíbelo en casa", "step.3.d": "Coordinamos el pago y el envío para que tu pedido llegue a tu puerta.",
      "contact.title": "Hagamos historia juntos",
      "contact.lead": "¿Lista o listo para vestir con propósito? Escríbenos por WhatsApp y con gusto te ayudamos a elegir.",
      "contact.cta": "Escríbenos: 321 579 9683",
      "contact.loc": "<svg class='ci' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z'/><circle cx='12' cy='10' r='2.5'/></svg> Calarcá, Quindío · Colombia — envíos a todo el país",
      "footer.tag": "Diseño con propósito. Camisetas que cuentan historias y ayudan a los animales.",
      "footer.legal": "Políticas y términos",
      "footer.made": "Hecho con <svg class='ci' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M12 20.3 3.9 12.2a5 5 0 0 1 7.05-7.05L12 6.2l.95-1.05a5 5 0 0 1 7.05 7.05L12 20.3Z'/></svg> en el Quindío, Colombia"
    },
    en: {
      "shop.size": "Size", "nav.faq": "FAQ",
      "aria.lang": "Change language", "aria.theme": "Change theme", "aria.cart": "View cart",
      "aria.menu": "Menu", "aria.cartclose": "Close cart", "aria.totop": "Back to top",
      "fit.regular": "Regular fit", "fit.oversized": "Oversized",
      "faq.eyebrow": "Frequently asked", "faq.title": "Your questions, answered",
      "faq.q1": "Do you ship across Colombia?", "faq.a1": "Yes. We're in Calarcá, Quindío and ship to every city in the country. We arrange delivery with you on WhatsApp.",
      "faq.q2": "What sizes do you offer?", "faq.a2": "Our t-shirts come in sizes S, M, L and XL. If you're unsure about your size, message us and we'll help.",
      "faq.q3": "How do I pay?", "faq.a3": "We accept Nequi, Daviplata and Bre-B (to 321 579 9683), bank transfer and cash on delivery depending on your city. Once you send us your order on WhatsApp, we agree on how you'll pay. Easy and secure.",
      "faq.q4": "How does my purchase help the animals?", "faq.a4": "A share of every sale goes to shelters and street animals: food, care and support for their adoption.",
      "faq.q5": "What are the t-shirts made of?", "faq.a5": "Soft, comfortable cotton with original prints from each collection, made to last.",
      "faq.q6": "Can I change the size?", "faq.a6": "Of course. Message us on WhatsApp and we'll help you exchange the size easily.",
      "nav.essentials": "Essentials", "footer.explore": "Explore",
      "ess.eyebrow": "Essentials · Basics",
      "ess.title": "The basics that never fail.",
      "ess.lead": "Plain soft-cotton tees that go with everything. Choose your fit and size.",
      "ess.note": "👕 Reference images (mockups) — easy to swap from the panel once the real photos are ready.",
      "nav.shop": "Shop", "hero.badge": "Ocean Collection",
      "shop.eyebrow": "Ocean collection · T-shirts",
      "shop.lead": "Garments inspired by the creatures that live beneath the surface. Choose your fit and size.",
      "shop.add": "Add",
      "oceano.eyebrow": "Collection · Available", "oceano.title": "Ocean",
      "oceano.lead": "The sea that inspires us. Discover its story, the life within it and why we're still in time to protect it.",
      "oceano.back": "← Back to shop",
      "size.title": "Size guide", "size.note": "Reference garment measurements (Regular fit). Oversized is roomier. Not sure about your size? Message us.",
      "shop.note": "👕 Reference images (mockups) — easy to swap once you have the real product photos.",
      "shop.ocean.name": "Ocean Tee", "shop.ocean.desc": "A print of the sea and the life within it. Soft cotton, sizes S–XL.",
      "shop.animal.name": "Coral Tee", "shop.animal.desc": "The coral reefs and their living color. Soft cotton, sizes S–XL.",
      "shop.stars.name": "Whale Tee", "shop.stars.desc": "The humpback whales that visit the Colombian Pacific. Soft cotton, sizes S–XL.",
      "shop.origen.name": "Turtle Tee", "shop.origen.desc": "The sea turtles that nest on our coasts. Soft cotton, sizes S–XL.",
      "cart.title": "Your cart", "cart.empty": "Your cart is empty.", "cart.total": "Total",
      "cart.checkout": "Checkout on WhatsApp", "cart.continue": "Keep shopping",
      "cart.note": "We'll arrange payment and shipping with you on WhatsApp.",
      "topbar": "🐾 A share of every sale helps street animals · Shipping across Colombia",
      "nav.purpose": "Purpose", "nav.impact": "Impact", "nav.contact": "Contact",
      "cta.write": "Message us",
      "hero.eyebrow": "Fashion with purpose · Calarcá, Quindío",
      "hero.title": "Design with purpose.",
      "hero.sub": "Garments that tell stories. An organic, different project that dresses your skin while caring for animals and the planet.",
      "hero.cta1": "View Ocean collection",
      "hero.cta2": "Message us on WhatsApp",
      "hero.h1": "Printed animal t-shirts with a purpose",
      "hero.ver": "See t-shirts",
      "dest.title": "New in the shop",
      "dest.lead": "Pick your size and add it to the cart. Order on WhatsApp and we ship anywhere in Colombia.",
      "values.title": "Our values",
      "value.1.t": "Animal aid", "value.1.d": "A share of every sale goes to shelters and street animals.",
      "value.2.t": "Awareness", "value.2.d": "Every collection is an invitation to care for the planet and its animals.",
      "value.3.t": "Made with soul", "value.3.d": "An organic, different project, crafted with love from Quindío.",
      "value.4.t": "Nationwide shipping", "value.4.d": "From Calarcá we ship to every city in Colombia.",
      "purpose.eyebrow": "Our purpose",
      "purpose.title": "Wear with conscience, leave a mark",
      "purpose.lead": "A&M Universe was born from a simple idea: that what you wear can also do good. We create printed t-shirts that tell stories about the nature and animals we love, and with every one we help those who need it most.",
      "purpose.c1.t": "Street animals", "purpose.c1.d": "Part of every sale goes to shelters and the street animals looking for a second chance.",
      "purpose.c2.t": "Our values", "purpose.c2.d": "Awareness, respect for animals, authenticity and transparency in every design.",
      "purpose.c3.t": "Environment", "purpose.c3.d": "We raise awareness about caring for the planet with every story and collection we release.",
      "purpose.c4.t": "A brand with a cause", "purpose.c4.d": "It's not just clothing: it's a purpose-driven project that grows with you and gathers people who want a better world.",
      "collections.eyebrow": "Collections",
      "coll.index": "Collection",
      "collections.title": "Carry a piece of the ocean with you.",
      "collections.lead": "We release themed collections. Each one is born from a real story about nature and animals, so you carry more than just a design.",
      "tag.available": "Available", "tag.soon": "Coming soon",
      "portal.title": "Every collection is a new world.",
      "portal.lead": "We believe every world has a story to tell. That's why we create collections inspired by places, creatures, adventures, emotions and everything that invites us to look at the world differently.",
      "portal.lead2": "Explore each universe. Discover its story. Make it part of yours.",
      "portal.ocean.name": "Ocean",
      "portal.ocean.desc": "There's a whole world beneath the surface.",
      "portal.ocean.cta": "View collection →",
      "portal.felina.tag": "Coming soon · in the works",
      "portal.felina.name": "Felina",
      "portal.felina.desc": "A universe of gazes, instincts and personalities in the making.",
      "portal.felina.cta": "Keep me posted →",
      "ocn.s1.eyebrow": "The story of this collection",
      "ocn.s1.title": "A whole world beneath the surface",
      "ocn.s1.p1": "The ocean covers nearly three quarters of our planet and is home to an enormous diversity of life. Yet we still know very little about this universe.",
      "ocn.s1.p2": "One of its most threatened inhabitants is the hawksbill turtle (<em>Eretmochelys imbricata</em>), classified as Critically Endangered by the IUCN (International Union for Conservation of Nature). Habitat loss, capture, pollution and the illegal trade of its shell are among the threats it faces.",
      "ocn.s1.p3": "And it's not only its inhabitants that are at risk. Coral reefs also face a growing threat: coral bleaching caused by the warming of the sea. When the water stays too warm, corals expel the microalgae that live in their tissues and provide much of their color and energy. If the heat stress persists, they can sicken or die. The global coral bleaching event between 2023 and 2025 was recorded and documented by NOAA (the United States' National Oceanic and Atmospheric Administration), becoming the most extensive episode observed to date, affecting approximately <strong>84.4% of the world's coral reefs</strong>.",
      "ocn.s2.eyebrow": "Good news",
      "ocn.s2.title": "But there's still hope",
      "ocn.s2.p1": "Conservation works. Protecting ecosystems, restoring degraded areas and reducing pressures on the ocean can help marine life recover. Globally, there is a goal to effectively conserve and manage at least <strong>30% of oceans and coastal areas by 2030</strong>.",
      "ocn.stat1.num": "84.4%",
      "ocn.stat1": "of the world's coral reefs affected by bleaching (2023–2025)",
      "ocn.stat2.num": "30%",
      "ocn.stat2": "of oceans and coastal areas: the global conservation goal for 2030",
      "ocn.stat3.num": "8,500 km",
      "ocn.stat3": "traveled by humpback whales from Antarctica to the Colombian Pacific",
      "ocn.link1": "coral bleached", "ocn.link2": "2030 goal", "ocn.link3": "the whales",
      "ocn.cur.eyebrow": "A curious fact",
      "ocn.cur.title": "A journey of thousands of kilometers",
      "ocn.cur.p1": "Every year, humpback whales reach the Colombian Pacific after traveling nearly 8,500 kilometers from Antarctica. Between July and October, the warm Pacific waters become the setting for their mating, calving and raising their young.",
      "ocn.cur.p2": "Their arrival can be seen in places like Bahía Málaga, Gorgona and Utría, where responsible whale watching aims to enjoy this spectacle without disturbing the animals' behavior.",
      "ocn.cur.quote": "Seeing a whale is a privilege. Leaving it in peace is also part of admiring it.",
      "ocn.s5.eyebrow": "How to help",
      "ocn.s5.title": "Small actions, big tides",
      "ocn.s5.lead": "You don't need to live by the sea to protect it.",
      "ocn.a1.t": "Cut down on single-use plastics",
      "ocn.a1.d": "Always carry a reusable bottle and a cloth bag, and skip disposables whenever you have an alternative.",
      "ocn.a2.t": "Don't ignore the litter you see",
      "ocn.a2.d": "If you come across waste on a walk, pick it up carefully and dispose of it properly. What ends up on a street can reach a river, and what reaches a river can end up in the ocean.",
      "ocn.a3.t": "Consume responsibly",
      "ocn.a3.d": "Learn about where the seafood you eat comes from and support responsible fishing.",
      "ocn.a4.t": "Learn and share",
      "ocn.a4.d": "Talking about the ocean is also protecting it: what we know, we value; and what we value, we want to preserve.",
      "impact.eyebrow": "Your purchase leaves a mark",
      "impact.title": "Every t-shirt helps an animal",
      "impact.lead": "A share of the profit from every sale goes to shelters and street animals. By wearing A&M Universe you join a cause that feeds, protects and finds homes for those without a voice.",
      "impact.cta": "Add your grain of sand",
      "impact.count.live": "🟢 Live", "impact.count.shirts": "t-shirts sold", "impact.count.money": "set aside for the animals",
      "impact.quote": "“We want people to adopt, to become aware of the environment and animals, and for every purchase to turn into real help.”",
      "rescue.eyebrow": "Our cause",
      "rescue.title": "They are the reason",
      "rescue.lead": "Every t-shirt helps street animals like these find food, care and, hopefully, a forever home.",
      "rescue.note": "📸 Temporary reference photos — soon we'll share the real stories of the animals we help.",
      "shipping.eyebrow": "How to buy",
      "shipping.title": "Easy, with shipping across Colombia",
      "shipping.lead": "We're in Calarcá, Quindío, and we ship nationwide. Buying is as simple as sending us a message.",
      "step.1.t": "Choose your design", "step.1.d": "Explore our collections and find the story that represents you most.",
      "step.2.t": "Message us on WhatsApp", "step.2.d": "Tell us what you want, your size and your city. We'll gladly help.",
      "step.3.t": "Get it at home", "step.3.d": "We arrange payment and shipping so your order arrives at your door.",
      "contact.title": "Let's make history together",
      "contact.lead": "Ready to wear with purpose? Message us on WhatsApp and we'll gladly help you choose.",
      "contact.cta": "Message us: 321 579 9683",
      "contact.loc": "<svg class='ci' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z'/><circle cx='12' cy='10' r='2.5'/></svg> Calarcá, Quindío · Colombia — shipping across the country",
      "footer.tag": "Design with purpose. T-shirts that tell stories and help animals.",
      "footer.legal": "Policies & terms",
      "footer.made": "Made with <svg class='ci' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'><path d='M12 20.3 3.9 12.2a5 5 0 0 1 7.05-7.05L12 6.2l.95-1.05a5 5 0 0 1 7.05 7.05L12 20.3Z'/></svg> in Quindío, Colombia"
    }
  };

  var root = document.documentElement;

  /* ---------- Idioma ---------- */
  function applyLang(lang) {
    if (!I18N[lang]) lang = "es";
    var dict = I18N[lang];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] != null) {
        var v = dict[key];
        /* Solo se escribe si cambió: reescribir el mismo texto obliga al
           navegador a volver a pintarlo, y el título grande (H1) contaba
           como "contenido nuevo" segundos después de verse (LCP lento). */
        if (v.indexOf("<") !== -1) { if (el.innerHTML !== v) el.innerHTML = v; }
        else if (el.textContent !== v) el.textContent = v;
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var ak = el.getAttribute("data-i18n-aria");
      if (dict[ak] != null) el.setAttribute("aria-label", dict[ak]);
    });
    root.setAttribute("lang", lang);
    var label = document.querySelector(".lang-label");
    if (label) label.textContent = lang.toUpperCase();
    if (window.AYM_WA) window.AYM_WA.pintar();
    document.dispatchEvent(new Event("aym:langchange"));
    try { localStorage.setItem("aym-lang", lang); } catch (e) {}
  }

  /* Textos editables desde el panel (js/textos.js -> data/textos.json) */
  window.AYM_I18N = {
    dicts: I18N,
    apply: function () { applyLang(root.getAttribute("lang") === "en" ? "en" : "es"); }
  };

  /* ---------- Tema ---------- */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("aym-theme", theme); } catch (e) {}
  }

  /* ---------- Init ---------- */
  var savedLang, savedTheme;
  try { savedLang = localStorage.getItem("aym-lang"); } catch (e) {}
  try { savedTheme = localStorage.getItem("aym-theme"); } catch (e) {}

  /* La tienda es solo en español (las dueñas lo pidieron así). Se fuerza el
     español aunque alguien tenga guardado "en" de cuando existía el botón de
     idioma: si no, esa persona seguiría viendo la página en inglés. */
  savedLang = "es";
  if (!savedTheme) {
    savedTheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  applyTheme(savedTheme);
  applyLang(savedLang);

  document.addEventListener("DOMContentLoaded", function () {
    // año
    var yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();

    // toggle tema
    var themeBtn = document.getElementById("theme-toggle");
    if (themeBtn) themeBtn.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });

    // header con sombra + botón "volver arriba"
    var header = document.querySelector(".site-header");
    var toTop = document.getElementById("to-top");
    var onScroll = function () {
      if (header) header.classList.toggle("scrolled", window.scrollY > 8);
      if (toTop) toTop.classList.toggle("show", window.scrollY > 640);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    // menú móvil
    var menuBtn = document.getElementById("menu-btn");
    var nav = document.getElementById("main-nav");
    var scrim = document.createElement("div");
    scrim.className = "nav-scrim";
    document.body.appendChild(scrim);

    /* El menú se aparta con transform, así que estando cerrado sus enlaces
       seguían recibiendo foco fuera de la pantalla. inert lo evita, y solo
       se aplica cuando el menú actúa como panel lateral (en escritorio la
       barra está siempre visible y no debe marcarse nunca inert). */
    function esPanelLateral() {
      /* Debe coincidir con el punto de corte del CSS (820px). Antes estaba en
         860: entre 821 y 860 el menú se marcaba inert sin ser panel lateral, y
         en esas anchuras la barra de escritorio quedaba sin poder pulsarse. */
      return window.matchMedia && window.matchMedia("(max-width: 820px)").matches;
    }
    function sincronizaInert() {
      nav.inert = esPanelLateral() && !nav.classList.contains("open");
    }
    function closeMenu() {
      var estaba = nav.classList.contains("open");
      nav.classList.remove("open");
      scrim.classList.remove("show");
      document.body.classList.remove("nav-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
      if (estaba && menuBtn && nav.contains(document.activeElement)) menuBtn.focus();
      sincronizaInert();
    }
    function toggleMenu() {
      var open = nav.classList.toggle("open");
      scrim.classList.toggle("show", open);
      document.body.classList.toggle("nav-open", open);
      if (menuBtn) menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      sincronizaInert();
      if (open) { var primero = nav.querySelector("a"); if (primero) primero.focus(); }
      else if (menuBtn) menuBtn.focus();
    }
    sincronizaInert();
    window.addEventListener("resize", sincronizaInert);
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", toggleMenu);
      scrim.addEventListener("click", closeMenu);
      nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMenu); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    }

    /* WhatsApp flotante: se aparta si queda encima de un botón "Agregar", de
       una talla o de la guía de tallas (pasa en el celular al recorrer las
       camisetas). Vuelve a aparecer apenas deja de taparlos. */
    var flot = document.querySelector(".wa-float");
    var revisando = false;
    function apartarFlotante() {
      revisando = false;
      if (!flot) return;
      var r = flot.getBoundingClientRect(), m = 10, choca = false;
      if (!r.width) return;
      var cosas = document.querySelectorAll(".btn-add, .size-pill, .link-guia, .shop-tab, .add-toast, .hero-cta .btn, .destacadas-mas .btn");
      for (var i = 0; i < cosas.length && !choca; i++) {
        var q = cosas[i].getBoundingClientRect();
        if (!q.width || q.bottom < 0 || q.top > window.innerHeight) continue;
        if (q.bottom < r.top - m || q.top > r.bottom + m || q.right < r.left - m || q.left > r.right + m) continue;
        choca = true;
      }
      flot.classList.toggle("is-apartado", choca);
    }
    function pedirRevision() { if (!revisando) { revisando = true; requestAnimationFrame(apartarFlotante); } }
    window.addEventListener("scroll", pedirRevision, { passive: true });
    window.addEventListener("resize", pedirRevision);
    document.addEventListener("aym:productsrendered", pedirRevision);
    document.addEventListener("aym:viewchange", function () { setTimeout(pedirRevision, 50); });

    // reveal al hacer scroll
    var targets = document.querySelectorAll(
      ".section-head, .card-purpose, .product, .value, .step, .impact-quote, .gallery-item, .faq-item, .contact-inner"
    );
    if ("IntersectionObserver" in window) {
      targets.forEach(function (el, i) {
        el.classList.add("reveal");
        el.style.transitionDelay = (i % 4) * 70 + "ms";
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      targets.forEach(function (el) { io.observe(el); });
    }
  });
})();
