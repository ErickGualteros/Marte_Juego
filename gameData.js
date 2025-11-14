// gameData.js - Todos los datos del juego centralizados (VERSIÓN CORREGIDA)

// Recursos del juego con catálogo completo de suministros
const GAME_RESOURCES = {
    // 1. Pierna de pollo
    "1 pierna de pollo": { 
        slots: 1, 
        mass: 0.05, // 50g en kg
        volume: 0, // No necesario
        unit: "unidad",
        category: "Supervivencia", 
        class: "Proteína",
        nutrition: 8, 
        dailyNeed: 2,
        image: "assets/suministros/pollo.png"
    },
    
    // 2. Pedazo de filete
    "1 pedazo de filete": { 
        slots: 1, 
        mass: 0.1, // 100g en kg
        volume: 0,
        unit: "unidad",
        category: "Supervivencia", 
        class: "Proteína",
        nutrition: 10, 
        dailyNeed: 2,
        image: "assets/suministros/carne.png"
    },
    
    // 3. Costal de fruta
    "1 costal de fruta": { 
        slots: 1, 
        mass: 10, // 10kg
        volume: 0,
        unit: "costal",
        category: "Supervivencia", 
        class: "Frutas",
        nutrition: 15, 
        dailyNeed: 3,
        image: "assets/suministros/frutas.png"
    },
    
    // 4. Batería
    "1 batería": { 
        slots: 1, 
        mass: 0.003, // 3g en kg
        volume: 0,
        unit: "unidad",
        category: "Supervivencia", 
        class: "Energía",
        nutrition: 5, 
        dailyNeed: 1,
        image: "assets/suministros/pila.png"
    },
    
    // 5. Tanque de gas
    "1 tanque de gas": { 
        slots: 1, 
        mass: 20, // 20kg
        volume: 37, // 37 litros
        unit: "tanque",
        category: "Supervivencia", 
        class: "Energía",
        nutrition: 20, 
        dailyNeed: 2,
        image: "assets/suministros/gas.png"
    },
    
    // 6. Tanque de oxígeno
    "1 tanque de oxígeno": { 
        slots: 1, 
        mass: 25, // 25kg
        volume: 240, // 240 litros
        unit: "tanque",
        category: "Supervivencia", 
        class: "Energía",
        nutrition: 25, 
        dailyNeed: 3,
        image: "assets/suministros/oxigeno.png"
    },
    
    // 7. Linterna
    "1 linterna": { 
        slots: 1, 
        mass: 0.15, // 150g en kg
        volume: 0,
        unit: "unidad",
        category: "Supervivencia", 
        class: "Luz",
        nutrition: 8, 
        dailyNeed: 1,
        image: "assets/suministros/linterna.png"
    },
    
    // 8. Frasco de aceite de oliva
    "1 frasco de aceite de oliva": { 
        slots: 1, 
        mass: 0.9, // 900g en kg
        volume: 1, // 1 litro
        unit: "frasco",
        category: "Aceites", 
        class: "Aceites",
        nutrition: 12, 
        dailyNeed: 2,
        image: "assets/suministros/aceite.png"
    },
    
    // 9. Costal de arroz
    "1 costal de arroz": { 
        slots: 1, 
        mass: 5, // 5kg
        volume: 0,
        unit: "costal",
        category: "Supervivencia", 
        class: "Cereales",
        nutrition: 18, 
        dailyNeed: 4,
        image: "assets/suministros/arroz.png"
    },
    
    // 10. Trozo de queso
    "1 trozo de queso": { 
        slots: 1, 
        mass: 0.005, // 5g en kg
        volume: 0,
        unit: "trozo",
        category: "Supervivencia", 
        class: "Lácteos y derivados",
        nutrition: 6, 
        dailyNeed: 2,
        image: "assets/suministros/queso.png"
    },
    
    // 11. Frasco de leche
    "1 frasco de leche": { 
        slots: 1, 
        mass: 1.2, // 1.2kg
        volume: 1, // 1 litro
        unit: "frasco",
        category: "Supervivencia", 
        class: "Lácteos y derivados",
        nutrition: 10, 
        dailyNeed: 3,
        image: "assets/suministros/leche.png"
    },
    
    // 12. Barra de chocolate
    "1 barra de chocolate": { 
        slots: 1, 
        mass: 0.02, // 20g en kg
        volume: 0,
        unit: "barra",
        category: "Supervivencia", 
        class: "Dulce",
        nutrition: 8, 
        dailyNeed: 1,
        image: "assets/suministros/chocolate.png"
    },
    
    // 13. Refugio
    "1 refugio": { 
        slots: 3, // 3 slots como especificado
        mass: 0, // Sin peso necesario
        volume: 0,
        unit: "unidad",
        category: "Supervivencia", 
        class: "Habitación",
        nutrition: 30, 
        dailyNeed: 1,
        image: "assets/suministros/refugio.png"
    },
    
    // 14. Frasco de agua
    "1 frasco de agua": { 
        slots: 1, 
        mass: 2, // 2kg
        volume: 2, // 2 litros
        unit: "frasco",
        category: "Supervivencia", 
        class: "Agua",
        nutrition: 15, 
        dailyNeed: 5,
        image: "assets/suministros/agua.png"
    },
    
    // 15. Caja de cereal
    "1 caja de cereal": { 
        slots: 1, 
        mass: 0.9, // 900g en kg
        volume: 0,
        unit: "caja",
        category: "Supervivencia", 
        class: "Cereales",
        nutrition: 12, 
        dailyNeed: 3,
        image: "assets/suministros/cereal.png"
    },
    
    // 16. Costal de legumbre
    "1 costal de legumbre": { 
        slots: 1, 
        mass: 2, // 2kg
        volume: 0,
        unit: "costal",
        category: "Supervivencia", 
        class: "Legumbres",
        nutrition: 14, 
        dailyNeed: 2,
        image: "assets/suministros/legumbre.png"
    },
    
    // 17. Pescado (CORREGIDO: era "pezcado")
    "1 pescado": { 
        slots: 1, 
        mass: 0.5, // 500g en kg
        volume: 0,
        unit: "unidad",
        category: "Supervivencia", 
        class: "Proteína",
        nutrition: 12, 
        dailyNeed: 2,
        image: "assets/suministros/pescado.png" // CORREGIDO: era "pezcado.png"
    }
};

// Preguntas matemáticas de geometría
const GEOMETRY_QUESTIONS = [
    {
        question: "¿Cuál es el área de un rectángulo de 6m × 4m?",
        answer: 24,
        timeBonus: 30
    },
    {
        question: "¿Cuál es el perímetro de un cuadrado de lado 5m?",
        answer: 20,
        timeBonus: 25
    },
    {
        question: "¿Cuál es el área de un triángulo de base 8m y altura 3m?",
        answer: 12,
        timeBonus: 35
    },
    {
        question: "¿Cuál es la hipotenusa de un tríangulo de lados 4cm y 3 cm ",
        answer: 5,
        timeBonus: 40
    },
    {
        question: "¿Cuál es el volumen de un cubo de lado 4m?",
        answer: 64,
        timeBonus: 30
    },
    {
        question: "¿Cuantos lados tiene un circulo",
        answer: 1,
        timeBonus: 35
    },
    {
        question: "¿Cuántos lados tiene un hexágono?",
        answer: 6,
        timeBonus: 20
    },
    {
        question: "¿Cuál es el perímetro de un triángulo de lados 3, 4 y 5m?",
        answer: 12,
        timeBonus: 25
    },
    {
        question: "¿Cuál es el área de un trapecio de bases 6m y 4m, altura 3m?",
        answer: 15,
        timeBonus: 40
    },
    {
        question: "¿Cuántos grados suman los ángulos internos de un triángulo?",
        answer: 180,
        timeBonus: 25
    }
];

// Preguntas difíciles para rachas altas
const HARD_GEOMETRY_QUESTIONS = [
    {
        question: "¿Cuál es el volumen de una esfera de radio 5m? (π≈3.14)",
        answer: 523.33,
        timeBonus: 60
    },
    {
        question: "¿Cuál es el área de un pentágono regular de lado 4m? (área ≈ 1.72 × lado²)",
        answer: 27.52,
        timeBonus: 50
    },
    {
        question: "¿Cuál es la diagonal de un cubo de lado 3m? (√3 ≈ 1.73)",
        answer: 5.19,
        timeBonus: 55
    },
    {
        question: "¿Cuál es el área lateral de un cilindro de radio 3m y altura 5m? (π≈3.14)",
        answer: 94.2,
        timeBonus: 50
    },
    {
        question: "¿Cuál es el volumen de un cono de radio 4m y altura 6m? (π≈3.14)",
        answer: 100.48,
        timeBonus: 60
    }
];

// Mini preguntas para casillas especiales
const MINI_QUESTIONS = [
    {
        question: "¿Cuántos lados tiene un triángulo?",
        answer: 3,
        timeBonus: 15
    },
    {
        question: "¿Cuántos vértices tiene un cuadrado?",
        answer: 4,
        timeBonus: 15
    },
    {
        question: "¿Cuál es el área de un cuadrado de lado 3m?",
        answer: 9,
        timeBonus: 20
    },
    {
        question: "¿Cuántas caras tiene un cubo?",
        answer: 6,
        timeBonus: 15
    },
    {
        question: "¿Cuál es el perímetro de un rectángulo de 5m × 2m?",
        answer: 14,
        timeBonus: 20
    }
];

// Definición del tablero 10x10 (CLARIFICADO)
const BOARD_DEFINITION = {
    supplies: [4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 98],
    questions: [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 43, 47, 51, 55, 59, 63, 67, 71, 75, 79, 82], // Sin conflicto con 90
    benefits: [5, 13, 21, 29, 37, 45, 53, 61, 69, 77, 85, 89, 93, 95, 97],
    penalties: [6, 14, 22, 30, 38, 46, 54, 62, 70, 78, 83, 86, 87, 91, 94], // Sin conflicto con 90
    loseItem: [25, 50, 75],
    gainItem: [33, 66, 90], // 90 usado específicamente para recuperar items
    moveForward: [18, 42, 58, 74],
    moveBackward: [26, 41, 65, 81],
    start: 0,
    finish: 99
};

// Datos de personajes CON PODERES ESPECIALES COMPLETOS Y ESPECÍFICOS
const CHARACTERS = {
    1: { 
        name: "Comandante Athena", 
        description: "Líder experimentada en misiones espaciales con habilidades tácticas excepcionales", 
        image: "assets/ficha1.jpeg",
        power: {
            name: "Liderazgo Táctico",
            description: "Su experiencia comandando misiones le permite optimizar el tiempo y recursos del equipo",
            effectDescription: "Añade +2 minutos (120 segundos) al tiempo del día actual",
            effect: "addTime",
            value: 120 // +2 minutos de tiempo extra
        }
    },
    
    2: { 
        name: "Dra. Maya", 
        description: "Especialista en ciencias planetarias y análisis de recursos extraterrestres", 
        image: "assets/ficha2.jpeg",
        power: {
            name: "Análisis Científico",
            description: "Su conocimiento científico le permite optimizar el valor nutricional de los suministros",
            effectDescription: "El próximo suministro recolectado tendrá el doble de valor nutricional",
            effect: "doubleNutrition",
            value: 2 // Duplica el valor nutricional del próximo suministro
        }
    },
    
    3: { 
        name: "Ingeniero Leo", 
        description: "Experto en tecnología espacial, supervivencia y optimización de sistemas", 
        image: "assets/ficha3.jpeg",
        power: {
            name: "Optimización de Carga",
            description: "Su experiencia en ingeniería le permite reorganizar eficientemente el equipamiento",
            effectDescription: "Duplica la capacidad de slots (de 30 a 60) hasta el final del día",
            effect: "doubleCapacity",
            value: 2 // Duplica temporalmente la capacidad de slots
        }
    },
    
    4: { 
        name: "Bióloga Nora", 
        description: "Especialista en vida extraterrestre, ecosistemas y supervivencia biológica", 
        image: "assets/ficha4.jpeg",
        power: {
            name: "Recuperación Biológica",
            description: "Su conocimiento de ecosistemas le permite rastrear y recuperar elementos perdidos",
            effectDescription: "Recupera automáticamente todos los elementos perdidos (si hay espacio disponible)",
            effect: "recoverAllItems",
            value: 1 // Recupera todos los elementos perdidos
        }
    },
    
    5: { 
        name: "Piloto Max", 
        description: "As de la navegación espacial con conocimiento superior del terreno marciano", 
        image: "assets/ficha5.jpeg",
        power: {
            name: "Navegación Experta",
            description: "Su experiencia como piloto le permite encontrar rutas más eficientes en el terreno",
            effectDescription: "Avanza instantáneamente 5 casillas hacia la meta sin activar eventos",
            effect: "moveForward",
            value: 5 // Avanza 5 casillas hacia adelante
        }
    }
};

// Configuración global del juego (UNIFICADA Y CORREGIDA)
const GAME_CONFIG = {
    totalSlots: 30, // ✅ CORREGIDO: Unificado con gameLogicSystem.js (era 20)
    maxMass: 100,   // ✅ CORREGIDO: Unificado con gameLogicSystem.js (era 50)
    maxVolume: 60,  // ✅ Mantener
    timePerDay: 180, // 3 minutos en segundos
    initialDays: 10, // Días iniciales para supervivencia
    
    // Configuraciones adicionales para balance del juego
    minNutritionScoreToWin: 80, // Puntuación mínima nutricional para ganar
    minSurvivalScoreToWin: 80,  // Puntuación mínima de supervivencia para ganar
    
    // Configuraciones de eventos especiales
    randomEventProbability: 0.10, // 10% probabilidad de evento especial en casillas normales
    
    // Configuraciones de rachas de respuestas
    streakBonusLevel1: 3,  // Racha nivel 1: 3 respuestas correctas
    streakBonusLevel2: 5,  // Racha nivel 2: 5 respuestas correctas
    streakBonusTime1: 30,  // Bonus de tiempo para racha nivel 1
    streakBonusTime2: 60,  // Bonus de tiempo para racha nivel 2
    
    // Configuraciones de dificultad
    enableHardQuestions: true, // Habilitar preguntas difíciles para rachas altas
    enableSpecialEvents: true, // Habilitar eventos especiales aleatorios
    
    // Configuraciones de poderes especiales
    allowOnePowerPerDay: true, // Solo un poder especial por día
    
    // Metadatos del juego
    gameVersion: "2.0.0",
    gameTitle: "Supervivencia en Marte - Misión Espacial",
    gameDescription: "Juego educativo de supervivencia y matemáticas ambientado en Marte"
};

// Configuraciones de balance nutricional (para cálculos de puntuación)
const NUTRITION_REQUIREMENTS = {
    "Proteína": { needed: 50, priority: "high" },
    "Frutas": { needed: 30, priority: "medium" },
    "Cereales": { needed: 40, priority: "high" },
    "Lácteos y derivados": { needed: 25, priority: "medium" },
    "Legumbres": { needed: 20, priority: "medium" },
    "Aceites": { needed: 15, priority: "low" },
    "Agua": { needed: 60, priority: "critical" },
    "Energía": { needed: 45, priority: "high" }, // Para baterías, tanques de gas/oxígeno
    "Luz": { needed: 8, priority: "medium" },    // Para linternas
    "Habitación": { needed: 30, priority: "high" }, // Para refugios
    "Dulce": { needed: 8, priority: "low" }      // Para chocolates
};

// Configuraciones de dificultad adaptativa
const DIFFICULTY_SETTINGS = {
    easy: {
        timePerDay: 240,     // 4 minutos
        totalSlots: 35,      // Más capacidad
        maxMass: 120,        // Más peso permitido
        questionTimeBonus: 1.5 // Bonus de tiempo x1.5
    },
    normal: {
        timePerDay: 180,     // 3 minutos (actual)
        totalSlots: 30,      // Capacidad normal
        maxMass: 100,        // Peso normal
        questionTimeBonus: 1.0 // Bonus de tiempo normal
    },
    hard: {
        timePerDay: 120,     // 2 minutos
        totalSlots: 25,      // Menos capacidad
        maxMass: 80,         // Menos peso permitido
        questionTimeBonus: 0.8 // Bonus de tiempo reducido
    }
};

// Mensajes y textos del juego (para internacionalización futura)
const GAME_MESSAGES = {
    welcome: "¡Bienvenido a la misión de supervivencia en Marte!",
    selectCharacter: "Selecciona tu astronauta especializado para la misión",
    gameWon: "¡Felicitaciones! Has completado exitosamente la misión de supervivencia",
    gameLost: "La misión ha fallado. No recolectaste suficientes suministros para sobrevivir",
    powerActivated: "Poder especial activado:",
    inventoryFull: "Tu inventario está lleno. Considera desechar algún elemento.",
    dayEnded: "El día ha terminado. Prepárate para el siguiente día de supervivencia",
    timeWarning30: "¡Advertencia! Solo quedan 30 segundos del día",
    timeWarning10: "¡Alerta crítica! Solo quedan 10 segundos del día"
};

// Validaciones de integridad de datos
const DATA_VALIDATION = {
    // Verificar que todos los suministros tienen las propiedades requeridas
    validateResources: function() {
        const requiredProps = ['slots', 'mass', 'volume', 'category', 'class', 'nutrition', 'image'];
        const errors = [];
        
        Object.keys(GAME_RESOURCES).forEach(itemName => {
            const item = GAME_RESOURCES[itemName];
            requiredProps.forEach(prop => {
                if (!(prop in item)) {
                    errors.push(`${itemName} falta propiedad: ${prop}`);
                }
            });
        });
        
        return errors;
    },
    
    // Verificar que todos los personajes tienen poderes especiales
    validateCharacters: function() {
        const errors = [];
        
        Object.keys(CHARACTERS).forEach(charId => {
            const char = CHARACTERS[charId];
            if (!char.power) {
                errors.push(`Personaje ${charId} (${char.name}) no tiene poder especial`);
            } else {
                const requiredPowerProps = ['name', 'description', 'effect', 'value'];
                requiredPowerProps.forEach(prop => {
                    if (!(prop in char.power)) {
                        errors.push(`Personaje ${charId} poder falta propiedad: ${prop}`);
                    }
                });
            }
        });
        
        return errors;
    },
    
    // Verificar integridad del tablero
    validateBoard: function() {
        const errors = [];
        const allPositions = [];
        
        Object.keys(BOARD_DEFINITION).forEach(eventType => {
            if (Array.isArray(BOARD_DEFINITION[eventType])) {
                BOARD_DEFINITION[eventType].forEach(pos => {
                    if (allPositions.includes(pos) && eventType !== 'start' && eventType !== 'finish') {
                        errors.push(`Posición ${pos} duplicada en ${eventType}`);
                    }
                    allPositions.push(pos);
                });
            }
        });
        
        return errors;
    }
};

// Ejecutar validaciones en desarrollo
if (typeof console !== 'undefined') {
    const resourceErrors = DATA_VALIDATION.validateResources();
    const characterErrors = DATA_VALIDATION.validateCharacters();
    const boardErrors = DATA_VALIDATION.validateBoard();
    
    if (resourceErrors.length > 0) {
        console.warn('Errores en recursos:', resourceErrors);
    }
    
    if (characterErrors.length > 0) {
        console.warn('Errores en personajes:', characterErrors);
    }
    
    if (boardErrors.length > 0) {
        console.warn('Errores en tablero:', boardErrors);
    }
    
    if (resourceErrors.length === 0 && characterErrors.length === 0 && boardErrors.length === 0) {
        console.log('✅ Validación de datos del juego: EXITOSA');
        console.log(`📊 Configuración: ${GAME_CONFIG.totalSlots} slots, ${GAME_CONFIG.maxMass}kg, ${GAME_CONFIG.timePerDay}s/día`);
        console.log(`👨‍🚀 Personajes con poderes: ${Object.keys(CHARACTERS).length}`);
        console.log(`📦 Suministros disponibles: ${Object.keys(GAME_RESOURCES).length}`);
        console.log(`🧮 Preguntas: ${GEOMETRY_QUESTIONS.length} normales + ${HARD_GEOMETRY_QUESTIONS.length} difíciles + ${MINI_QUESTIONS.length} mini`);
    }
}

// Exportar todos los datos para uso global
if (typeof window !== 'undefined') {
    window.GAME_DATA = {
        GAME_RESOURCES,
        GEOMETRY_QUESTIONS,
        HARD_GEOMETRY_QUESTIONS,
        MINI_QUESTIONS,
        BOARD_DEFINITION,
        CHARACTERS,
        GAME_CONFIG,
        NUTRITION_REQUIREMENTS,
        DIFFICULTY_SETTINGS,
        GAME_MESSAGES,
        DATA_VALIDATION
    };
    
    console.log('🚀 GAME_DATA exportado globalmente');
}