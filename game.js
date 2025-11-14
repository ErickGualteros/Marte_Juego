// game.js - Lógica de interfaz del juego de supervivencia en Marte con Dado 3D Integrado

// Variables del juego
let selectedCharacter = null;
let gameActive = false;
let gamePaused = false;
let dayTimer = null;
let gameStarted = false;
let dice3D = null; // Instancia del dado 3D
let totalDiceRolls = 0; // Contador de lanzamientos

// Elementos DOM
const playerPiece = document.getElementById('player-piece');
const rollDiceBtn = document.getElementById('roll-dice-btn');
const helpBtn = document.getElementById('help-btn');
const startGameBtn = document.getElementById('start-game-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const daysRemainingEl = document.getElementById('days-remaining');
const cargoAvailableEl = document.getElementById('cargo-available');
const weightAvailableEl = document.getElementById('weight-available');
const suppliesCollectedEl = document.getElementById('supplies-collected');
const challengesCompletedEl = document.getElementById('challenges-completed');
const inventoryList = document.getElementById('inventory-list');
const eventModal = document.getElementById('event-modal');
const helpModal = document.getElementById('help-modal');
const eventTitle = document.getElementById('event-title');
const eventDescription = document.getElementById('event-description');
const eventActions = document.getElementById('event-actions');
const diceResult = document.getElementById('dice-result');
const timeProgress = document.getElementById('time-progress');
const timeText = document.getElementById('time-text');

// Elementos del modal de selección de personajes
const characterModal = document.getElementById('character-selection-modal');
const characterCards = document.querySelectorAll('.character-card');
const confirmCharacterBtn = document.getElementById('confirm-character-btn');
const selectedPreview = document.getElementById('selected-preview');
const previewImage = document.getElementById('preview-image');
const previewName = document.getElementById('preview-name');
const previewDescription = document.getElementById('preview-description');
const selectedCharacterInfo = document.getElementById('selected-character-info');
const selectedCharacterImage = document.getElementById('selected-character-image');
const selectedCharacterName = document.getElementById('selected-character-name');

// Elementos del contador de dados
const diceCounterEl = document.getElementById('dice-total-rolls');

// Inicializar el juego
function initGame() {
    // Esperar a que todos los sistemas estén cargados
    if (typeof window.GAME_DATA === 'undefined' || typeof window.marsGameLogic === 'undefined') {
        console.log('Esperando recursos del juego...');
        setTimeout(initGame, 100);
        return;
    }
    
    setupCharacterModal();
    setupEventListeners();
    initializeDice3D(); // Inicializar el dado 3D
    updateUI();
    updatePlayerPosition();
    
    // Deshabilitar el tablero hasta que se seleccione personaje
    document.getElementById('game-board').classList.add('disabled');
    
    // Aplicar colores al tablero después de que esté listo
   setTimeout(() => {
        addButtonSoundEffects();
        addInputSoundEffects();
    }, 1000);
}

// NUEVA FUNCIÓN: Inicializar el dado 3D
function initializeDice3D() {
    try {
        // Verificar si existe el contenedor del dado
        const diceContainer = document.getElementById('dice3d-container');
        if (!diceContainer) {
            console.log('Contenedor del dado 3D no encontrado, continuando sin dado 3D');
            return;
        }

        // Verificar si la clase Dice3D está disponible
        if (typeof window.Dice3D === 'undefined') {
            console.log('Clase Dice3D no disponible, continuando sin dado 3D');
            return;
        }

        // Crear instancia del dado 3D
        dice3D = new window.Dice3D('dice3d-container');
        
        // Configurar callback para cuando termine el lanzamiento
        dice3D.onRollComplete = (result) => {
            onDice3DRollComplete(result);
        };
        
        // Deshabilitar el dado inicialmente
        dice3D.setEnabled(false);
        
        console.log('Dado 3D inicializado correctamente');
    } catch (error) {
        console.error('Error al inicializar el dado 3D:', error);
        dice3D = null;
    }
}

// NUEVA FUNCIÓN: Callback cuando el dado 3D completa su lanzamiento
function onDice3DRollComplete(result) {
    console.log(`Dado 3D completado con resultado: ${result}`);
    
    // Actualizar contador de lanzamientos
    totalDiceRolls++;
    updateDiceCounter();
    
    // Mostrar resultado en la interfaz
    diceResult.textContent = `🎲 Dado 3D: ${result}`;
    diceResult.classList.add('dice3d-highlight');
    
    // Remover highlight después de un momento
    setTimeout(() => {
        diceResult.classList.remove('dice3d-highlight');
    }, 1000);
    
    // Procesar movimiento del jugador
    setTimeout(() => {
        movePlayer(result);
    }, 500);
}

// NUEVA FUNCIÓN: Actualizar contador de dados
function updateDiceCounter() {
    if (diceCounterEl) {
        diceCounterEl.textContent = totalDiceRolls;
        diceCounterEl.classList.add('dice3d-highlight');
        setTimeout(() => {
            diceCounterEl.classList.remove('dice3d-highlight');
        }, 500);
    }
}

// FUNCIÓN MODIFICADA: Limpiar información anterior del personaje
function clearPreviousCharacterInfo() {
    const characterInfo = document.getElementById('selected-character-info');
    if (characterInfo) {
        // SOLO remover elementos de poder especial, NO toda la estructura
        const existingPowerInfos = characterInfo.querySelectorAll('.character-power-info');
        existingPowerInfos.forEach(powerInfo => {
            powerInfo.remove();
        });
        
        // Resetear imagen y nombre a valores por defecto
        const characterImage = document.getElementById('selected-character-image');
        const characterName = document.getElementById('selected-character-name');
        
        if (characterImage) {
            characterImage.src = '';
            characterImage.alt = 'Personaje seleccionado';
        }
        
        if (characterName) {
            characterName.textContent = 'Ninguno';
        }
    }
    
    // Remover estilos anteriores si existen
    const existingStyles = document.getElementById('character-power-styles');
    if (existingStyles) {
        existingStyles.remove();
    }
    
    console.log('Información anterior del personaje limpiada (preservando estructura HTML)');
}

// Configurar modal de selección de personajes
function setupCharacterModal() {
    characterCards.forEach(card => {
        card.addEventListener('click', () => {
            selectCharacter(card.dataset.character);
        });
    });
    
    confirmCharacterBtn.addEventListener('click', confirmCharacterSelection);
}

// Seleccionar personaje en el modal
function selectCharacter(characterId) {
    // Remover selección anterior
    characterCards.forEach(card => card.classList.remove('selected'));
    
    // Seleccionar nuevo personaje
    const selectedCard = document.querySelector(`[data-character="${characterId}"]`);
    selectedCard.classList.add('selected');
    selectedCard.classList.add('character-selected');
    
    // Actualizar vista previa
    const character = window.GAME_DATA.CHARACTERS[characterId];
    previewImage.src = character.image;
    previewName.textContent = character.name;
    previewDescription.textContent = character.description;
    
    // Mostrar vista previa
    selectedPreview.classList.remove('hidden');
    
    // Habilitar botón de confirmación
    confirmCharacterBtn.classList.remove('disabled');
    confirmCharacterBtn.classList.add('important-glow');
    
    // Guardar selección temporal
    selectedCharacter = characterId;
    
    // Remover animación después de un tiempo
    setTimeout(() => {
        selectedCard.classList.remove('character-selected');
    }, 800);
}

// FUNCIÓN CORREGIDA: Confirmar selección de personaje y cerrar modal
function confirmCharacterSelection() {
    if (!selectedCharacter) return;
    
    // Mostrar overlay de transición
    showTransitionOverlay("Preparando misión...");
    
    setTimeout(() => {
        // ✅ PRIMERO: Limpiar información anterior del personaje
        clearPreviousCharacterInfo();
        
        // ✅ DESPUÉS: Actualizar información del personaje en el panel
        const character = window.GAME_DATA.CHARACTERS[selectedCharacter];
        const characterImage = document.getElementById('selected-character-image');
        const characterName = document.getElementById('selected-character-name');
        const characterInfo = document.getElementById('selected-character-info');
        
        // Actualizar información básica
        if (characterImage) characterImage.src = character.image;
        if (characterName) characterName.textContent = character.name;
        if (characterInfo) characterInfo.classList.remove('hidden');
        
        // ✅ Añadir información de poder especial (MEJORADA)
        if (character.power && characterInfo) {
            const powerInfo = document.createElement('div');
            powerInfo.className = 'character-power-info';
            powerInfo.innerHTML = `
                <div class="power-name">✨ ${character.power.name}</div>
                <div class="power-description">${character.power.description}</div>
                <div class="power-effect">🎯 Efecto: ${character.power.effectDescription}</div>
            `;
            characterInfo.appendChild(powerInfo);
            
            // ✅ Añadir estilos mejorados para la información del poder
            const powerStyles = document.createElement('style');
            powerStyles.id = 'character-power-styles';
            powerStyles.textContent = `
                .character-power-info {
                    margin-top: 10px;
                    padding: 12px;
                    background: rgba(156, 39, 176, 0.2);
                    border-radius: 8px;
                    border-left: 3px solid #9c27b0;
                    border: 2px solid rgba(156, 39, 176, 0.4);
                }
                
                .power-name {
                    font-weight: bold;
                    color: #9c27b0;
                    margin-bottom: 5px;
                    font-size: 1rem;
                }
                
                .power-description {
                    font-size: 0.85rem;
                    color: #fff;
                    opacity: 0.9;
                    margin-bottom: 5px;
                    line-height: 1.3;
                }
                
                .power-effect {
                    font-size: 0.8rem;
                    color: #ffcc00;
                    font-weight: 600;
                    font-style: italic;
                }
            `;
            document.head.appendChild(powerStyles);
        }
        
        // Configurar ficha del jugador
        playerPiece.style.backgroundImage = `url('${character.image}')`;
        playerPiece.style.backgroundColor = 'transparent';
        playerPiece.style.display = 'block';
        
        // Cerrar modal
        characterModal.classList.remove('visible');
        characterModal.classList.add('hidden');
        
        // Habilitar tablero y mostrar botón de inicio
        document.getElementById('game-board').classList.remove('disabled');
        document.getElementById('game-board').classList.add('enabled');
        startGameBtn.classList.remove('hidden');
        startGameBtn.classList.add('important-glow');
        
        // Actualizar posición del jugador
        updatePlayerPosition();
        
        // Ocultar overlay
        hideTransitionOverlay();
        
        console.log(`Personaje seleccionado: ${character.name}`);
    }, 1500);
}

// FUNCIÓN CORREGIDA: Mostrar modal de selección de personajes
function showCharacterModal() {
    console.log('Abriendo modal de selección de personajes');
    
    // ✅ Limpiar información anterior del personaje si existe
    if (selectedCharacter) {
        clearPreviousCharacterInfo();
    }
    
    // Resetear selecciones del modal
    characterCards.forEach(card => card.classList.remove('selected'));
    selectedPreview.classList.add('hidden');
    confirmCharacterBtn.classList.add('disabled');
    confirmCharacterBtn.classList.remove('important-glow');
    selectedCharacter = null;
    
    // Mostrar modal
    characterModal.classList.remove('hidden');
    characterModal.classList.add('visible');
}

// Mostrar overlay de transición
function showTransitionOverlay(message) {
    let overlay = document.getElementById('transition-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'transition-overlay';
        overlay.className = 'transition-overlay';
        overlay.innerHTML = `<div class="transition-message">${message}</div>`;
        document.body.appendChild(overlay);
    } else {
        overlay.querySelector('.transition-message').textContent = message;
    }
    overlay.classList.add('active');
}

// Ocultar overlay de transición
function hideTransitionOverlay() {
    const overlay = document.getElementById('transition-overlay');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

// Configurar event listeners
function setupEventListeners() {
    helpBtn.addEventListener('click', showHelpModal);
    rollDiceBtn.addEventListener('click', handleDiceRoll);
    startGameBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    resetBtn.addEventListener('click', confirmReset);
}

// Optimizada para PC: Función de posicionamiento de la ficha
function updatePlayerPosition() {
    if (!window.marsGameLogic) {
        console.log('Sistema de juego no disponible');
        return;
    }
    
    const gameState = window.marsGameLogic.getGameState();
    const position = gameState.playerPosition;
    const piece = document.getElementById('player-piece');
    const targetCell = document.querySelector(`[data-position="${position}"]`);
    
    if (!piece || !targetCell) {
        console.log('Elementos no encontrados:', { piece: !!piece, targetCell: !!targetCell });
        return;
    }
    
    // Usar requestAnimationFrame para asegurar que el DOM esté listo
    requestAnimationFrame(() => {
        positionPlayerPiece(piece, targetCell, position);
    });
}

// Función optimizada para PC
function positionPlayerPiece(piece, targetCell, position) {
    try {
        // Obtener las dimensiones y posición de la casilla objetivo
        const cellRect = targetCell.getBoundingClientRect();
        
        // Obtener el contenedor del tablero para referencia
        const gameBoard = document.getElementById('game-board');
        const boardRect = gameBoard.getBoundingClientRect();
        
        // Calcular posición de la casilla relativa al tablero
        const cellX = cellRect.left - boardRect.left;
        const cellY = cellRect.top - boardRect.top;
        
        // Obtener el tamaño de la ficha
        const pieceSize = parseFloat(getComputedStyle(piece).width);
        
        // Calcular el centro de la casilla
        const centerX = cellX + (cellRect.width / 2) - (pieceSize / 2);
        const centerY = cellY + (cellRect.height / 2) - (pieceSize / 2);
        
        // Posicionar la ficha
        piece.style.position = 'absolute';
        piece.style.left = centerX + 'px';
        piece.style.top = centerY + 'px';
        piece.style.display = 'block';
        piece.style.zIndex = '1000';
        
    } catch (error) {
        console.error('Error al posicionar ficha:', error);
    }
}

// Iniciar juego
function startGame() {
    if (!selectedCharacter) {
        alert('Por favor selecciona un personaje primero');
        return;
    }
    
    gameActive = true;
    gamePaused = false;
    gameStarted = true;
    
    // 🆕 SONIDO DE INICIO DEL JUEGO
    if (window.audioManager && window.audioManager.isInitialized) {
        window.audioManager.onGameStart();
        // Iniciar música de fondo después del sonido de inicio
        setTimeout(() => {
            window.audioManager.playBackgroundMusic();
        }, 2000);
    }
    
    // Actualizar botones
    startGameBtn.classList.add('hidden');
    startGameBtn.classList.remove('important-glow');
    pauseBtn.classList.remove('disabled');
    rollDiceBtn.classList.remove('disabled');
    rollDiceBtn.classList.add('pulsing');
    
    // Habilitar el dado 3D
    if (dice3D) {
        dice3D.setEnabled(true);
    }
    
    // Resetear el estado del juego y establecer el personaje activo
    window.marsGameLogic.resetGame();
    window.marsGameLogic.gameState.activeCharacter = selectedCharacter;
    
    // Activar botón de poder especial
    activateSpecialPowerButton();
    
    updateUI();
    startDayTimer();
    
    // Mostrar mensaje de inicio
    showTransitionOverlay("¡Misión iniciada!");
    setTimeout(hideTransitionOverlay, 2000);
}

function movePlayer(steps) {
    if (steps <= 0) {
        checkCellEvent();
        return;
    }
    
    // 🆕 SONIDO DE CAMINAR
    if (window.audioManager && window.audioManager.isInitialized) {
        window.audioManager.onPlayerWalk();
    }
    
    // Agregar clase de movimiento
    playerPiece.classList.add('moving');
    
    // Mover un paso
    setTimeout(() => {
        const gameState = window.marsGameLogic.getGameState();
        if (gameState.playerPosition < 99) {
            // Actualizar posición en el estado del juego
            window.marsGameLogic.updatePlayerPosition(gameState.playerPosition + 1);
            
            // Actualizar posición visual de la ficha
            updatePlayerPosition();
            
            // Continuar con el siguiente paso
            setTimeout(() => {
                movePlayer(steps - 1);
            }, 200);
        } else {
            // Llegó al final del tablero
            playerPiece.classList.remove('moving');
            checkCellEvent();
        }
    }, 200);
}

// Pausar/Reanudar juego
function togglePause() {
    if (!gameActive) return;
    
    gamePaused = !gamePaused;
    
    if (gamePaused) {
        clearInterval(dayTimer);
        rollDiceBtn.classList.add('disabled');
        pauseBtn.innerHTML = '▶️ Reanudar';
        pauseBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        
        // Deshabilitar el dado 3D
        if (dice3D) {
            dice3D.setEnabled(false);
        }
    } else {
        startDayTimer();
        rollDiceBtn.classList.remove('disabled');
        pauseBtn.innerHTML = '⏸️ Pausa';
        pauseBtn.style.background = 'linear-gradient(135deg, #ff9800, #f57c00)';
        
        // Habilitar el dado 3D
        if (dice3D) {
            dice3D.setEnabled(true);
        }
    }
}

// Confirmar reinicio
function confirmReset() {
    if (confirm('¿Estás seguro de que quieres reiniciar el juego?')) {
        resetGame();
    }
}

// Mostrar modal de ayuda
function showHelpModal() {
    helpModal.classList.remove('hidden');
    helpModal.classList.add('visible');
}

// Cerrar modal de ayuda
function closeHelpModal() {
    helpModal.classList.add('hidden');
    helpModal.classList.remove('visible');
}

// Sistema de temporizador del día - Corregido y mejorado
function startDayTimer() {
    if (dayTimer) clearInterval(dayTimer);
    
    dayTimer = setInterval(() => {
        if (!gamePaused && gameActive) {
            const gameState = window.marsGameLogic.getGameState();
            
            if (gameState.currentDayTime > 0) {
                gameState.currentDayTime--;
                updateTimeDisplay();
                
                // Verificar si el tiempo está cerca de acabarse
                if (gameState.currentDayTime === 30) {
                    // Alerta de 30 segundos restantes
                    showAlert("⚠️ ¡30 segundos restantes!");
                } else if (gameState.currentDayTime === 10) {
                    // Alerta de 10 segundos restantes
                    showAlert("⚠️ ¡10 segundos restantes!");
                }
            } else {
                // El tiempo se acabó, procesar fin del día
                clearInterval(dayTimer);
                endDay();
            }
        }
    }, 1000);
}

// Mostrar alerta temporal
function showAlert(message) {
    const alertElement = document.createElement('div');
    alertElement.className = 'game-alert';
    alertElement.textContent = message;
    document.body.appendChild(alertElement);
    
    // Añadir estilos para la alerta
    const alertStyles = document.createElement('style');
    alertStyles.textContent = `
        .game-alert {
            position: fixed;
            top: 20%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 152, 0, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: bold;
            font-size: 1.2rem;
            z-index: 10000;
            animation: alertAppear 0.3s, alertDisappear 0.3s 2.7s;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        
        @keyframes alertAppear {
            from { transform: translateX(-50%) scale(0.8); opacity: 0; }
            to { transform: translateX(-50%) scale(1); opacity: 1; }
        }
        
        @keyframes alertDisappear {
            from { transform: translateX(-50%) scale(1); opacity: 1; }
            to { transform: translateX(-50%) scale(0.8); opacity: 0; }
        }
    `;
    document.head.appendChild(alertStyles);
    
    // Eliminar la alerta después de 3 segundos
    setTimeout(() => {
        alertElement.remove();
    }, 3000);
}

function updateTimeDisplay() {
    const gameState = window.marsGameLogic.getGameState();
    const timeRemaining = gameState.currentDayTime;
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    timeText.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    const progress = ((gameState.timePerDay - timeRemaining) / gameState.timePerDay) * 100;
    timeProgress.style.width = `${progress}%`;
    
    // Cambiar color según el tiempo restante
    if (timeRemaining < 30) {
        timeProgress.style.background = '#f44336';
        timeText.style.color = '#f44336';
    } else if (timeRemaining < 60) {
        timeProgress.style.background = '#ff9800';
        timeText.style.color = '#ff9800';
    } else {
        timeProgress.style.background = 'linear-gradient(90deg, #4caf50, #ffeb3b, #ff9800, #f44336)';
        timeText.style.color = '#ffcc00';
    }
}

function endDay() {
    clearInterval(dayTimer);
    
    // Verificar que el tiempo realmente se acabó
    const gameState = window.marsGameLogic.getGameState();
    if (gameState.currentDayTime > 0) {
        console.warn("endDay fue llamado pero aún queda tiempo:", gameState.currentDayTime);
        return;
    }
    
    const result = window.marsGameLogic.processEndOfDay();
    
    // Resetear el estado del botón de poder especial para el nuevo día
    const powerButton = document.getElementById('special-power-btn');
    if (powerButton) {
        powerButton.classList.remove('disabled');
    }
    
    showEventModal(result);
    updateUI();
}

// Actualizar la UI con valores coherentes
function updateUI() {
    const gameState = window.marsGameLogic.getGameState();
    
    daysRemainingEl.textContent = gameState.daysRemaining;
    cargoAvailableEl.textContent = `${gameState.totalSlots - gameState.usedSlots}/${gameState.totalSlots} slots`;
    weightAvailableEl.textContent = `${(gameState.maxMass - gameState.totalMass).toFixed(2)}/${gameState.maxMass} kg`;
    suppliesCollectedEl.textContent = Object.values(gameState.inventory).reduce((sum, count) => sum + count, 0);
    challengesCompletedEl.textContent = gameState.challengesCompleted;
    
    // Actualizar inventario
    updateInventoryDisplay(gameState.inventory);
    
    // Animar cambios en las estadísticas
    [daysRemainingEl, cargoAvailableEl, weightAvailableEl, suppliesCollectedEl, challengesCompletedEl].forEach(el => {
        el.classList.add('updated');
        setTimeout(() => el.classList.remove('updated'), 500);
    });
}

// Actualizar display del inventario
function updateInventoryDisplay(inventory) {
    if (Object.keys(inventory).length === 0 || Object.values(inventory).every(count => count === 0)) {
        inventoryList.innerHTML = '<div class="inventory-item">🎒 Inventario vacío</div>';
    } else {
        // Añadir estilos CSS para las imágenes del inventario si no existen
        if (!document.getElementById('inventory-styles')) {
            const inventoryStyles = document.createElement('style');
            inventoryStyles.id = 'inventory-styles';
            inventoryStyles.textContent = `
                .inventory-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                
                .inventory-image-container {
                    width: 40px;
                    height: 40px;
                    min-width: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: rgba(0, 0, 0, 0.2);
                    border-radius: 6px;
                    overflow: hidden;
                }
                
                .inventory-image {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }
            `;
            document.head.appendChild(inventoryStyles);
        }
        
        inventoryList.innerHTML = '';
        Object.keys(inventory).forEach(itemName => {
            const count = inventory[itemName];
            if (count > 0) {
                const itemData = window.marsGameLogic.gameResources[itemName];
                const itemElement = document.createElement('div');
                itemElement.className = 'inventory-item';
                itemElement.setAttribute('data-category', itemData.category);
                
                const totalWeight = itemData.mass * count;
                const weightDisplay = totalWeight >= 1 ? 
                    `${totalWeight.toFixed(1)} kg` : 
                    `${(totalWeight * 1000).toFixed(0)} g`;
                
                itemElement.innerHTML = `
                    <div class="inventory-image-container">
                        <img src="${itemData.image}" alt="${itemName}" class="inventory-image">
                    </div>
                    <div class="inventory-details">
                        <div class="inventory-name">${itemName} x${count}</div>
                        <div class="inventory-volume">${itemData.slots * count} slots - ${weightDisplay} - ${itemData.category}</div>
                    </div>
                `;
                inventoryList.appendChild(itemElement);
            }
        });
    }
}

// FUNCIÓN MODIFICADA: Manejar tirada de dado con integración 3D
function handleDiceRoll() {
    if (!gameActive || !selectedCharacter || gamePaused) return;
    
    // Deshabilitar botón tradicional
    rollDiceBtn.classList.add('disabled');
    rollDiceBtn.classList.remove('pulsing');
    
    // Si el dado 3D está disponible, usarlo
    if (dice3D && !dice3D.getIsRolling()) {
        console.log('Usando dado 3D para el lanzamiento');
        dice3D.triggerRoll();
    } else {
        // Fallback al sistema tradicional si el dado 3D no está disponible
        console.log('Usando sistema de dado tradicional (fallback)');
        const diceRoll = Math.floor(Math.random() * 6) + 1;
        diceResult.textContent = `🎲 Dado: ${diceRoll}`;
        
        // Actualizar contador
        totalDiceRolls++;
        updateDiceCounter();
        
        // Animación del dado tradicional
        let rollAnimation = 0;
        const rollInterval = setInterval(() => {
            diceResult.textContent = `🎲 Dado: ${Math.floor(Math.random() * 6) + 1}`;
            rollAnimation++;
            if (rollAnimation >= 10) {
                clearInterval(rollInterval);
                diceResult.textContent = `🎲 Dado: ${diceRoll}`;
                setTimeout(() => {
                    movePlayer(diceRoll);
                }, 500);
            }
        }, 100);
    }
}

// Movimiento optimizado para PC
function movePlayer(steps) {
    if (steps <= 0) {
        checkCellEvent();
        return;
    }
    
    // Agregar clase de movimiento
    playerPiece.classList.add('moving');
    
    // Mover un paso
    setTimeout(() => {
        const gameState = window.marsGameLogic.getGameState();
        if (gameState.playerPosition < 99) {
            // Actualizar posición en el estado del juego
            window.marsGameLogic.updatePlayerPosition(gameState.playerPosition + 1);
            
            // Actualizar posición visual de la ficha
            updatePlayerPosition();
            
            // Continuar con el siguiente paso
            setTimeout(() => {
                movePlayer(steps - 1);
            }, 200);
        } else {
            // Llegó al final del tablero
            playerPiece.classList.remove('moving');
            checkCellEvent();
        }
    }, 200);
}

// Verificar evento de la casilla
function checkCellEvent() {
    playerPiece.classList.remove('moving');
    const gameState = window.marsGameLogic.getGameState();
    const result = window.marsGameLogic.processCellEvent(gameState.playerPosition);
    showEventModal(result);
    updateUI();
}

// Mostrar modal de evento
function showEventModal(eventResult) {
    eventTitle.innerHTML = eventResult.title;
    eventDescription.innerHTML = eventResult.description;
    eventActions.innerHTML = '';
    
    switch (eventResult.action) {
        case 'selectSupply':
            createSupplySelection(eventResult.supplies);
            break;
        case 'answerQuestion':
            createMathQuestion(eventResult.question);
            break;
        case 'answerMiniQuestion':
            createMiniMathQuestion(eventResult.question);
            break;
        case 'recoverItem':
            createItemRecovery(eventResult.lostItems);
            break;
        case 'movePlayer':
            createMovePlayerAction(eventResult);
            break;
        case 'endGame':
            createEndGameActions();
            break;
        case 'selectReward':
            createSupplySelection(eventResult.supplies);
            break;
        case 'tradeItems':
            createTradeItemsSelection(eventResult.availableItems);
            break;
        case 'continue':
        default:
            eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
            break;
    }
    
    showModal();
}

// Crear selección de suministros
function createSupplySelection(supplies) {
    // Primero, limpiar el contenedor de acciones
    eventActions.innerHTML = '';
    
    // Crear el contenedor de suministros
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'supply-options';
    
    // Añadir estilos CSS para controlar el tamaño de las imágenes y la disposición horizontal
    if (!document.getElementById('supply-selection-styles')) {
        const styleElement = document.createElement('style');
        styleElement.id = 'supply-selection-styles';
        styleElement.textContent = `
            .supply-options {
                display: flex;
                flex-direction: row;
                justify-content: space-around;
                flex-wrap: wrap;
                gap: 15px;
                margin-bottom: 20px;
                width: 100%;
            }
            
            .supply-option {
                flex: 1;
                min-width: 150px;
                max-width: 200px;
                padding: 15px;
                cursor: pointer;
                transition: all 0.3s ease;
            }
            
            .supply-image-container {
                width: 80px;
                height: 80px;
                margin: 0 auto 10px auto;
                display: flex;
                align-items: center;
                justify-content: center;
                overflow: hidden;
                border-radius: 8px;
                background-color: rgba(0, 0, 0, 0.1);
            }
            
            .supply-image {
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
            }
            
            .modal-actions {
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            
            .action-buttons {
                display: flex;
                justify-content: center;
                gap: 15px;
                margin-top: 15px;
            }
        `;
        document.head.appendChild(styleElement);
    }
    
    supplies.forEach((supply, index) => {
        const option = document.createElement('div');
        option.className = 'supply-option';
        
        if (!supply.canTake) {
            option.classList.add('disabled');
        }
        
        option.innerHTML = `
            <div class="supply-image-container">
                <img src="${supply.image}" alt="${supply.name}" class="supply-image">
            </div>
            <div class="supply-name">${supply.name}</div>
            <div class="supply-volume">${supply.slots} slots - ${supply.category}</div>
            <div class="supply-details">
                <div>⚖️ Peso: ${supply.mass >= 1 ? supply.mass.toFixed(1) + ' kg' : (supply.mass * 1000).toFixed(0) + ' g'}</div>
                <div>🥗 Nutrición: ${supply.nutrition}</div>
            </div>
            ${!supply.canTake ? '<div class="supply-unavailable">❌ Sin espacio</div>' : ''}
        `;
        
        if (supply.canTake) {
            option.addEventListener('click', () => selectSupply(supply.name, index));
        }
        
        optionsDiv.appendChild(option);
    });
    
    // Añadir las opciones de suministros primero
    eventActions.appendChild(optionsDiv);
    
    // Añadir un botón de cancelar debajo
    const cancelButton = document.createElement('div');
    cancelButton.className = 'action-buttons';
    cancelButton.innerHTML = '<button class="btn" onclick="closeModal()">Cancelar</button>';
    eventActions.appendChild(cancelButton);
}

// Seleccionar suministro
function selectSupply(itemName, index) {
    const result = window.marsGameLogic.addItem(itemName);
    
    if (result.success) {
        eventDescription.innerHTML = `
            <p>✅ ¡Has recolectado <strong>${itemName}</strong>!</p>
            <p>Espacios restantes: ${window.marsGameLogic.getGameState().totalSlots - window.marsGameLogic.getGameState().usedSlots}</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    } else if (result.reason === "full") {
        // Inventario lleno, ofrecer desechar un elemento
        eventDescription.innerHTML = `
            <p>❌ No tienes suficiente espacio para <strong>${itemName}</strong>.</p>
            <p>¿Deseas desechar un elemento al azar para hacer espacio?</p>
        `;
        
        const buttonsContainer = document.createElement('div');
        buttonsContainer.className = 'action-buttons';
        buttonsContainer.innerHTML = `
            <button class="btn" onclick="discardAndAddItem('${itemName}')">Desechar y agregar</button>
            <button class="btn" onclick="closeModal()">Cancelar</button>
        `;
        eventActions.innerHTML = '';
        eventActions.appendChild(buttonsContainer);
    } else {
        eventDescription.innerHTML = `
            <p>❌ No tienes suficiente espacio para <strong>${itemName}</strong>.</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    }
    
    updateUI();
}

// Desechar un elemento aleatorio y agregar el nuevo
function discardAndAddItem(itemName) {
    // Primero desechar un elemento aleatorio
    const discardResult = window.marsGameLogic.discardRandomItem();
    
    if (discardResult.success) {
        // Ahora intentar agregar el nuevo elemento
        const addResult = window.marsGameLogic.addItem(itemName);
        
        if (addResult.success) {
            eventDescription.innerHTML = `
                <p>🔄 Has desechado <strong>${discardResult.item}</strong> para hacer espacio.</p>
                <p>✅ Has recolectado <strong>${itemName}</strong>!</p>
                <p>Espacios restantes: ${window.marsGameLogic.getGameState().totalSlots - window.marsGameLogic.getGameState().usedSlots}</p>
            `;
        } else {
            eventDescription.innerHTML = `
                <p>🔄 Has desechado <strong>${discardResult.item}</strong> para hacer espacio.</p>
                <p>❌ Aún así, no hay suficiente espacio para <strong>${itemName}</strong>.</p>
            `;
        }
    } else {
        eventDescription.innerHTML = `
            <p>❌ Error: ${discardResult.message}</p>
        `;
    }
    
    eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    updateUI();
}

// Activar poder especial del personaje
function activateSpecialPower() {
    const result = window.marsGameLogic.activateSpecialPower();
    
    if (result.success) {
        // Deshabilitar el botón después de usar el poder
        document.getElementById('special-power-btn').classList.add('disabled');
        
        eventDescription.innerHTML = `
            <p>✨ <strong>${result.powerName}</strong> activado!</p>
            <p>${result.message}</p>
        `;
        
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
        
        // Si el poder requiere actualización de la posición del jugador
        if (result.requiresUpdate) {
            updatePlayerPosition();
            setTimeout(() => {
                checkCellEvent();
            }, 2000);
        }
    } else {
        eventDescription.innerHTML = `
            <p>❌ No se pudo activar el poder especial: ${result.message}</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    }
    
    showEventModal({
        title: "🌟 Poder Especial",
        description: eventDescription.innerHTML,
        action: "continue"
    });
    
    updateUI();
}

// Activar botón de poder especial
function activateSpecialPowerButton() {
    // Verificar si el botón ya existe
    let powerButton = document.getElementById('special-power-btn');
    
    if (!powerButton) {
        // Crear el botón de poder especial
        powerButton = document.createElement('button');
        powerButton.id = 'special-power-btn';
        powerButton.className = 'control-btn special-power';
        
        // Obtener información del poder
        const character = window.GAME_DATA.CHARACTERS[selectedCharacter];
        if (character && character.power) {
            powerButton.innerHTML = `✨ ${character.power.name}`;
            powerButton.title = character.power.description;
            
            // Añadir el botón a los controles
            const gameControls = document.querySelector('.game-controls');
            if (gameControls) {
                gameControls.appendChild(powerButton);
                
                // Añadir evento click
                powerButton.addEventListener('click', () => {
                    if (!gamePaused && gameActive && !window.marsGameLogic.gameState.specialPowerUsed) {
                        activateSpecialPower();
                    }
                });
            }
        }
    } else {
        // Actualizar el botón si ya existe
        const character = window.GAME_DATA.CHARACTERS[selectedCharacter];
        if (character && character.power) {
            powerButton.innerHTML = `✨ ${character.power.name}`;
            powerButton.title = character.power.description;
            powerButton.classList.remove('disabled');
        }
    }
    
    // Añadir estilos para el botón
    const powerStyles = document.createElement('style');
    powerStyles.textContent = `
        .special-power {
            background: linear-gradient(135deg, #9c27b0, #673ab7);
            color: white;
            animation: powerGlow 2s infinite alternate;
        }
        
        @keyframes powerGlow {
            from { box-shadow: 0 0 5px rgba(156, 39, 176, 0.5); }
            to { box-shadow: 0 0 15px rgba(156, 39, 176, 0.8); }
        }
        
        .special-power:hover {
            background: linear-gradient(135deg, #8e24aa, #5e35b1);
        }
    `;
    document.head.appendChild(powerStyles);
}

// Crear pregunta matemática
function createMathQuestion(question) {
    eventDescription.innerHTML += `
        <div class="question">${question.question}</div>
        <input type="number" step="any" class="answer-input" id="answer-input" placeholder="Tu respuesta">
    `;
    
    // Limpiar y crear nuevo contenedor de botones
    eventActions.innerHTML = '';
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'action-buttons';
    buttonsContainer.innerHTML = `
        <button class="btn" onclick="checkMathAnswer(${question.answer}, ${question.timeBonus})">Verificar respuesta</button>
    `;
    eventActions.appendChild(buttonsContainer);
    
    setTimeout(() => {
        document.getElementById('answer-input').focus();
    }, 100);
}

// Crear mini pregunta matemática
function createMiniMathQuestion(question) {
    eventDescription.innerHTML += `
        <div class="question">${question.question}</div>
        <input type="number" step="any" class="answer-input" id="mini-answer-input" placeholder="Tu respuesta">
    `;
    
    // Limpiar y crear nuevo contenedor de botones
    eventActions.innerHTML = '';
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'action-buttons';
    buttonsContainer.innerHTML = `
        <button class="btn" onclick="checkMiniMathAnswer(${question.answer}, ${question.timeBonus})">Responder</button>
        <button class="btn" onclick="skipMiniQuestion()">Omitir</button>
    `;
    eventActions.appendChild(buttonsContainer);
    
    setTimeout(() => {
        document.getElementById('mini-answer-input').focus();
    }, 100);
}

// Verificar respuesta matemática - conectada con el sistema de lógica
function checkMathAnswer(correctAnswer, timeBonus) {
    const answerInput = document.getElementById('answer-input');
    const userAnswer = parseFloat(answerInput.value);
    
    const isCorrect = Math.abs(userAnswer - correctAnswer) < 0.01;
    const result = window.marsGameLogic.processMathAnswer(isCorrect, timeBonus);
    
    // Si la respuesta es incorrecta, actualizar la posición del jugador
    if (!isCorrect) {
        const gameState = window.marsGameLogic.getGameState();
        const newPosition = Math.max(0, gameState.playerPosition - 1);
        window.marsGameLogic.updatePlayerPosition(newPosition);
        updatePlayerPosition();
    }
    
    showEventModal(result);
    updateUI();
}

// Verificar mini respuesta matemática
function checkMiniMathAnswer(correctAnswer, timeBonus) {
    const answerInput = document.getElementById('mini-answer-input');
    const userAnswer = parseFloat(answerInput.value);
    const gameState = window.marsGameLogic.getGameState();
    
    if (Math.abs(userAnswer - correctAnswer) < 0.01) {
        // Respuesta correcta: ganamos tiempo y sumamos estadísticas
        gameState.currentDayTime = Math.min(gameState.timePerDay, gameState.currentDayTime + timeBonus);
        gameState.totalCorrectAnswers++;
        gameState.correctAnswersStreak++;
        
        // Generar 3 suministros aleatorios para elegir
        const rewardSupplies = window.marsGameLogic.getRandomSupplies(3);
        const suppliesWithCapacity = rewardSupplies.map(supply => ({
            ...supply,
            canTake: window.marsGameLogic.canAddItem(supply.name)
        }));
        
        // Mostrar modal con la selección de suministros
        eventDescription.innerHTML = `
            <div style="color: #4caf50; margin-top: 15px; font-weight: bold; text-align: center;">
                ✅ ¡Correcto! +${timeBonus} segundos
            </div>
            <p>🎁 Como recompensa, elige un suministro:</p>
            <p>💼 Capacidad disponible:</p>
            <p>📦 Slots: ${gameState.totalSlots - gameState.usedSlots}/${gameState.totalSlots}</p>
            <p>⚖️ Peso: ${(gameState.maxMass - gameState.totalMass).toFixed(2)}/${gameState.maxMass} kg</p>
        `;
        
        // Crear opciones de suministros (usando la nueva función que ya posiciona correctamente)
        createSupplySelection(suppliesWithCapacity);
    } else {
        // Respuesta incorrecta: retrocedemos 1 casilla
        gameState.totalWrongAnswers++;
        gameState.correctAnswersStreak = 0;
        
        // Retroceder una casilla
        const newPosition = Math.max(0, gameState.playerPosition - 1);
        window.marsGameLogic.updatePlayerPosition(newPosition);
        updatePlayerPosition();
        
        eventDescription.innerHTML += `
            <div style="color: #f44336; margin-top: 15px; font-weight: bold; text-align: center;">
                ❌ Respuesta incorrecta: retrocedes 1 casilla
            </div>
        `;
        
        // Limpiar y añadir solo un botón de continuar
        eventActions.innerHTML = '';
        const continueButton = document.createElement('div');
        continueButton.className = 'action-buttons';
        continueButton.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
        eventActions.appendChild(continueButton);
        
        // Procesamos el evento de la nueva casilla después de retroceder
        setTimeout(() => {
            closeModal();
            checkCellEvent();
        }, 2000);
    }
    
    updateUI();
}

// Omitir mini pregunta
function skipMiniQuestion() {
    const gameState = window.marsGameLogic.getGameState();
    gameState.correctAnswersStreak = 0;
    
    eventDescription.innerHTML += `
        <div style="color: #ff9800; margin-top: 15px; font-weight: bold; text-align: center;">
            ⏭️ Pregunta omitida
        </div>
    `;
    
    eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
}

// Crear recuperación de items
function createItemRecovery(lostItems) {
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'supply-options';
    
    // Asegurar que los estilos estén aplicados
    if (!document.getElementById('recovery-styles')) {
        const recoveryStyles = document.createElement('style');
        recoveryStyles.id = 'recovery-styles';
        recoveryStyles.textContent = `
            .recovery-image-container {
                width: 60px;
                height: 60px;
                margin: 0 auto 10px auto;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: rgba(0, 0, 0, 0.2);
                border-radius: 8px;
                overflow: hidden;
            }
            
            .recovery-image {
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
            }
        `;
        document.head.appendChild(recoveryStyles);
    }
    
    lostItems.forEach((item, index) => {
        const option = document.createElement('div');
        option.className = 'supply-option';
        
        const weightDisplay = item.mass >= 1 ? 
            `${item.mass.toFixed(1)} kg` : 
            `${(item.mass * 1000).toFixed(0)} g`;
        
        // Obtener la imagen del item desde gameResources
        const itemImage = window.marsGameLogic.gameResources[item.name]?.image || '';
        
        option.innerHTML = `
            <div class="recovery-image-container">
                <img src="${itemImage}" alt="${item.name}" class="recovery-image">
            </div>
            <div class="supply-name">${item.name}</div>
            <div class="supply-volume">${item.slots} slots - ${weightDisplay}</div>
            ${item.volume > 0 ? `<div class="supply-details">📏 Volumen: ${item.volume} L</div>` : ''}
        `;
        
        option.addEventListener('click', () => recoverItem(item.name));
        optionsDiv.appendChild(option);
    });
    
    eventActions.appendChild(optionsDiv);
}

// Recuperar item
function recoverItem(itemName) {
    const success = window.marsGameLogic.recoverLostItem(itemName);
    
    if (success) {
        eventDescription.innerHTML = `
            <p>✅ Has recuperado <strong>${itemName}</strong> de tu kit de emergencia.</p>
        `;
    } else {
        eventDescription.innerHTML = `
            <p>❌ No tienes espacio para recuperar <strong>${itemName}</strong>.</p>
        `;
    }
    
    eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    updateUI();
}

// Crear selección de intercambio de items
function createTradeItemsSelection(items) {
    if (items.length < 2) {
        eventDescription.innerHTML += `
            <p>❌ Necesitas al menos 2 tipos diferentes de items para realizar un intercambio.</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
        return;
    }
    
    eventDescription.innerHTML += `
        <p>Selecciona el primer item para intercambiar:</p>
        <select id="item1-select" class="item-select">
            ${items.map(item => `<option value="${item.name}">${item.name} (x${item.count})</option>`).join('')}
        </select>
        
        <p>Selecciona el segundo item para intercambiar:</p>
        <select id="item2-select" class="item-select">
            ${items.map(item => `<option value="${item.name}">${item.name} (x${item.count})</option>`).join('')}
        </select>
    `;
    
    eventActions.innerHTML = `
        <button class="btn" onclick="executeItemTrade()">Intercambiar</button>
        <button class="btn" onclick="closeModal()">Cancelar</button>
    `;
}

// Ejecutar intercambio de items
function executeItemTrade() {
    const item1 = document.getElementById('item1-select').value;
    const item2 = document.getElementById('item2-select').value;
    
    if (item1 === item2) {
        alert('Debes seleccionar dos items diferentes para intercambiar.');
        return;
    }
    
    const result = window.marsGameLogic.processItemTrade(item1, item2);
    
    if (result.success) {
        eventDescription.innerHTML = `
            <p>✅ ¡Intercambio exitoso!</p>
            <p>Has intercambiado <strong>${item1}</strong> y <strong>${item2}</strong> por <strong>${result.receivedItem}</strong>.</p>
        `;
    } else {
        eventDescription.innerHTML = `
            <p>❌ Error en el intercambio: ${result.message}</p>
        `;
    }
    
    eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    updateUI();
}

// Crear acción de movimiento
function createMovePlayerAction(eventResult) {
    const gameState = window.marsGameLogic.getGameState();
    let newPosition;
    
    if (eventResult.type === 'move_forward') {
        newPosition = Math.min(99, gameState.playerPosition + eventResult.steps);
    } else {
        newPosition = Math.max(0, gameState.playerPosition - eventResult.steps);
    }
    
    window.marsGameLogic.updatePlayerPosition(newPosition);
    updatePlayerPosition();
    
    // Si el movimiento es por respuesta incorrecta, verificar evento de la nueva casilla
    if (eventResult.action === "movePlayer" && eventResult.type === "move_backward" && eventResult.steps === 1) {
        setTimeout(() => {
            checkCellEvent();
        }, 1000); // Esperar 1 segundo antes de procesar el evento de la nueva casilla
    } else {
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    }
}

// Crear acciones de fin de juego
function createEndGameActions() {
    eventActions.innerHTML = '<button class="btn" onclick="resetGame()">🔄 Jugar de nuevo</button>';
}

// Mostrar modal
function showModal() {
    eventModal.classList.remove('hidden');
    eventModal.classList.add('visible');
}

// Cerrar modal
function closeModal() {
    eventModal.classList.add('hidden');
    eventModal.classList.remove('visible');
    
    const gameState = window.marsGameLogic.getGameState();
    
    if (gameState.daysRemaining <= 0 || gameState.playerPosition === 99 || gameState.gameEnded) {
        // El juego ha terminado, no reactivar el botón
        return;
    } else {
        rollDiceBtn.classList.remove('disabled');
        rollDiceBtn.classList.add('pulsing');
    }
}

// FUNCIÓN CORREGIDA: Reiniciar juego
function resetGame() {
    gameActive = false;
    gamePaused = false;
    gameStarted = false;
    
    if (dayTimer) clearInterval(dayTimer);
    
    // Resetear estado del juego
    window.marsGameLogic.resetGame();
    
    // Resetear contador de dados
    totalDiceRolls = 0;
    updateDiceCounter();
    
    // Resetear botones
    startGameBtn.classList.add('hidden');
    startGameBtn.classList.remove('important-glow');
    pauseBtn.classList.add('disabled');
    pauseBtn.innerHTML = '⏸️ Pausa';
    pauseBtn.style.background = 'linear-gradient(135deg, #ff9800, #f57c00)';
    
    // ✅ Limpiar información del personaje seleccionado
    const characterInfo = document.getElementById('selected-character-info');
    if (characterInfo) {
        characterInfo.classList.add('hidden');
    }
    clearPreviousCharacterInfo();
    
    // Resetear selección de personaje
    selectedCharacter = null;
    playerPiece.style.backgroundImage = '';
    playerPiece.style.display = 'none';
    rollDiceBtn.classList.add('disabled');
    rollDiceBtn.classList.remove('pulsing');
    diceResult.textContent = '';
    
    // Resetear barra de tiempo
    timeProgress.style.width = '0%';
    timeText.textContent = '3:00';
    timeText.style.color = '#ffcc00';
    
    // Deshabilitar tablero
    document.getElementById('game-board').classList.add('disabled');
    document.getElementById('game-board').classList.remove('enabled');
    
    // Eliminar botón de poder especial si existe
    const powerButton = document.getElementById('special-power-btn');
    if (powerButton) {
        powerButton.remove();
    }
    
    // Deshabilitar dado 3D
    if (dice3D) {
        dice3D.setEnabled(false);
    }
    
    updatePlayerPosition();
    updateUI();
    closeModal();
    
    // Mostrar modal de selección de personajes
    showCharacterModal();
    
    // Reaplicar colores al tablero
    setTimeout(() => {
        if (typeof window.applyBoardColors === 'function') {
            window.applyBoardColors();
        }
    }, 100);
}

// Crear partículas de fondo para el modal
function createModalParticles() {
    const modalContent = document.querySelector('.character-modal');
    if (!modalContent) return;
    
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'modal-particles';
    modalContent.appendChild(particlesContainer);
    
    // Crear partículas
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.width = particle.style.height = Math.random() * 4 + 2 + 'px';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 4 + 4) + 's';
        particlesContainer.appendChild(particle);
    }
}


// Event listeners simplificados
window.addEventListener('DOMContentLoaded', () => {
    initGame();
    createModalParticles();
});

// Recalcular posición en resize
window.addEventListener('resize', () => {
    if (selectedCharacter && gameStarted) {
        setTimeout(updatePlayerPosition, 100);
    }
});

// Prevenir cierre accidental del modal con ESC si no hay personaje seleccionado
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !selectedCharacter && characterModal.classList.contains('visible')) {
        e.preventDefault();
        alert('Debes seleccionar un personaje para continuar');
    }
});
// =================================================================
// FUNCIONES PARA AGREGAR AL FINAL DE game.js
// =================================================================

// Funciones de control de audio para la UI
function toggleMute() {
    if (window.audioManager) {
        const isMuted = window.audioManager.toggleMute();
        console.log(isMuted ? 'Audio silenciado' : 'Audio activado');
    }
}

function setMusicVolume(value) {
    if (window.audioManager) {
        const volume = value / 100;
        window.audioManager.setMusicVolume(volume);
        document.getElementById('music-value').textContent = value + '%';
    }
}

function setEffectsVolume(value) {
    if (window.audioManager) {
        const volume = value / 100;
        window.audioManager.setEffectsVolume(volume);
        document.getElementById('effects-value').textContent = value + '%';
    }
}

// =================================================================
// MODIFICACIONES A FUNCIONES EXISTENTES EN game.js
// =================================================================

// 1. MODIFICAR: onDice3DRollComplete (cuando el dado termina)
function onDice3DRollComplete(result) {
    console.log(`Dado 3D completado con resultado: ${result}`);
    
    // 🎵 NUEVO: Reproducir sonido de dado completado
    if (window.audioManager) {
        window.audioManager.onDiceComplete();
    }
    
    // Actualizar contador de lanzamientos
    totalDiceRolls++;
    updateDiceCounter();
    
    // Mostrar resultado en la interfaz
    diceResult.textContent = `🎲 Dado 3D: ${result}`;
    diceResult.classList.add('dice3d-highlight');
    
    // Remover highlight después de un momento
    setTimeout(() => {
        diceResult.classList.remove('dice3d-highlight');
    }, 1000);
    
    // Procesar movimiento del jugador
    setTimeout(() => {
        movePlayer(result);
    }, 500);
}

// 2. MODIFICAR: handleDiceRoll (cuando se activa el dado)
function handleDiceRoll() {
    if (!gameActive || !selectedCharacter || gamePaused) return;
    
    // 🎵 NUEVO: Reproducir sonido de lanzamiento
    if (window.audioManager) {
        window.audioManager.onDiceRoll();
    }
    
    // Deshabilitar botón tradicional
    rollDiceBtn.classList.add('disabled');
    rollDiceBtn.classList.remove('pulsing');
    
    // Si el dado 3D está disponible, usarlo
    if (dice3D && !dice3D.getIsRolling()) {
        console.log('Usando dado 3D para el lanzamiento');
        dice3D.triggerRoll();
    } else {
        // Fallback al sistema tradicional
        console.log('Usando sistema de dado tradicional (fallback)');
        const diceRoll = Math.floor(Math.random() * 6) + 1;
        diceResult.textContent = `🎲 Dado: ${diceRoll}`;
        
        // 🎵 NUEVO: Reproducir sonido completado para fallback
        if (window.audioManager) {
            setTimeout(() => window.audioManager.onDiceComplete(), 1000);
        }
        
        // Actualizar contador
        totalDiceRolls++;
        updateDiceCounter();
        
        // Animación del dado tradicional
        let rollAnimation = 0;
        const rollInterval = setInterval(() => {
            diceResult.textContent = `🎲 Dado: ${Math.floor(Math.random() * 6) + 1}`;
            rollAnimation++;
            if (rollAnimation >= 10) {
                clearInterval(rollInterval);
                diceResult.textContent = `🎲 Dado: ${diceRoll}`;
                setTimeout(() => {
                    movePlayer(diceRoll);
                }, 500);
            }
        }, 100);
    }
}

// 3. MODIFICAR: selectSupply (cuando se recolecta un item)
function selectSupply(itemName, index) {
    const result = window.marsGameLogic.addItem(itemName);
    
    if (result.success) {
        // 🎵 NUEVO: Reproducir sonido de recolección
        if (window.audioManager) {
            window.audioManager.onCollectItem();
        }
        
        eventDescription.innerHTML = `
            <p>✅ ¡Has recolectado <strong>${itemName}</strong>!</p>
            <p>Espacios restantes: ${window.marsGameLogic.getGameState().totalSlots - window.marsGameLogic.getGameState().usedSlots}</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    } else if (result.reason === "full") {
        // Inventario lleno, ofrecer desechar un elemento
        eventDescription.innerHTML = `
            <p>❌ No tienes suficiente espacio para <strong>${itemName}</strong>.</p>
            <p>¿Deseas desechar un elemento al azar para hacer espacio?</p>
        `;
        
        const buttonsContainer = document.createElement('div');
        buttonsContainer.className = 'action-buttons';
        buttonsContainer.innerHTML = `
            <button class="btn" onclick="discardAndAddItem('${itemName}')">Desechar y agregar</button>
            <button class="btn" onclick="closeModal()">Cancelar</button>
        `;
        eventActions.innerHTML = '';
        eventActions.appendChild(buttonsContainer);
    } else {
        eventDescription.innerHTML = `
            <p>❌ No tienes suficiente espacio para <strong>${itemName}</strong>.</p>
        `;
        eventActions.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
    }
    
    updateUI();
}

// 4. MODIFICAR: checkMiniMathAnswer (respuestas correctas/incorrectas)
function checkMiniMathAnswer(correctAnswer, timeBonus) {
    const answerInput = document.getElementById('mini-answer-input');
    const userAnswer = parseFloat(answerInput.value);
    const gameState = window.marsGameLogic.getGameState();
    
    // Validar que se haya ingresado una respuesta
    if (isNaN(userAnswer) || answerInput.value.trim() === '') {
        // Si no hay respuesta, mostrar advertencia y no permitir continuar
        eventDescription.innerHTML += `
            <div style="color: #ff9800; margin-top: 15px; font-weight: bold; text-align: center; padding: 10px; background: rgba(255, 152, 0, 0.2); border-radius: 8px;">
                ⚠️ Debes ingresar una respuesta numérica para continuar
            </div>
        `;
        
        // Enfocar el input nuevamente
        setTimeout(() => {
            answerInput.focus();
            answerInput.select();
        }, 100);
        
        return;
    }
    
    if (Math.abs(userAnswer - correctAnswer) < 0.01) {
        // 🎵 NUEVO: Reproducir sonido de respuesta correcta
        if (window.audioManager) {
            window.audioManager.onCorrectAnswer();
        }
        
        // Respuesta correcta: ganamos tiempo y sumamos estadísticas
        gameState.currentDayTime = Math.min(gameState.timePerDay, gameState.currentDayTime + timeBonus);
        gameState.totalCorrectAnswers++;
        gameState.correctAnswersStreak++;
        
        // Generar 3 suministros aleatorios para elegir
        const rewardSupplies = window.marsGameLogic.getRandomSupplies(3);
        const suppliesWithCapacity = rewardSupplies.map(supply => ({
            ...supply,
            canTake: window.marsGameLogic.canAddItem(supply.name)
        }));
        
        // Mostrar modal con la selección de suministros
        eventDescription.innerHTML = `
            <div style="color: #4caf50; margin-top: 15px; font-weight: bold; text-align: center;">
                ✅ ¡Correcto! +${timeBonus} segundos
            </div>
            <p>🎁 Como recompensa, elige un suministro:</p>
            <p>💼 Capacidad disponible:</p>
            <p>📦 Slots: ${gameState.totalSlots - gameState.usedSlots}/${gameState.totalSlots}</p>
            <p>⚖️ Peso: ${(gameState.maxMass - gameState.totalMass).toFixed(2)}/${gameState.maxMass} kg</p>
        `;
        
        // Crear opciones de suministros
        createSupplySelection(suppliesWithCapacity);
    } else {
        // 🎵 NUEVO: Reproducir sonido de respuesta incorrecta
        if (window.audioManager) {
            window.audioManager.onWrongAnswer();
        }
        
        // Respuesta incorrecta: retrocedemos 1 casilla
        gameState.totalWrongAnswers++;
        gameState.correctAnswersStreak = 0;
        
        // Retroceder una casilla
        const newPosition = Math.max(0, gameState.playerPosition - 1);
        window.marsGameLogic.updatePlayerPosition(newPosition);
        updatePlayerPosition();
        
        eventDescription.innerHTML += `
            <div style="color: #f44336; margin-top: 15px; font-weight: bold; text-align: center;">
                ❌ Respuesta incorrecta: retrocedes 1 casilla
            </div>
        `;
        
        // Limpiar y añadir solo un botón de continuar
        eventActions.innerHTML = '';
        const continueButton = document.createElement('div');
        continueButton.className = 'action-buttons';
        continueButton.innerHTML = '<button class="btn" onclick="closeModal()">Continuar</button>';
        eventActions.appendChild(continueButton);
        
        // Procesamos el evento de la nueva casilla después de retroceder
        setTimeout(() => {
            closeModal();
            checkCellEvent();
        }, 2000);
    }
    
    updateUI();
}

// 5. MODIFICAR: startGame (iniciar música de fondo)
function startGame() {
    if (!selectedCharacter) {
        alert('Por favor selecciona un personaje primero');
        return;
    }
    
    gameActive = true;
    gamePaused = false;
    gameStarted = true;
    
    // 🎵 NUEVO: Iniciar música de fondo
    if (window.audioManager) {
        window.audioManager.playBackgroundMusic();
    }
    
    // Actualizar botones (sin rollDiceBtn)
    startGameBtn.classList.add('hidden');
    startGameBtn.classList.remove('important-glow');
    pauseBtn.classList.remove('disabled');
    
    // Habilitar el dado 3D
    if (dice3D) {
        dice3D.setEnabled(true);
    }
    
    // Resetear el estado del juego y establecer el personaje activo
    window.marsGameLogic.resetGame();
    window.marsGameLogic.gameState.activeCharacter = selectedCharacter;
    
    // Activar botón de poder especial
    activateSpecialPowerButton();
    
    updateUI();
    startDayTimer();
    
    // Mostrar mensaje de inicio
    showTransitionOverlay("¡Misión iniciada!");
    setTimeout(hideTransitionOverlay, 2000);
}

// 6. MODIFICAR: showAlert (advertencias de tiempo)
function showAlert(message) {
    // 🎵 NUEVO: Reproducir sonido de advertencia
    if (window.audioManager) {
        window.audioManager.onTimeWarning();
    }
    
    const alertElement = document.createElement('div');
    alertElement.className = 'game-alert';
    alertElement.textContent = message;
    document.body.appendChild(alertElement);
    
    // Añadir estilos para la alerta (resto del código igual)
    const alertStyles = document.createElement('style');
    alertStyles.textContent = `
        .game-alert {
            position: fixed;
            top: 20%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 152, 0, 0.9);
            color: white;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: bold;
            font-size: 1.2rem;
            z-index: 10000;
            animation: alertAppear 0.3s, alertDisappear 0.3s 2.7s;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        
        @keyframes alertAppear {
            from { transform: translateX(-50%) scale(0.8); opacity: 0; }
            to { transform: translateX(-50%) scale(1); opacity: 1; }
        }
        
        @keyframes alertDisappear {
            from { transform: translateX(-50%) scale(1); opacity: 1; }
            to { transform: translateX(-50%) scale(0.8); opacity: 0; }
        }
    `;
    document.head.appendChild(alertStyles);
    
    // Eliminar la alerta después de 3 segundos
    setTimeout(() => {
        alertElement.remove();
    }, 3000);
}




// 🆕 1. SONIDOS PARA BOTONES - Agregar eventos a todos los botones
function addButtonSoundEffects() {
    // Obtener todos los botones del juego
    const buttons = document.querySelectorAll('button, .btn, .control-btn, .character-card');
    
    buttons.forEach(button => {
        // Sonido de hover
        button.addEventListener('mouseenter', () => {
            if (window.audioManager && window.audioManager.isInitialized) {
                window.audioManager.onButtonHover();
            }
        });
        
        // Sonido de click
        button.addEventListener('click', () => {
            if (window.audioManager && window.audioManager.isInitialized) {
                window.audioManager.onButtonPress();
            }
        });
    });
    
    console.log(`🔊 Efectos de sonido agregados a ${buttons.length} botones`);
}

// 🆕 2. SONIDOS PARA INPUTS - Sonido al escribir
function addInputSoundEffects() {
    // Agregar eventos a todos los inputs de texto
    const inputs = document.querySelectorAll('input[type="text"], input[type="number"], textarea');
    
    inputs.forEach(input => {
        input.addEventListener('keydown', (e) => {
            if (window.audioManager && window.audioManager.isInitialized) {
                // Solo reproducir sonido para teclas de escritura, no para teclas especiales
                if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
                    window.audioManager.onKeyPress();
                }
            }
        });
    });
    
    // También agregar a inputs que se crean dinámicamente
    document.addEventListener('keydown', (e) => {
        if (e.target.matches('input[type="text"], input[type="number"], textarea, .answer-input')) {
            if (window.audioManager && window.audioManager.isInitialized) {
                if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
                    window.audioManager.onKeyPress();
                }
            }
        }
    });
    
    console.log('🔊 Efectos de sonido agregados a inputs de texto');
}
document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que el juego esté completamente cargado
    setTimeout(() => {
        if (typeof addButtonSoundEffects === 'function') {
            addButtonSoundEffects();
        }
        if (typeof addInputSoundEffects === 'function') {
            addInputSoundEffects();
        }
    }, 2000);
});

// Re-aplicar efectos de sonido cuando se crean elementos dinámicamente
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) { // Element node
                // Si se agregó un botón
                if (node.matches && node.matches('button, .btn, .control-btn')) {
                    // Agregar eventos de sonido
                    node.addEventListener('mouseenter', () => {
                        if (window.audioManager && window.audioManager.isInitialized) {
                            window.audioManager.onButtonHover();
                        }
                    });
                    
                    node.addEventListener('click', () => {
                        if (window.audioManager && window.audioManager.isInitialized) {
                            window.audioManager.onButtonPress();
                        }
                    });
                }
                
                // Si se agregó un input
                if (node.matches && node.matches('input[type="text"], input[type="number"], textarea, .answer-input')) {
                    node.addEventListener('keydown', (e) => {
                        if (window.audioManager && window.audioManager.isInitialized) {
                            if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
                                window.audioManager.onKeyPress();
                            }
                        }
                    });
                }
                
                // Buscar botones e inputs dentro del nodo agregado
                const buttons = node.querySelectorAll && node.querySelectorAll('button, .btn, .control-btn');
                const inputs = node.querySelectorAll && node.querySelectorAll('input[type="text"], input[type="number"], textarea, .answer-input');
                
                if (buttons) {
                    buttons.forEach(button => {
                        button.addEventListener('mouseenter', () => {
                            if (window.audioManager && window.audioManager.isInitialized) {
                                window.audioManager.onButtonHover();
                            }
                        });
                        
                        button.addEventListener('click', () => {
                            if (window.audioManager && window.audioManager.isInitialized) {
                                window.audioManager.onButtonPress();
                            }
                        });
                    });
                }
                
                if (inputs) {
                    inputs.forEach(input => {
                        input.addEventListener('keydown', (e) => {
                            if (window.audioManager && window.audioManager.isInitialized) {
                                if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
                                    window.audioManager.onKeyPress();
                                }
                            }
                        });
                    });
                }
            }
        });
    });
});

// Observar cambios en el DOM
observer.observe(document.body, {
    childList: true,
    subtree: true
});

console.log('🎵 Sistema de audio mejorado con efectos adicionales cargado');
// =================================================================
// HACER DISPONIBLES LAS FUNCIONES GLOBALMENTE
// =================================================================

// Hacer funciones accesibles globalmente
window.toggleMute = toggleMute;
window.setMusicVolume = setMusicVolume;
window.setEffectsVolume = setEffectsVolume;
window.addButtonSoundEffects = addButtonSoundEffects;
window.addInputSoundEffects = addInputSoundEffects;
window.closeModal = closeModal;
window.closeHelpModal = closeHelpModal;
window.checkMathAnswer = checkMathAnswer;
window.checkMiniMathAnswer = checkMiniMathAnswer;
window.skipMiniQuestion = skipMiniQuestion;
window.resetGame = resetGame;
window.selectSupply = selectSupply;
window.recoverItem = recoverItem;
window.showCharacterModal = showCharacterModal;
window.executeItemTrade = executeItemTrade;
window.discardAndAddItem = discardAndAddItem;
window.activateSpecialPower = activateSpecialPower;
window.clearPreviousCharacterInfo = clearPreviousCharacterInfo;