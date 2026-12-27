# Ecos de Runaterra · contexto de desarrollo y pruebas

Actualizado el 27 de diciembre de 2026. Revisión consultada del juego 2D: `931f5c0c9c7c017c2911f4a3b4dd1bdb2d772fee`. Revisión consultada del prototipo 3D: `c5de88a90d3d8786c8b14abf5e14e4ab9cefb612`. El documento contiene spoilers de campaña.

## Orientación

Ecos de Runaterra es un RPG de aventura, exploración y combate por turnos. El viajero recorre regiones, conoce a sus habitantes, resuelve conflictos y puede vincular Ecos para formar un equipo. El universo de League of Legends es el punto de partida de la caracterización. La ruta del viajero, las misiones, el reparto secundario y la cronología de esta adaptación se desarrollan para Ecos de Runaterra.

| Qué te han pedido | Dónde empezar |
|---|---|
| Probar el juego habitual, una partida o un combate | `main`, [AGENTS.md](../AGENTS.md), guardado de prueba y [sección de QA](#pruebas-y-entrega). |
| Crear o corregir una zona pixel art | Fuente Tiled y definición lógica indicadas en [EDITAR_CONTENIDO.md](../EDITAR_CONTENIDO.md). Aplica la skill de mapas 2D. |
| Cambiar una misión, diálogo, NPC, aparición o receta | Localiza su ID en los catálogos y sigue su consumo en runtime. Revisa las condiciones y las partidas anteriores. |
| Probar a correr y saltar en los arrozales o comparar un escenario 3D | [Rama feature/3d-development](https://github.com/jaimetalaverabermejo/ecos-de-runaterra/tree/feature/3d-development/prototype-3d), instrucciones de su carpeta y skill 3D. |
| «El mapa gris de la isla» | Prototipo de continuidad territorial de Koeshin, Navori y Weh’le. Confirma la build o exportación concreta antes de probar. |

Para saber qué se puede jugar, consulta en este orden la revisión exacta, el registro activo y su código, una partida real y los documentos fechados. El README 2D y ciertos planes de Jonia conservan recuentos y estados de etapas iniciales. Los catálogos actuales y las condiciones de la build prevalecen para determinar qué está publicado, qué requiere avance y qué sigue reservado. `docs/diseno` mezcla referencias de diseño con notas de integración, por lo que conviene comprobar sus fechas y contrastarlas con los registros. `docs/archivo` guarda material histórico.

## Juego 2D · arquitectura y ejecución

RPG web en Phaser, TypeScript y Vite. El arte sigue una dirección pixel art inspirada en los RPG portátiles. La pantalla de referencia es 960 × 540. Las cuadrículas Tiled, los tamaños de las hojas y la escala efectiva en pantalla son medidas distintas. Consulta [ASSET_SPECS.md](ASSET_SPECS.md) y compara los píxeles visibles con el viajero en juego.

Con Node 22, ejecuta `npm install` y `npm run dev` en la raíz. `npm run build` prepara mapas, valida contenido y compila TypeScript y Vite. `npm run preview` sirve el resultado de producción local. GitHub Pages se construye automáticamente en cada push a `main`. El SHA de la compilación se pasa como `VITE_BUILD_ID` en el workflow. Anota siempre el commit y la URL de la build cuando reproduzcas un fallo.

| Componente | Ruta y responsabilidades |
|---|---|
| Arranque y escenas | `src/main.ts` y `src/scenes/`. Boot carga recursos, WorldScene ejecuta exploración y las escenas de Battle/DoubleBattle combates. StoryScene se reserva para recuerdos explícitos. |
| Contenido de campeones | `src/contenido/campeones/<id>/`. `personaje.json` define identidad narrativa, `eco.json` unidad jugable, `estadisticas.json` atributos, `habilidades.json` kit y `apariciones.json` encuentros. Formas e invocaciones tienen recursos propios. El catálogo descubre archivos por convención. |
| Mundo y mapas | `public/assets/world/` para TMJ, tilesets y arte. `src/data/world/regions/` para el registro lógico, llegadas, conexiones y posiciones en el mapa regional. |
| Población y guion | `src/contenido/mundo/npcs/`, `dialogos/`, `actores/` y `duelos/`. Los IDs permanecen estables aunque cambien coordenadas. Las condiciones deciden aparición, conversación y servicios. |
| Misiones y persistencia | `src/data/quests/`, `src/systems/` y `src/state/`. Localiza los objetivos, acciones y banderas ligados al guardado antes de editar. Verifica partidas iniciadas en revisiones anteriores. |
| Combate y sistemas de equipo | `BattleScene.ts`, `DoubleBattleScene.ts`, `src/ui/battle/`, catálogo de tipos, estadísticas y maestría. Showdown y Battle Sandbox sirven para aislar kits y animaciones. Confirma los errores de campaña también en Aventura. |
| Economía | `src/data/items/`, `public/assets/items/`, `src/data/recipes/crafting.json`, tiendas en `src/data/shops/`. Distingue icono, objeto, plano, receta y recompensa activa. Comprueba los cinco pasos si un icono existe pero el jugador no consigue el objeto. |
| Interfaz y controles | `src/input/`, `src/ui/` y las escenas de diario, perfiles, bolsa, reserva, equipo, mapa y ajustes. Consulta [controles](CONTROLES_Y_MOVIMIENTO.md), [iPad](IPAD_SETUP.md) y [HUD](COMBAT_HUD.md). |
| Audio | `audio/` y [AUDIO.md](AUDIO.md). Si una escena corta la música, verifica su regreso y los cambios de mapa o perfil. |

### Reglas que afectan a las pruebas

- Personaje y Eco son registros independientes. Hablar con el personaje puede activar una resonancia cuando lo declaran las acciones. La resonancia habilita encuentros bajo condiciones y la vinculación ocurre después. Completar la campaña de Jonia evita exigir una captura concreta como peaje.
- Los NPC se desplazan por terreno transitable, se detienen para hablar y reanudan su ruta. Una excepción estática debe estar autorizada y declarada, según AGENTS.md. La fauna ambiental y los encuentros de hierba tienen catálogos y propósitos distintos. Comprueba silueta y escala humana junto al viajero, especialmente en mapas que comparten actores de Bandle.
- El comerciante recurrente es el mercader nutria de Bandle, `otter-merchant`, con su puesto exterior. Su conversación abre la tienda directamente. Los santuarios de Soraka tienen accesos, posiciones de curación y servicios que deben probarse desde una partida real.
- Las escenas del presente discurren en el overworld con cámara y diálogo normales. Los recuerdos usan el tratamiento de StoryScene. Una escena de acompañamiento debe esperar si el jugador se aleja, reanudar al acercarse y finalizar una sola vez. Comprueba perder, aplazar y reintentar donde estén previstos.
- Los kits usan Q/W/E/R, estados, estadísticas, maestrías y afinidades. En combates dobles importa qué posiciones y equipos puede seleccionar una habilidad. Un aliado temporal controlado por IA puede tener reglas de recompensa distintas. Prueba KO, cambios de unidad, derrota, regreso y reintento junto con el flujo de victoria.

### Mapas Tiled, navegación y profundidad

Edita las fuentes `.tmj`/tilesets y conserva los retoques manuales. `scripts/prepare-tiled-maps.mjs` prepara los `.runtime.json` generados. `map.json` registra el mapa lógico. En Tiled, `Portals` declara `targetMap` y `targetSpawn`; `Spawns` define la llegada y `NpcSpawns` los puntos que usan los actores cuando están declarados. Prueba ambos extremos, incluida la salida exacta de cada puerta, barca o salto.

Separa la capa que dibuja suelo, la base física que bloquea y la parte alta que tapa al viajero. Un error típico hace visible el mapa y deja desactivada su colisión o sus puertas, o proyecta una escalera por encima del protagonista. Comprueba por delante y por detrás de paredes, árboles, puentes y fachadas. Las puertas deben dejar una aproximación libre y los muebles tapar según altura y posición. Para interiores, revisa las bases de paredes dobles, la lectura de estancias y la escala de camas y estanterías.

En Jonia, caminos de dos tiles, escaleras frontales con tres tramos centrales y remates, barranco continuo y puente alineado a ambas orillas. JO18 conserva su roca oscura. En Noxus, usa la revisión manual de Basilich para calles, manzanas y murallas, con el lenguaje propio de Puerto, Caravanas y capital. La capital tiene su segundo recinto en NO05; NO06 contiene el interior. En Shurima, la dirección trabajada pide acueductos como sistema conectado y montañas o pasos que delimiten el desierto. El experimento de tormenta de arena vive en `experiments/` y `shurima-sandstorm.html`; comprueba su integración antes de utilizarlo como prueba de campaña.

## Campaña 2D

### Bandle · introducción

Bandle enseña el bucle de conversación, exploración, combate, primer vínculo y mejora de equipo. La aldea funciona como núcleo con casas, comercio y accesos hacia el claro, el bosque oscuro, el valle/cueva de Gnar, el hangar de Corki y la senda de montaña o portal. Gnar y Rumble son referencias para el avance inicial. Corki tiene un encargo temprano de equipo. Nico aparece después de Rumble y antes de Kennen y guía hasta la senda norte dentro de la aldea. Kennen lleva el hilo hacia Jonia y el Templo Wuju. Bandle no entrega una runa en esa primera visita; Espacio/Bardo queda como posibilidad de diseño.

Pruebas prioritarias: primer vínculo, conversaciones antes y después de cada hito, presencia y ruta de Nico, retorno a la aldea, acceso a sus casas, tienda, derrota y reanudación. Los borradores de [Bandle](diseno/bandle/README.md) contienen versiones anteriores de misiones.

### Jonia · trazado y arcos

| Tramo | Papel en la aventura |
|---|---|
| JO01 Koeshin y JO02 Acantilados Blancos | Llegada, conexión con el Templo Wuju, Kennen, Yi y Wukong. Zona de inicio para comprobar portales, condiciones de bienvenida y primeras resonancias. |
| JO03 Lhradi, JO04 Arrozales, JO05 Placidium | Núcleo de Navori: mercado, arena de Sett, casas de los arrozales, memorial, cima y primeras pistas de Jhin. El encargo del broche y los planos de recetas se prueban aquí con sus propietarios y retornos. |
| JO06 Estuario, JO07 Weh’le, JO08 Cumbres | Registro de embarque y pistas hacia Elan, santuario del puerto, barcas, paso de montaña y regreso hacia Navori. Las Cumbres sirven también al recorrido de Riven y Yone. |
| JO09 Desembarco, JO10 Jardín, JO11 Omikayalan, JO12 Raíces, JO13 Refugio Vastaya | Bosque Eterno: explora los encuentros y misiones de confianza, percepción, paso dormido y esferas del catálogo. El encuentro de Xayah y Rakan desemboca en la carta a Shen que abre el siguiente tramo. |
| JO14–JO15 Fae’lor | Costa y recinto reservados para un desvío de Syndra en la planificación. Confirma las condiciones en la build antes de incluirlo en una ruta obligatoria. |
| JO16 Poblado de las Órdenes, JO17 Templo Kinkou, JO18 Barranco, JO19 Errantes, JO20 Santuario y JO21 Reencuentro | Tramo de Akali, Shen y Zed, entrega de la Runa del Espíritu, aviso del asedio y regreso hacia We’hle. El Islote enlaza con la transición a Noxus. |

**Sett, «El precio de un nombre».** Una cuenta falseada retiene el salario de Lian. Sett pide comprobar el caso; Lian, Suyin y el registro permiten demostrarlo y corregirlo públicamente. El arco concluye con restitución y resonancia. La carta opcional de Suyin a Meilin conecta con Karma.

**Jhin, «La cuarta escena».** Orin, Hesh y Elan han descubierto el transporte de armas de Qiao. Aya conserva el inventario. La secuencia de Lhradi, Arrozales, Estuario y Weh’le desemboca en la muerte de Elan en el embarcadero y en la pista del cuarto acto, grabada en un proyectil. De vuelta a Lhradi, Aya debe recibir aviso y protección antes del combate contra Jhin. La derrota deja las pruebas disponibles. Al probar la escena, observa especialmente la ruta de Elan sobre las tablas, la densidad de guardias, la reacción de la milicia y la persistencia de los objetivos.

**Karma, «Los nombres que faltan».** El memorial omite a Ren, que abrió un canal para evacuar a varias familias. La corriente destruyó un puente y murió el padre de Tao. El viajero reúne las versiones de Meilin, Suyin y Tao y lee el memorial y la inscripción de la cima. Un recuerdo y el cierre en presente devuelven espacio a ambas pérdidas. Prueba el orden alternativo de testimonios y las conversaciones posteriores. Consulta los detalles de escena en [arcos narrativos](IONIA_NARRATIVE_ARCS.md).

**Órdenes y Runa del Espíritu.** Xayah entrega una carta a Shen. Akali investiga los avisos que no llegan; Shen media entre refugiados y equilibrio espiritual; Zed recibe un informe sobre los custodios buscados por Noxus. Tras sus tres pruebas, el protagonista recibe la runa en JO20 como portador independiente. La runa es un hito narrativo. JO21 anuncia la ofensiva. Irelia dirige el socorro y combate como aliada contra Swain y su comandante. La misión `ionia-placidium-defense` contempla tres bloqueos y el combate final, con bandera `story:ionia-complete` y plano de Fuerza de la Trinidad. Los planes antiguos de un duelo final contra Irelia quedaron superados.

**Riven, Yasuo y Yone.** «Donde calla el viento» arranca en JO19. Según el guardado, Riven orienta primero al encuentro con Yasuo en Arrozales o remite directamente a las Cumbres. Acompaña hasta una patrulla opcional y después hacia la figura enmascarada. El pasado de los hermanos se cuenta como recuerdo. El desenlace libera la resonancia de Yone. Su aparición rara, Vida persistente, KO, recuperación en santuario y vinculación única merecen pruebas propias. Consulta [recorrido exacto](RIVEN_YONE_QUEST.md). Varus y Kayn tienen planes de retorno y condiciones de progresión: verifica banderas antes de esperar que sus espacios ofrezcan un duelo.

**Mel, «Entre dos orillas».** Mel aborda al viajero antes del consejo de JO20 y vuelve durante el asedio para hablar de evacuación y política. Tras la defensa, ofrece pasaje desde JO21. El jugador puede aplazarlo; el acceso inicial exige runa, defensa e invitación aceptada. Ya en Noxus, avala al viajero ante la guardia y lo guía al portavoz por la galería del Bastión. Ese encuentro cierra la presentación pública. Prueba ida y vuelta, guardados que ya pasaron el consejo, control de entrada único y acompañamiento. [Transición completa](diseno/narrativa/mel-jonia-noxus.md).

### Noxus · región y campaña

| Mapa | Referencia y recorrido |
|---|---|
| NO01 Puerto Oriental | Llegada con Mel. Embarque de retorno al Islote del Reencuentro. El atajo Puerto–Caravanas tiene su propia bandera. |
| NO02 Cruce de Caravanas | Corral, mercado, posada, claros y ramal bajo del río. Samira y el convoy. |
| NO03 Basilich | Referencia de urbanismo manual. Santuario occidental, plaza del mercado, taberna y mansión. Darius, Mara y Oren. |
| NO04 Suministros | Almacén militar, patio de carga, barracón y granja al suroeste. Rell, Iria y Dalen. |
| NO05 Capital exterior | Mercado de Hierro, distrito militar, área cívica, plaza ceremonial, jardines, estanques y circuito exterior por ambos flancos y parte posterior del Bastión. |
| NO06 Bastión Inmortal | Corte, galería, audiencias, biblioteca, archivo, sala de guerra y guardia. P1 aloja aposentos y servicios. S1 contiene custodia y archivo clausurado; S2 añade criptas, laboratorio de Briar y galería sellada. Verifica los accesos, la pista de la falsa pared y el alcance narrativo por separado. |
| NO07 Memorial de Sion | Isla, bosque continental y desembocadura conectada. La historia de memoria de Sion forma parte del diseño posterior. |
| NO08 Frontera Occidental | Tramo apaisado, mirador, bosque y lindes de salto con retorno por otra ruta. |
| NO09 Delverhold | Ciudad revisada manualmente. Candidata para despliegue de Ambessa y el espectáculo de Draven según la planificación. |
| NO10 Ironspike | Desfiladero de cantera con tres puentes obligatorios y ocho escaleras. El Vado de Hierro es un área narrativa adicional del diseño. |

Las fuentes están en `public/assets/world/regions/Noxus/Zones`. Abre `Noxus.world` para ver la región en Tiled. El [índice de la región](diseno/noxus/REGION_NOXUS.md) detalla posiciones, interiores, santuarios, hashes de referencias y validaciones. Conserva las capas manuales y comprueba los retornos y los dos tiles libres en cruces estrechos. La hierba visible, su transitabilidad y sus tablas de aparición se comprueban por separado.

**Cadena registrada en el catálogo.** Alguien ha apuntado como desertores a seis reclutas desaparecidos. En *Los nombres de la leva* se habla con Mara en la mansión, se busca a Oren por la calle al este de la estatua del mercado y se le acompaña de regreso para corregir el registro con Darius. La copia abre *La caja diecisiete*: Samira compara los partes en la plaza del Cruce, guía hacia el ramal bajo del río, donde se lucha contra Sareth y su ballestero, y entrega la pista del recibo. En *Los que no eran suministros*, Rell recibe el documento en el almacén, el viajero la acompaña por detrás del barracón del sureste, derrota a los escoltas, escucha a Iria y visita a Dalen en la granja tras cruzar el puente oeste. Prueba la cadena con y sin los encargos de equipo ya hechos y sigue los objetivos del JSON vigente.

**Campaña posterior en diseño.** El guion de campaña propone que el viajero pase de seguir un permiso corregido a descubrir una red de traslados humanos encubiertos. Tras la presentación pública con Mel, Ambessa necesita abrir el Vado antes del invierno y el viajero busca evacuar a civiles y delegados. Veyra y las dos copias del acuerdo permiten investigar y resolver el conflicto del corredor. Después, una audiencia privada con Swain lleva al registro de tránsito y a Orven. Katarina y Talon orientan hacia un acceso de servicio; Rell participa en el descenso. Los sótanos atan reclutamiento, traslados y experimentos de la Rosa Negra, con Briar y los supervivientes tomando sus propias decisiones. La segunda copia de las pruebas define el cierre en la corte y en Basilich. El documento de diseño contempla ramas en el Vado, un epílogo y secundarias en el Memorial, Delverhold e Ironspike. La existencia de los cuatro mapas del Bastión por sí sola no acredita que toda esa cadena esté montada. Véase [decisiones de reparto](diseno/narrativa/noxus-reparto-y-bastion.md).

**Arte y atmósfera.** Capital, Basilich e Ironspike usan perfiles densos de bruma. La guía de [bruma industrial](BRUMA_INDUSTRIAL_NOXUS.md) registra el tratamiento 2D, comparaciones y parámetros diagnósticos. Con `?noxusAir=clear` puedes comparar la geometría y con `?noxusLights=off` aislar los halos de la capital. Para el fallo reportado de cámara, mira un mismo farol o esquina desde distintos encuadres; separa deriva ambiental con el jugador quieto de movimiento aparente causado por el encuadre. Comprueba movimiento reducido, luz ámbar y desaparición del efecto exterior al entrar en el Bastión.

### Expansiones y equipo

Demacia tiene trabajo de kits y preparativos de campeones. Shurima tiene arte y mapas en desarrollo, con experimentos visuales en el repositorio. Toma la lista de regiones, sus registros y el comportamiento en la build antes de asignarles pruebas de campaña. Los documentos de Jonia contemplan nueve runas, con Espíritu en Jonia y revisiones futuras de ubicación y progresión.

La economía combina objetos de campo, tienda, planos y fabricación. En Jonia se trabajaron el broche, Brillo, Capucha espectral, Brazalete cristalino, Chaleco de espinas y otros planos. Noxus cruza la trama con encargos de equipo ya publicados. Correlaciona los nombres de pantalla con sus IDs y los iconos importados. Referencias de integraciones anteriores: Rescoldo de Bami se recibió como Faded Aces, Chaleco de espinas usa `chaleco-espinas.png` y Renovación de piedra lunar se recibió como Turquoise Medallion. Consulta el registro actual antes de cambiar nombres o rutas. Ver [recetas de Jonia](diseno/jonia/recetas-y-equipo.md) y [balance de equipo](REGISTRY_EQUIPMENT_BALANCE.md).

## Prototipo 3D · rama independiente

La fuente es [prototype-3d en feature/3d-development](https://github.com/jaimetalaverabermejo/ecos-de-runaterra/tree/feature/3d-development/prototype-3d). Lee su README y AGENTS.md antes de modificarlo. Usa un checkout o worktree separado. Dentro de `prototype-3d/`, ejecuta `python3 -m http.server 8080` y abre `http://localhost:8080/`. El prototipo usa Three.js, WebGL, módulos JavaScript, assets GLB y animación procedural. Las exportaciones HTML y ZIP standalone documentan hitos de prueba. La rama contiene las fuentes que deben evolucionar.

| Zona | Base y criterios |
|---|---|
| JO04 Arrozales de Navori | `rice-detail.mjs`, referencia gráfica y de movimiento aprobada. Siete bancales, cinco puentes, casa, sauce rosa, agua, hojas y cultivos animados, colisiones y superficies de salto. Conserva desniveles y verifica el aterrizaje a ambos lados de los cambios de cota. |
| JO05 Placidium | `game.mjs` conecta con JO04, además de gestionar protagonista y cámara. Plazas, edificios de piedra y madera, cubiertas curvas, cerezos y acantilados. Se probó reutilización literal de la construcción de JO04 con datos de ciudad y comparación A/B de materiales, cubiertas y roca. Las exportaciones Placidium guardan hitos separados de dirección gráfica y movimiento. |
| Basilich | `basilich.mjs`. Busca la última base de la rama antes de aplicar feedback de Basilich V1/V2. Identidad monumental noxiana en edificios y murallas. El volumen del fondo se interpreta como un palacio único. Revisa escala, huella y composición desde la ruta de entrada. |
| Claro del Portal | `bandle.mjs`. Área de Bandle con identidad de claro y portal. Prueba transiciones y rutas, con el mismo protagonista y controles del selector. El encargo artístico pidió ampliar el espacio manteniendo su escala de claro. |
| Isla gris Koeshin–Navori–Weh’le | Prueba separada, exportada como `Jonia_Isla_Principal_V1.html`. La costa debe leerse como una secuencia continua alrededor de la isla. Los acantilados enlazan por mar y los árboles pueden ocultar un tramo de costa dejando intuir el agua. Los recorridos de Tiled se integran en terreno continuo. La build debe permitir comprobar trayectos entre barrios sin pasillos artificiales. Verifica la ubicación de este prototipo antes de usarlo como base de la rama. |

### Componentes y personajes 3D

- `game.mjs` integra movimiento, cámara y cambio de zonas. El protagonista camina, corre, salta e interactúa con E, incluso en vacío según el criterio del prototipo. Para correr se aprobó un braceo más cerrado, con inclinación de cabeza. El salto tiene que franquear obstáculos bajos y permitir aterrizar en cotas accesibles.
- El GLB activo es `assets/characters/protagonista.glb`, revisión muscular y repintada del viajero, con animación procedural de la versión de Placidium v12. La rama mantiene modelos de Viego, Veigar, Lulu, Tristana, Blitzcrank, Poppy y el viajero anterior. En taller se aprobaron Viego, la cabeza de Veigar aumentada y la versión clásica de Lulu. El guardia de Basilich y Ryze tienen GLB y su integración de patrullas queda pendiente según el README. Verifica por escena qué actor está instanciado.
- Los NPC ocupan rutas o posiciones de su escenario según configuración. Comprueba desplazamiento, diálogo y reanudación, además de que no sigan al protagonista salvo un acompañamiento explícito. Para autoría de modelos se ha trabajado en Blender con GLB, repintado y revisión de cara, pelo y accesorios. Three.js es la base web verificable. Las experiencias con Godot, Tripo y Sculta sirven como antecedentes de herramientas.
- El combate 3D por turnos es una línea de prototipo: cámara y figuras en esquinas, con referencias a Dragon Quest y Pokémon, y Lulu, Tristana o Veigar como candidatos. Rayo y escudo de Lulu son acciones candidatas. Verifica la implementación actual antes de presentar la escena como parte de una campaña jugable.
- En `runaterra-graphics/`, `materials.mjs` genera albedo, normales y rugosidad; `architecture.mjs` construye la casa/volumen con su huella; `vegetation.mjs` reutiliza copas con dependencias de la escena; `atmosphere.mjs` aplica motas y volumetría con luces, sombras y máscara de agua. `relief.mjs`, `ionia-roof.mjs` y adaptadores de Placidium especializan terreno, cubiertas y composición. Lee el README de los módulos para conocer sus contratos.
- `buildRice` puede reutilizar visuales con máscaras, dimensiones, alturas, huellas y anclajes propios del destino. Mantén la topología específica de cada zona. La geometría de pasos y superficies transitables debe concordar con la altura usada al caminar y aterrizar. Las huellas de edificio requieren colisión propia. La niebla y los efectos del terreno se anclan en coordenadas del mundo.
- `validate-map.mjs` toma muestras de JO04 y admite baseline. Para JO05 hay validadores de ciudad y previsualización, según el README gráfico. Los empaquetadores esperan estructuras y plantillas concretas. Comprueba que la exportación final inicia, cambia de zona y conserva desplazamiento y salto. Compara el rendimiento con dispositivo, cámara, resolución y calidad equivalentes.

## Skills compartidas

Las cuatro skills se guardan bajo `.claude/skills/` con `SKILL.md`, referencias, recursos originales y scripts cuando corresponde. Abre primero la guía que corresponda a tu tarea. Las referencias nombran herramientas según el entorno donde se crearon. Si una capacidad no está conectada, indica qué paso queda pendiente y qué evidencia sí has obtenido.

| Skill | Aplicación |
|---|---|
| [runaterra-crear-pixel-art](../.claude/skills/runaterra-crear-pixel-art/SKILL.md) | Arte nuevo y packs consistentes con referencias de overworld, retrato y combate frontal y trasero. |
| [runaterra-preparar-sprites](../.claude/skills/runaterra-preparar-sprites/SKILL.md) | Preparación y validación de PNG transparentes, manifiesto, carpetas de campeón y formas. Estándar de frames de 96 px, combate de 320 px y retrato de 160 px. Comprueba contenido visible y márgenes, además de dimensiones. |
| [runaterra-crear-mapas](../.claude/skills/runaterra-crear-mapas/SKILL.md) | Tiled 2D: patrones aprobados de relieve, escaleras, puentes, interiores, capas, colisiones y continuidad entre mapas. |
| [runaterra-crear-mapas-3d](../.claude/skills/runaterra-crear-mapas-3d/SKILL.md) | Escenarios Three.js, reutilización de módulos aprobados de Navori, controles, render, terreno y recorrido WebGL. |

## Pruebas y entrega

Para cada tarea, fija el objetivo, rama y commit, build, mapa por ID, perfil o checkpoint y condiciones de entrada. Comprueba por separado lo que pasa en código y lo que ve un jugador. Si arreglas un fallo, repite el paso exacto y una ruta vecina en la misma revisión. En una comparación de arte conserva cámara, escala, punto de vista y dispositivo. Si la reproducción depende de una partida anterior, prueba también una nueva.

El 2D dispone de **Jugar → Aventura → Perfiles → Prueba aventura**, con estados preparados de Bandle, Gnar, Rumble, Kennen, llegada a Jonia, Wuju y misión del broche en la documentación original. Consulta el selector vigente para los puntos añadidos, incluidos momentos de la transición de Mel. Seleccionar otro momento sustituye el perfil de prueba. Reserva los perfiles de historia del jugador. Ver [checkpoint](ADVENTURE_PLAYTEST_CHECKPOINTS.md) y `src/scenes/AdventureCheckpointScene.ts`.

| Regresión | Ruta mínima y resultado observable |
|---|---|
| Colisión, puertas y curación de Weh’le | Intenta atravesar una casa desde dos lados, entra y sal por la puerta, luego usa el santuario de Soraka con Vida reducida. Comprueba llegada, retorno y curación. Juega también la escena de Elan y observa pasarela, NPC y diario. |
| Escaleras, bruma y oclusión de Noxus | Sube y baja en ambos sentidos en NO05, cruza una puerta lateral y recorre el flanco del Bastión. Guarda vídeo desde varios encuadres con puntos fijos del mapa. En NO06 revisa visibilidad detrás de paredes y escala de muebles. |
| Duelos y doble combate | Reproduce desde el NPC que lo dispara, con un perfil válido. Prueba Selección, habilidad, objetivo, KO, victoria y derrota, con simple o doble según corresponda. Para el fallo reportado con lancero/vinculador, registra la variante exacta, el adversario y cualquier error de consola. |
| Misiones y migración | Completa el recorrido con guardado limpio y otro que ya superó algún hito. Verifica diario, opción de aplazar, reintento, persistencia de pruebas y recompensa única. |
| Movimiento 3D | En JO04 cruza puentes, pasa junto a la casa y el borde de agua, salta a una terraza, aterriza y vuelve. Cambia a JO05, Basilich y Claro del Portal y repite carrera, salto, E y cámara. Comprueba los límites y la estabilidad tras cambiar de mapa. |
| Móvil | Emula tamaño y táctil si el entorno lo permite. Para reproducir el acceso directo de Safari, prueba el iPhone real y anota si ocurre al abrir, recargar, recuperar un perfil o volver del segundo plano. |

**Comandos 2D.** `npm run build` es el pase general. `npm run check:stories`, `check:trainers`, `check:champion-kits` y `check:crafting` aíslan áreas. Para geometría de Noxus, prepara runtime y ejecuta el script Python de mapas más los validadores regionales pertinentes. Consulta AGENTS.md y el índice de Noxus para distinguir los invariantes vigentes de los scripts históricos de urbanismo.

**Comandos 3D.** `node --check` en los módulos editados, `node prototype-3d/runaterra-graphics/validate-map.mjs` para JO04 y los validadores de la escena afectada. Si el entorno tiene Chromium y Playwright, sirve la build y realiza las interacciones reales, registra errores, toma capturas o vídeo y comprueba cambios de zona. Un validador geométrico complementa la prueba jugada.

**Formato de un informe.** Incluye título, revisión y URL, dispositivo y navegador, perfil y avance, pasos, resultado esperado, observado, frecuencia, y captura o vídeo. Añade comandos ejecutados, resultados y pasos pendientes. En una corrección, enlaza el PR e indica el recorrido de verificación. Usa un issue por objetivo y una rama de tarea. Separa el cambio de arte, código o datos de cualquier publicación de la build, según las instrucciones de cada rama.

## Referencias para ampliar

- [Normas permanentes](../AGENTS.md), [edición de contenido](../EDITAR_CONTENIDO.md), [estructura interna](PROJECT_STRUCTURE.md), [convenciones de arte](ASSET_SPECS.md) y [atlas](MAP_ATLAS.md).
- [Portales de Tiled](TILED_PORTALS.md), [estilo exterior de Jonia](IONIA_EXTERIOR_STYLE.md), [topología de Jonia](JONIA_TOPOLOGY_2026_10_31.md), [arcos iniciales](IONIA_NARRATIVE_ARCS.md) y [Órdenes](IONIA_ORDERS_STORY.md).
- [Bastión y región de Noxus](diseno/noxus/REGION_NOXUS.md), [urbanismo de Basilich](diseno/noxus/urbanismo-basilich.md), [transición de Mel](diseno/narrativa/mel-jonia-noxus.md) y [presentación de combate de Noxus](diseno/noxus/combat-presentation-2026-11-07.md).
- [Fuentes del 3D](https://github.com/jaimetalaverabermejo/ecos-de-runaterra/tree/feature/3d-development/prototype-3d) y [módulos gráficos](https://github.com/jaimetalaverabermejo/ecos-de-runaterra/tree/feature/3d-development/prototype-3d/runaterra-graphics).
