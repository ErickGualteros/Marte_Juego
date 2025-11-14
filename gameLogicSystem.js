// gameLogicSystem.js - Sistema de lógica completo del juego (VERSIÓN CORREGIDA)

// Sistema de lógica del juego
class MarsGameLogic {
    constructor() {
        // Esperar a que GAME_DATA esté disponible
        this.waitForGameData(() => {
            this.initializeGame();
        });
    }

    // Esperar a que los datos del juego estén cargados
    waitForGameData(callback) {
        if (typeof window.GAME_DATA !== 'undefined') {
            callback();
        } else {
            console.log('Esperando datos del juego...');
            setTimeout(() => this.waitForGameData(callback), 100);
        }
    }

    // Inicializar el juego con configuración centralizada
    initializeGame() {
        const config = window.GAME_DATA.GAME_CONFIG;
        
        this.gameState = {
            playerPosition: 0,
            daysRemaining: config.initialDays,
            currentDayTime: config.timePerDay,
            timePerDay: config.timePerDay,
            inventory: {},
            lostItems: [],
            totalSlots: config.totalSlots,
            usedSlots: 0,
            totalMass: 0,
            totalVolume: 0,
            maxMass: config.maxMass,
            maxVolume: config.maxVolume,
            gameEnded: false,
            gameWon: false,
            challengesCompleted: 0,
            correctAnswersStreak: 0,
            totalCorrectAnswers: 0,
            totalWrongAnswers: 0,
            specialEventsTriggered: 0,
            activeCharacter: null,
            specialPowerUsed: false,
            nutritionMultiplier: 1, // Para poder de duplicar nutrición
            temporaryCapacityBoost: false // Para poder de duplicar capacidad
        };
        
        // Usar datos de gameData.js
        this.gameResources = window.GAME_DATA.GAME_RESOURCES;
        this.boardDefinition = window.GAME_DATA.BOARD_DEFINITION;
        
        console.log('Sistema de juego inicializado con configuración:', config);
    }

    // Obtener estado actual del juego
    getGameState() {
        return this.gameState;
    }

    // Resetear el juego con configuración centralizada
    resetGame() {
        if (!window.GAME_DATA) {
            console.error('GAME_DATA no disponible para resetear');
            return;
        }
        
        const config = window.GAME_DATA.GAME_CONFIG;
        
        this.gameState = {
            playerPosition: 0,
            daysRemaining: config.initialDays,
            currentDayTime: config.timePerDay,
            timePerDay: config.timePerDay,
            inventory: {},
            lostItems: [],
            totalSlots: config.totalSlots,
            usedSlots: 0,
            totalMass: 0,
            totalVolume: 0,
            maxMass: config.maxMass,
            maxVolume: config.maxVolume,
            gameEnded: false,
            gameWon: false,
            challengesCompleted: 0,
            correctAnswersStreak: 0,
            totalCorrectAnswers: 0,
            totalWrongAnswers: 0,
            specialEventsTriggered: 0,
            activeCharacter: null,
            specialPowerUsed: false,
            nutritionMultiplier: 1,
            temporaryCapacityBoost: false
        };
        
        console.log('Juego reseteado con configuración:', config);
    }

    // Actualizar posición del jugador
    updatePlayerPosition(newPosition) {
        this.gameState.playerPosition = Math.max(0, Math.min(99, newPosition));
    }

    // Verificar si se puede agregar un item (mejorado con capacidad temporal)
    canAddItem(itemName) {
        const item = this.gameResources[itemName];
        if (!item) return false;

        const currentSlots = this.temporaryCapacityBoost ? 
            this.gameState.totalSlots * 2 : this.gameState.totalSlots;
        
        const newSlots = this.gameState.usedSlots + item.slots;
        const newMass = this.gameState.totalMass + item.mass;
        const newVolume = this.gameState.totalVolume + item.volume;

        return newSlots <= currentSlots && 
               newMass <= this.gameState.maxMass && 
               newVolume <= this.gameState.maxVolume;
    }

    // Agregar item al inventario (mejorado con multiplicador de nutrición)
    addItem(itemName) {
        const item = this.gameResources[itemName];
        if (!item) return { success: false, reason: "item_not_found" };

        // Verificar límites de capacidad
        if (!this.canAddItem(itemName)) {
            return { success: false, reason: "full" };
        }

        if (!this.gameState.inventory[itemName]) {
            this.gameState.inventory[itemName] = 0;
        }
        
        this.gameState.inventory[itemName]++;
        this.gameState.usedSlots += item.slots;
        this.gameState.totalMass += item.mass;
        this.gameState.totalVolume += item.volume;

        // Aplicar multiplicador de nutrición si está activo
        if (this.gameState.nutritionMultiplier > 1) {
            // El multiplicador se aplica internamente en el cálculo de puntuación
            console.log(`Item ${itemName} agregado con multiplicador x${this.gameState.nutritionMultiplier}`);
            this.gameState.nutritionMultiplier = 1; // Resetear después de usar
        }

        return { success: true };
    }

    // Desechar un elemento aleatorio para liberar espacio
    discardRandomItem() {
        const inventoryItems = Object.keys(this.gameState.inventory).filter(
            item => this.gameState.inventory[item] > 0
        );
        
        if (inventoryItems.length === 0) {
            return { success: false, message: "No hay elementos para desechar" };
        }
        
        const itemToDiscard = inventoryItems[Math.floor(Math.random() * inventoryItems.length)];
        const removedItem = this.removeItem(itemToDiscard);
        
        if (removedItem) {
            return { 
                success: true, 
                item: itemToDiscard,
                message: `Se ha desechado ${itemToDiscard} para liberar espacio`
            };
        } else {
            return { 
                success: false, 
                message: "Error al desechar el elemento"
            };
        }
    }

    // Remover item del inventario
    removeItem(itemName) {
        if (!this.gameState.inventory[itemName] || this.gameState.inventory[itemName] <= 0) {
            return false;
        }

        const item = this.gameResources[itemName];
        this.gameState.inventory[itemName]--;
        this.gameState.usedSlots -= item.slots;
        this.gameState.totalMass -= item.mass;
        this.gameState.totalVolume -= item.volume;

        if (this.gameState.inventory[itemName] === 0) {
            delete this.gameState.inventory[itemName];
        }

        // Agregar a items perdidos para posible recuperación
        this.gameState.lostItems.push(itemName);
        return true;
    }

    // Procesar evento de casilla
    processCellEvent(position) {
        if (position === 99) {
            return this.processGameEnd();
        }

        // Evento especial aleatorio (10% de probabilidad en casillas normales)
        if (!this.isSpecialCell(position) && Math.random() < 0.10) {
            return this.processRandomSpecialEvent();
        }

        if (this.boardDefinition.supplies.includes(position)) {
            return this.processSupplyEvent();
        }

        if (this.boardDefinition.questions.includes(position)) {
            return this.processMathQuestion();
        }

        if (this.boardDefinition.benefits.includes(position)) {
            return this.processBenefitEvent();
        }

        if (this.boardDefinition.penalties.includes(position)) {
            return this.processPenaltyEvent();
        }

        if (this.boardDefinition.loseItem.includes(position)) {
            return this.processLoseItemEvent();
        }

        if (this.boardDefinition.gainItem.includes(position)) {
            return this.processGainItemEvent();
        }

        if (this.boardDefinition.moveForward.includes(position)) {
            return this.processMoveForwardEvent();
        }

        if (this.boardDefinition.moveBackward.includes(position)) {
            return this.processMoveBackwardEvent();
        }

        // Casilla normal con mini pregunta
        return this.processMiniQuestion();
    }

    // Verificar si es una casilla especial
    isSpecialCell(position) {
        return this.boardDefinition.supplies.includes(position) ||
               this.boardDefinition.questions.includes(position) ||
               this.boardDefinition.benefits.includes(position) ||
               this.boardDefinition.penalties.includes(position) ||
               this.boardDefinition.loseItem.includes(position) ||
               this.boardDefinition.gainItem.includes(position) ||
               this.boardDefinition.moveForward.includes(position) ||
               this.boardDefinition.moveBackward.includes(position);
    }

    // Procesar evento de suministros (mejorado con información de capacidad)
    processSupplyEvent() {
        const availableSupplies = this.getRandomSupplies(3);
        const suppliesWithCapacity = availableSupplies.map(supply => ({
            ...supply,
            canTake: this.canAddItem(supply.name)
        }));

        const currentSlots = this.gameState.temporaryCapacityBoost ? 
            this.gameState.totalSlots * 2 : this.gameState.totalSlots;

        return {
            title: "🔴 Suministros Encontrados",
            description: `<p>¡Has encontrado suministros esenciales para la supervivencia en Marte!</p>
                         <p>💼 Capacidad disponible:</p>
                         <p>📦 Slots: ${currentSlots - this.gameState.usedSlots}/${currentSlots}</p>
                         <p>⚖️ Peso: ${(this.gameState.maxMass - this.gameState.totalMass).toFixed(2)}/${this.gameState.maxMass} kg</p>
                         <p>📏 Volumen: ${(this.gameState.maxVolume - this.gameState.totalVolume).toFixed(1)}/${this.gameState.maxVolume} L</p>
                         <p>Elige un suministro para agregar a tu inventario:</p>`,
            action: "selectSupply",
            supplies: suppliesWithCapacity
        };
    }

    // Procesar pregunta matemática (mejorado con sistema de dificultad)
    processMathQuestion() {
        let question;
        let difficultyMessage = "";
        
        if (this.gameState.correctAnswersStreak >= 5) {
            question = window.GAME_DATA.HARD_GEOMETRY_QUESTIONS[Math.floor(Math.random() * window.GAME_DATA.HARD_GEOMETRY_QUESTIONS.length)];
            difficultyMessage = "<p>🔥 <strong>¡Desafío Experto!</strong> (Racha de 5+)</p>";
        } else if (this.gameState.correctAnswersStreak >= 3) {
            const allQuestions = [...window.GAME_DATA.GEOMETRY_QUESTIONS, ...window.GAME_DATA.HARD_GEOMETRY_QUESTIONS];
            question = allQuestions[Math.floor(Math.random() * allQuestions.length)];
            difficultyMessage = "<p>⭐ <strong>Dificultad Aumentada</strong> (Racha de 3+)</p>";
        } else {
            question = window.GAME_DATA.GEOMETRY_QUESTIONS[Math.floor(Math.random() * window.GAME_DATA.GEOMETRY_QUESTIONS.length)];
        }
        
        return {
            title: "🧮 Desafío Matemático",
            description: `${difficultyMessage}
                         <p>🎯 Resuelve este problema de geometría para ganar recompensas:</p>
                         <p>⚠️ <strong>Respuesta correcta:</strong> +${question.timeBonus} segundos y 1 suministro</p>
                         <p>❌ <strong>Respuesta incorrecta:</strong> Retrocedes 1 casilla</p>`,
            action: "answerQuestion",
            question: question
        };
    }

    // Procesar mini pregunta
    processMiniQuestion() {
        const question = window.GAME_DATA.MINI_QUESTIONS[Math.floor(Math.random() * window.GAME_DATA.MINI_QUESTIONS.length)];
        
        return {
            title: "📐 Mini Desafío",
            description: `<p>🤔 Pregunta rápida de geometría:</p>
                         <p>✅ <strong>Acierta:</strong> +${question.timeBonus} segundos y selecciona 1 suministro</p>
                         <p>❌ <strong>Falla:</strong> Retrocedes 1 casilla</p>`,
            action: "answerMiniQuestion",
            question: question
        };
    }

    // Procesar evento de beneficio
    processBenefitEvent() {
        const benefits = [
            { type: "time", value: 60, text: "Kit de emergencia encontrado" },
            { type: "time", value: 45, text: "Suministros extra descubiertos" },
            { type: "time", value: 75, text: "Refugio mejorado encontrado" },
            { type: "time", value: 30, text: "Herramientas útiles halladas" }
        ];

        const benefit = benefits[Math.floor(Math.random() * benefits.length)];
        
        if (benefit.type === "time") {
            this.gameState.currentDayTime = Math.min(
                this.gameState.timePerDay, 
                this.gameState.currentDayTime + benefit.value
            );
        }

        return {
            title: "✅ Beneficio Encontrado",
            description: `<p>🎉 ¡${benefit.text}!</p>
                         <p>⏰ Has ganado ${benefit.value} segundos adicionales.</p>
                         <p>🕐 Tiempo actual: ${Math.floor(this.gameState.currentDayTime / 60)}:${(this.gameState.currentDayTime % 60).toString().padStart(2, '0')}</p>`,
            action: "continue"
        };
    }

    // Procesar evento de penalización
    processPenaltyEvent() {
        const penalties = [
            { type: "time", value: 45, text: "Tormenta de polvo marciana" },
            { type: "time", value: 60, text: "Problema técnico con el equipo" },
            { type: "time", value: 30, text: "Terreno difícil de navegar" },
            { type: "time", value: 75, text: "Falla en el sistema de navegación" }
        ];

        const penalty = penalties[Math.floor(Math.random() * penalties.length)];
        
        if (penalty.type === "time") {
            this.gameState.currentDayTime = Math.max(0, this.gameState.currentDayTime - penalty.value);
        }

        return {
            title: "⚠️ Penalización",
            description: `<p>❌ ${penalty.text}</p>
                         <p>⏰ Has perdido ${penalty.value} segundos.</p>
                         <p>🕐 Tiempo restante: ${Math.floor(this.gameState.currentDayTime / 60)}:${(this.gameState.currentDayTime % 60).toString().padStart(2, '0')}</p>`,
            action: "continue"
        };
    }

    // Procesar pérdida de item
    processLoseItemEvent() {
        const inventoryItems = Object.keys(this.gameState.inventory).filter(
            item => this.gameState.inventory[item] > 0
        );

        if (inventoryItems.length === 0) {
            return {
                title: "🎒 Maleta Vacía",
                description: `<p>📦 Tu maleta ya está vacía, no puedes perder más elementos.</p>
                             <p>🚀 Continúa explorando para encontrar suministros.</p>`,
                action: "continue"
            };
        }

        const lostItem = inventoryItems[Math.floor(Math.random() * inventoryItems.length)];
        this.removeItem(lostItem);

        return {
            title: "💔 Elemento Perdido",
            description: `<p>⚠️ Un accidente ha causado que pierdas <strong>${lostItem}</strong> de tu inventario.</p>
                         <p>📦 Espacio liberado: ${this.gameResources[lostItem].slots} slots</p>
                         <p>🔄 Podrás recuperarlo si encuentras una casilla de "Maleta llena".</p>`,
            action: "continue"
        };
    }

    // Procesar ganancia de item
    processGainItemEvent() {
        if (this.gameState.lostItems.length === 0) {
            this.gameState.currentDayTime = Math.min(
                this.gameState.timePerDay, 
                this.gameState.currentDayTime + 60
            );
            
            return {
                title: "🎒 Kit de Recuperación",
                description: `<p>✨ No tienes elementos perdidos para recuperar.</p>
                             <p>🎁 En su lugar, recibes un bonus de tiempo: +60 segundos</p>`,
                action: "continue"
            };
        }

        const lostItems = this.gameState.lostItems.map(itemName => ({
            name: itemName,
            slots: this.gameResources[itemName].slots,
            mass: this.gameResources[itemName].mass,
            volume: this.gameResources[itemName].volume
        }));

        const currentSlots = this.gameState.temporaryCapacityBoost ? 
            this.gameState.totalSlots * 2 : this.gameState.totalSlots;

        return {
            title: "🎒 Kit de Recuperación Encontrado",
            description: `<p>🔄 Has encontrado un kit de emergencia que te permite recuperar un elemento perdido.</p>
                         <p>💼 Capacidad disponible:</p>
                         <p>📦 Slots: ${currentSlots - this.gameState.usedSlots}/${currentSlots}</p>
                         <p>⚖️ Peso: ${(this.gameState.maxMass - this.gameState.totalMass).toFixed(2)}/${this.gameState.maxMass} kg</p>
                         <p>📏 Volumen: ${(this.gameState.maxVolume - this.gameState.totalVolume).toFixed(1)}/${this.gameState.maxVolume} L</p>
                         <p>Selecciona qué elemento recuperar:</p>`,
            action: "recoverItem",
            lostItems: lostItems
        };
    }

    // Procesar movimiento hacia adelante
    processMoveForwardEvent() {
        const steps = Math.floor(Math.random() * 3) + 2;
        
        return {
            title: "🚀 Impulso Extra",
            description: `<p>🌟 Has encontrado un atajo en el terreno marciano.</p>
                         <p>⏩ Avanzas ${steps} casillas adicionales.</p>`,
            action: "movePlayer",
            type: "move_forward",
            steps: steps
        };
    }

    // Procesar movimiento hacia atrás
    processMoveBackwardEvent() {
        const steps = Math.floor(Math.random() * 2) + 1;
        
        return {
            title: "🔙 Obstáculo en el Camino",
            description: `<p>⚠️ Un obstáculo te fuerza a retroceder.</p>
                         <p>⏪ Retrocedes ${steps} casillas.</p>`,
            action: "movePlayer",
            type: "move_backward", 
            steps: steps
        };
    }

    // Procesar fin de día (mejorado)
    processEndOfDay() {
        if (this.gameState.currentDayTime > 0) {
            console.warn("processEndOfDay fue llamado pero aún queda tiempo:", this.gameState.currentDayTime);
            return { action: "continue" };
        }
        
        this.gameState.daysRemaining--;
        this.gameState.currentDayTime = this.gameState.timePerDay;
        this.gameState.specialPowerUsed = false;
        // Resetear efectos temporales
        this.gameState.temporaryCapacityBoost = false;

        if (this.gameState.daysRemaining <= 0) {
            return this.processGameEnd();
        }

        return {
            title: "🌅 Fin del Día",
            description: `<p>🌙 Ha terminado otro día en Marte.</p>
                         <p>📅 Días restantes: ${this.gameState.daysRemaining}</p>
                         <p>💼 Suministros recolectados: ${Object.values(this.gameState.inventory).reduce((sum, count) => sum + count, 0)}</p>
                         <p>🚀 ¡Prepárate para el siguiente día de supervivencia!</p>
                         <p>💫 Tu poder especial está disponible nuevamente.</p>`,
            action: "continue"
        };
    }

    // Procesar fin de juego (mejorado con más estadísticas)
    processGameEnd() {
        this.gameState.gameEnded = true;
        const nutritionScore = this.calculateNutritionScore();
        const survivalScore = this.calculateSurvivalScore();
        
        this.gameState.gameWon = nutritionScore >= 80 && survivalScore >= 80;

        const totalAnswers = this.gameState.totalCorrectAnswers + this.gameState.totalWrongAnswers;
        const accuracy = totalAnswers > 0 ? 
            Math.round((this.gameState.totalCorrectAnswers / totalAnswers) * 100) : 0;

        // Calcular bonus por personaje usado
        const character = window.GAME_DATA.CHARACTERS[this.gameState.activeCharacter];
        const characterBonus = character ? `<div>👨‍🚀 <strong>Astronauta:</strong> ${character.name}</div>` : '';

        return {
            title: this.gameState.gameWon ? "🏆 ¡Misión Completada!" : "💀 Misión Fallida",
            description: this.gameState.gameWon ? 
                `<div class="game-stats">
                    <div>🎉 ¡Felicitaciones! Has completado exitosamente tu misión de supervivencia en Marte.</div>
                    ${characterBonus}
                    <div>📊 <strong>Puntuación Nutricional:</strong> ${nutritionScore}%</div>
                    <div>🛡️ <strong>Puntuación de Supervivencia:</strong> ${survivalScore}%</div>
                    <div>📦 <strong>Suministros recolectados:</strong> ${Object.values(this.gameState.inventory).reduce((sum, count) => sum + count, 0)} items</div>
                    <div>📅 <strong>Días utilizados:</strong> ${10 - this.gameState.daysRemaining}</div>
                    <div>🧮 <strong>Desafíos completados:</strong> ${this.gameState.challengesCompleted}</div>
                    <div>🎯 <strong>Precisión en respuestas:</strong> ${accuracy}% (${this.gameState.totalCorrectAnswers}/${totalAnswers})</div>
                    <div>🌟 <strong>Eventos especiales encontrados:</strong> ${this.gameState.specialEventsTriggered}</div>
                </div>` :
                `<div class="game-stats">
                    <div>😞 No lograste recolectar suficientes suministros para sobrevivir 10 días en Marte.</div>
                    ${characterBonus}
                    <div>📊 <strong>Puntuación Nutricional:</strong> ${nutritionScore}%</div>
                    <div>🛡️ <strong>Puntuación de Supervivencia:</strong> ${survivalScore}%</div>
                    <div>📦 <strong>Suministros recolectados:</strong> ${Object.values(this.gameState.inventory).reduce((sum, count) => sum + count, 0)} items</div>
                    <div>🎯 <strong>Precisión en respuestas:</strong> ${accuracy}% (${this.gameState.totalCorrectAnswers}/${totalAnswers})</div>
                    <div>💡 <strong>Consejo:</strong> Necesitas al menos 80% en ambas categorías para sobrevivir.</div>
                    <div>🔄 <strong>Sugerencia:</strong> Intenta responder correctamente las preguntas para ganar más suministros.</div>
                </div>`,
            action: "endGame"
        };
    }

    // Calcular puntuación nutricional (mejorado con multiplicador)
    calculateNutritionScore() {
        const categories = {
            "Proteína": { collected: 0, needed: 50 },
            "Frutas": { collected: 0, needed: 30 },
            "Cereales": { collected: 0, needed: 40 },
            "Lácteos y derivados": { collected: 0, needed: 25 },
            "Legumbres": { collected: 0, needed: 20 },
            "Aceites": { collected: 0, needed: 15 },
            "Agua": { collected: 0, needed: 60 }
        };

        Object.keys(this.gameState.inventory).forEach(itemName => {
            const item = this.gameResources[itemName];
            const count = this.gameState.inventory[itemName];
            
            if (categories[item.class]) {
                // Aplicar multiplicador si está activo para este item
                const nutritionValue = item.nutrition * (this.gameState.nutritionMultiplier || 1);
                categories[item.class].collected += count * nutritionValue;
            }
        });

        let totalScore = 0;
        let categoryCount = 0;

        Object.values(categories).forEach(category => {
            const categoryScore = Math.min(100, (category.collected / category.needed) * 100);
            totalScore += categoryScore;
            categoryCount++;
        });

        return Math.round(totalScore / categoryCount);
    }

    // Calcular puntuación de supervivencia
    calculateSurvivalScore() {
        const survivalItems = Object.keys(this.gameState.inventory).filter(itemName => 
            this.gameResources[itemName].category === "Supervivencia"
        );

        const survivalNutrition = survivalItems.reduce((total, itemName) => {
            const item = this.gameResources[itemName];
            const count = this.gameState.inventory[itemName];
            return total + (count * item.nutrition);
        }, 0);

        return Math.min(100, Math.round((survivalNutrition / 200) * 100));
    }

    // Obtener suministros aleatorios
    getRandomSupplies(count) {
        const allSupplies = Object.keys(this.gameResources);
        const selectedSupplies = [];
        
        for (let i = 0; i < count; i++) {
            const randomSupply = allSupplies[Math.floor(Math.random() * allSupplies.length)];
            const supply = this.gameResources[randomSupply];
            
            selectedSupplies.push({
                name: randomSupply,
                slots: supply.slots,
                category: supply.category,
                class: supply.class,
                nutrition: supply.nutrition,
                mass: supply.mass,
                image: supply.image
            });
        }
        
        return selectedSupplies;
    }

    // Procesar respuesta de pregunta matemática (mejorado)
    processMathAnswer(isCorrect, timeBonus) {
        if (isCorrect) {
            this.gameState.correctAnswersStreak++;
            this.gameState.totalCorrectAnswers++;
            
            // Bonus por racha
            let streakBonus = 0;
            let streakMessage = "";
            if (this.gameState.correctAnswersStreak >= 5) {
                streakBonus = 60;
                streakMessage = "<p>🔥 ¡RACHA INCREÍBLE! +60 segundos extra por 5 respuestas correctas seguidas.</p>";
            } else if (this.gameState.correctAnswersStreak >= 3) {
                streakBonus = 30;
                streakMessage = "<p>⭐ ¡Excelente racha! +30 segundos extra por 3 respuestas correctas seguidas.</p>";
            }
            
            this.gameState.currentDayTime = Math.min(
                this.gameState.timePerDay, 
                this.gameState.currentDayTime + timeBonus + streakBonus
            );
            this.gameState.challengesCompleted++;
            
            const supplyCount = this.gameState.correctAnswersStreak >= 3 ? 4 : 3;
            const rewardSupplies = this.getRandomSupplies(supplyCount);
            const suppliesWithCapacity = rewardSupplies.map(supply => ({
                ...supply,
                canTake: this.canAddItem(supply.name)
            }));

            const currentSlots = this.gameState.temporaryCapacityBoost ? 
                this.gameState.totalSlots * 2 : this.gameState.totalSlots;
            
            return {
                title: "🎉 ¡Respuesta Correcta!",
                description: `<p>✅ ¡Excelente! Has ganado ${timeBonus} segundos adicionales.</p>
                             ${streakMessage}
                             <p>🎁 Como recompensa, elige un suministro:</p>
                             <p>🔢 Racha actual: ${this.gameState.correctAnswersStreak} respuestas correctas</p>
                             <p>💼 Capacidad disponible:</p>
                             <p>📦 Slots: ${currentSlots - this.gameState.usedSlots}/${currentSlots}</p>
                             <p>⚖️ Peso: ${(this.gameState.maxMass - this.gameState.totalMass).toFixed(2)}/${this.gameState.maxMass} kg</p>`,
                action: "selectReward",
                supplies: suppliesWithCapacity
            };
        } else {
            this.gameState.correctAnswersStreak = 0;
            this.gameState.totalWrongAnswers++;
            
            return {
                title: "❌ Respuesta Incorrecta",
                description: `<p>😞 La respuesta es incorrecta.</p>
                             <p>⬅️ Como penalización, retrocedes 1 casilla.</p>
                             <p>💔 Tu racha de respuestas correctas se ha reiniciado.</p>
                             <p>💡 Presta más atención en el próximo desafío.</p>`,
                action: "movePlayer",
                type: "move_backward",
                steps: 1
            };
        }
    }

    // Procesar evento especial aleatorio (mejorado)
    processRandomSpecialEvent() {
        this.gameState.specialEventsTriggered++;
        const events = [
            {
                title: "🌟 Tormenta Solar Favorable",
                description: "La radiación solar carga tus baterías",
                effect: () => {
                    this.gameState.currentDayTime = Math.min(
                        this.gameState.timePerDay,
                        this.gameState.currentDayTime + 90
                    );
                    return "<p>⚡ +90 segundos de energía extra</p>";
                }
            },
            {
                title: "🔄 Centro de Intercambio",
                description: "Has encontrado una estación de intercambio automatizada",
                effect: () => {
                    const inventoryItems = Object.keys(this.gameState.inventory).filter(
                        item => this.gameState.inventory[item] > 0
                    );
                    if (inventoryItems.length >= 2) {
                        return "tradeItems";
                    }
                    return "<p>📦 Necesitas al menos 2 tipos diferentes de items para intercambiar.</p>";
                }
            },
            {
                title: "🎁 Cápsula de Suministros",
                description: "Una cápsula de emergencia ha aterrizado cerca",
                effect: () => {
                    const criticalItems = ["1 frasco de agua", "1 tanque de oxígeno", "1 refugio"];
                    const randomCritical = criticalItems[Math.floor(Math.random() * criticalItems.length)];
                    if (this.canAddItem(randomCritical)) {
                        this.addItem(randomCritical);
                        return `<p>🎉 Has recibido: <strong>${randomCritical}</strong></p>`;
                    }
                    return "<p>❌ No tienes espacio para el suministro crítico.</p>";
                }
            },
            {
                title: "💨 Viento Marciano Favorable",
                description: "El viento te impulsa hacia adelante",
                effect: () => {
                    const steps = 3;
                    const newPos = Math.min(99, this.gameState.playerPosition + steps);
                    this.updatePlayerPosition(newPos);
                    return `<p>🌪️ El viento te ha llevado ${steps} casillas hacia adelante.</p>`;
                }
            }
        ];

        const selectedEvent = events[Math.floor(Math.random() * events.length)];
        const effectResult = selectedEvent.effect();

        if (effectResult === "tradeItems") {
            return this.processTradeEvent();
        }

        return {
            title: selectedEvent.title,
            description: `<p>${selectedEvent.description}</p>${effectResult}`,
            action: effectResult === "movePlayer" ? "movePlayer" : "continue"
        };
    }

    // Procesar evento de intercambio
    processTradeEvent() {
        const inventoryItems = Object.keys(this.gameState.inventory).filter(
            item => this.gameState.inventory[item] > 0
        );

        return {
            title: "🔄 Centro de Intercambio",
            description: `<p>Puedes intercambiar 2 items por 1 item de mayor valor nutricional.</p>
                         <p>Selecciona los items que deseas intercambiar:</p>`,
            action: "tradeItems",
            availableItems: inventoryItems.map(item => ({
                name: item,
                nutrition: this.gameResources[item].nutrition,
                count: this.gameState.inventory[item]
            }))
        };
    }

    // Procesar intercambio de items
    processItemTrade(item1, item2) {
        if (!this.gameState.inventory[item1] || !this.gameState.inventory[item2]) {
            return {
                success: false,
                message: "Items inválidos para intercambio"
            };
        }

        this.removeItem(item1);
        this.removeItem(item2);

        const highValueItems = Object.keys(this.gameResources).filter(item => 
            this.gameResources[item].nutrition >= 15
        );
        
        const rewardItem = highValueItems[Math.floor(Math.random() * highValueItems.length)];
        
        if (this.canAddItem(rewardItem)) {
            this.addItem(rewardItem);
            return {
                success: true,
                tradedItems: [item1, item2],
                receivedItem: rewardItem,
                message: `Has intercambiado ${item1} y ${item2} por ${rewardItem}`
            };
        } else {
            this.addItem(item1);
            this.addItem(item2);
            return {
                success: false,
                message: "No tienes espacio para el nuevo item"
            };
        }
    }

    // Recuperar item perdido
    recoverLostItem(itemName) {
        const index = this.gameState.lostItems.indexOf(itemName);
        if (index > -1) {
            this.gameState.lostItems.splice(index, 1);
            return this.addItem(itemName);
        }
        return false;
    }

    // SISTEMA DE PODERES ESPECIALES MEJORADO
    activateSpecialPower() {
        if (this.gameState.specialPowerUsed || !this.gameState.activeCharacter) {
            return { 
                success: false, 
                message: "El poder especial ya ha sido usado hoy o no hay personaje activo" 
            };
        }
        
        const character = window.GAME_DATA.CHARACTERS[this.gameState.activeCharacter];
        if (!character || !character.power) {
            return { 
                success: false, 
                message: "El personaje no tiene poder especial definido" 
            };
        }
        
        const power = character.power;
        let effectResult = { success: false, message: "Efecto no implementado" };
        
        // Procesar el efecto según su tipo
        switch (power.effect) {
            case "addTime":
                // Liderazgo Táctico - Comandante Athena
                this.gameState.currentDayTime = Math.min(
                    this.gameState.timePerDay, 
                    this.gameState.currentDayTime + power.value
                );
                effectResult = { 
                    success: true, 
                    message: `Has ganado ${power.value} segundos adicionales. ¡Tu experiencia en liderazgo te permite organizar mejor el tiempo!` 
                };
                break;
                
            case "doubleNutrition":
                // Análisis Científico - Dra. Maya
                this.gameState.nutritionMultiplier = power.value;
                effectResult = { 
                    success: true, 
                    message: "Tu conocimiento científico te permite optimizar el próximo suministro que recolectes, duplicando su valor nutricional." 
                };
                break;
                
            case "doubleCapacity":
                // Optimización de Carga - Ingeniero Leo
                this.gameState.temporaryCapacityBoost = true;
                const newCapacity = this.gameState.totalSlots * power.value;
                effectResult = { 
                    success: true, 
                    message: `Tu experiencia en ingeniería te permite reorganizar el equipo eficientemente. Capacidad aumentada a ${newCapacity} slots hasta el final del día.` 
                };
                break;
                
            case "recoverAllItems":
                // Recuperación Total - Bióloga Nora
                if (this.gameState.lostItems.length === 0) {
                    // Si no hay items perdidos, dar bonus de tiempo
                    this.gameState.currentDayTime = Math.min(
                        this.gameState.timePerDay,
                        this.gameState.currentDayTime + 90
                    );
                    effectResult = { 
                        success: true, 
                        message: "No hay elementos perdidos. Tu conocimiento biológico te ayuda a encontrar recursos naturales. ¡+90 segundos de tiempo!" 
                    };
                } else {
                    const recoveredCount = this.gameState.lostItems.length;
                    const recoveredItems = [...this.gameState.lostItems];
                    
                    let actuallyRecovered = 0;
                    recoveredItems.forEach(item => {
                        if (this.canAddItem(item)) {
                            const index = this.gameState.lostItems.indexOf(item);
                            if (index > -1) {
                                this.gameState.lostItems.splice(index, 1);
                                this.addItem(item);
                                actuallyRecovered++;
                            }
                        }
                    });
                    
                    effectResult = { 
                        success: true, 
                        message: `Tu experiencia en biología te permite rastrear y recuperar elementos perdidos. Has recuperado ${actuallyRecovered} de ${recoveredCount} elementos.`
                    };
                }
                break;
                
            case "moveForward":
                // Navegación Experta - Piloto Max
                const currentPos = this.gameState.playerPosition;
                const newPosition = Math.min(99, currentPos + power.value);
                this.updatePlayerPosition(newPosition);
                effectResult = { 
                    success: true, 
                    message: `Tu experiencia como piloto te permite encontrar la ruta más eficiente. Has avanzado ${power.value} casillas.`,
                    requiresUpdate: true
                };
                break;
                
            default:
                effectResult = {
                    success: false,
                    message: `Efecto '${power.effect}' no reconocido`
                };
        }
        
        // Marcar el poder como usado solo si fue exitoso
        if (effectResult.success) {
            this.gameState.specialPowerUsed = true;
        }
        
        return {
            success: effectResult.success,
            powerName: power.name,
            message: effectResult.message,
            requiresUpdate: effectResult.requiresUpdate || false
        };
    }
}

// Crear instancia global del sistema de juego
if (typeof window !== 'undefined') {
    window.marsGameLogic = new MarsGameLogic();
    
    // Función para aplicar colores al tablero
    window.applyBoardColors = function() {
        if (typeof window.marsGameLogic === 'undefined' || !window.marsGameLogic.boardDefinition) {
            console.log('Sistema de juego no cargado aún');
            return;
        }
        
        const definition = window.marsGameLogic.boardDefinition;
        
        document.querySelectorAll('.board-cell').forEach(cell => {
            cell.className = 'board-cell';
        });
        
        definition.supplies.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(244, 67, 54, 0.7)';
                cell.style.border = '2px solid #f44336';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Suministros - Recolecta recursos');
            }
        });
        
        definition.questions.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(33, 150, 243, 0.7)';
                cell.style.border = '2px solid #2196f3';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Desafío matemático - Gana tiempo');
            }
        });
        
        definition.benefits.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(76, 175, 80, 0.7)';
                cell.style.border = '2px solid #4caf50';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Beneficio - Kit de emergencia');
            }
        });
        
        definition.penalties.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(255, 152, 0, 0.7)';
                cell.style.border = '2px solid #ff9800';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Penalización - Pierdes tiempo');
            }
        });
        
        definition.loseItem.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(156, 39, 176, 0.7)';
                cell.style.border = '2px solid #9c27b0';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Vaciar maleta - Pierdes elemento');
            }
        });
        
        definition.gainItem.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(0, 188, 212, 0.7)';
                cell.style.border = '2px solid #00bcd4';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Maleta llena - Recupera elemento');
            }
        });
        
        definition.moveForward.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(255, 235, 59, 0.7)';
                cell.style.border = '2px solid #ffeb3b';
                cell.style.color = '#000';
                cell.setAttribute('title', 'Impulso - Avanza casillas extra');
            }
        });
        
        definition.moveBackward.forEach(pos => {
            const cell = document.querySelector(`[data-position="${pos}"]`);
            if (cell) {
                cell.style.backgroundColor = 'rgba(121, 85, 72, 0.7)';
                cell.style.border = '2px solid #795548';
                cell.style.color = '#fff';
                cell.setAttribute('title', 'Obstáculo - Retrocede casillas');
            }
        });
        
        const startCell = document.querySelector(`[data-position="${definition.start}"]`);
        if (startCell) {
            startCell.style.backgroundColor = 'rgba(76, 175, 80, 0.9)';
            startCell.style.border = '3px solid #4caf50';
            startCell.style.color = '#fff';
            startCell.setAttribute('title', 'Inicio');
        }
        
        const finishCell = document.querySelector(`[data-position="${definition.finish}"]`);
        if (finishCell) {
            finishCell.style.backgroundColor = 'rgba(255, 193, 7, 0.9)';
            finishCell.style.border = '3px solid #ffc107';
            finishCell.style.color = '#000';
            finishCell.setAttribute('title', 'Meta');
        }
        
        console.log('Colores del tablero aplicados correctamente');
    };
}