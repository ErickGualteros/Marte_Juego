// dice3D.js - Módulo independiente para el dado 3D integrado al juego

class Dice3D {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.dice = null;
        this.isRolling = false;
        this.onRollComplete = null;
        this.lastResult = null;
        
        // Definir las transformaciones para cada cara del dado
        this.faces = [
            { x: 0, y: 0, z: 0 },      // Cara 1 (Frente)
            { x: 0, y: 180, z: 0 },    // Cara 2 (Atrás)
            { x: -90, y: 0, z: 0 },    // Cara 3 (Arriba)
            { x: 90, y: 0, z: 0 },     // Cara 4 (Abajo)
            { x: 0, y: -90, z: 0 },    // Cara 5 (Izquierda)
            { x: 0, y: 90, z: 0 }      // Cara 6 (Derecha)
        ];
        
        this.init();
    }

    init() {
        if (!this.container) {
            console.error('Container para dado 3D no encontrado');
            return;
        }
        
        this.createDiceHTML();
        this.setupEventListeners();
        this.setInitialPosition();
        
        console.log('Dado 3D inicializado correctamente');
    }

    createDiceHTML() {
        this.container.innerHTML = `
            <div class="dice3d-wrapper">
                <div class="dice3d-container">
                    <div class="dice3d-cube" id="dice3d-cube">
                        <!-- Cara 1 -->
                        <div class="dice3d-face dice3d-front dice3d-face1">
                            <div class="dice3d-dot"></div>
                        </div>
                        <!-- Cara 2 -->
                        <div class="dice3d-face dice3d-back dice3d-face2">
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                        </div>
                        <!-- Cara 3 -->
                        <div class="dice3d-face dice3d-top dice3d-face3">
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                        </div>
                        <!-- Cara 4 -->
                        <div class="dice3d-face dice3d-bottom dice3d-face4">
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                        </div>
                        <!-- Cara 5 -->
                        <div class="dice3d-face dice3d-left dice3d-face5">
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                        </div>
                        <!-- Cara 6 -->
                        <div class="dice3d-face dice3d-right dice3d-face6">
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                            <div class="dice3d-dot"></div>
                        </div>
                    </div>
                </div>
                
                <div class="dice3d-info">
                    <div class="dice3d-result">
                        <span class="dice3d-label">Último resultado:</span>
                        <span class="dice3d-value" id="dice3d-last-roll">-</span>
                    </div>
                    <div class="dice3d-status">
                        <span class="dice3d-label">Estado:</span>
                        <span class="dice3d-value" id="dice3d-status">Listo</span>
                    </div>
                </div>
                
                <button class="dice3d-button" id="dice3d-roll-btn">
                    🎲 Lanzar Dado
                </button>
            </div>
        `;
        
        // Obtener referencias a los elementos creados
        this.dice = document.getElementById('dice3d-cube');
        this.rollButton = document.getElementById('dice3d-roll-btn');
        this.lastRollDisplay = document.getElementById('dice3d-last-roll');
        this.statusDisplay = document.getElementById('dice3d-status');
    }

    setupEventListeners() {
        if (this.rollButton) {
            this.rollButton.addEventListener('click', () => {
                this.rollDice();
            });
        }
    }

    setInitialPosition() {
        if (this.dice) {
            // Posición inicial del dado con ligera rotación para mostrar 3D
            this.dice.style.transform = 'translateZ(-50px) rotateX(20deg) rotateY(20deg)';
        }
    }

    rollDice() {
        if (this.isRolling) {
            console.log('El dado ya está girando');
            return;
        }
        
        // Marcar como rodando
        this.isRolling = true;
        this.updateStatus('Girando...');
        
        // Deshabilitar botón
        if (this.rollButton) {
            this.rollButton.disabled = true;
            this.rollButton.classList.add('dice3d-disabled');
        }
        
        // Generar resultado aleatorio (1-6)
        const result = Math.floor(Math.random() * 6) + 1;
        const selectedFace = this.faces[result - 1];
        
        // Generar rotaciones adicionales para efecto dinámico
        const extraRotations = Math.floor(Math.random() * 3) + 2; // 2-4 rotaciones completas
        const randomX = extraRotations * 360;
        const randomY = extraRotations * 360;
        const randomZ = extraRotations * 360;
        
        // Aplicar animación de lanzamiento
        const finalTransform = `translateZ(-50px) rotateX(${selectedFace.x + randomX}deg) rotateY(${selectedFace.y + randomY}deg) rotateZ(${selectedFace.z + randomZ}deg)`;
        
        if (this.dice) {
            this.dice.style.transform = finalTransform;
        }
        
        // Simular tiempo de lanzamiento
        setTimeout(() => {
            this.completeRoll(result);
        }, 1200); // 1.2 segundos de animación
        
        return result;
    }

    completeRoll(result) {
        this.isRolling = false;
        this.lastResult = result;
        
        // Actualizar displays
        this.updateLastRoll(result);
        this.updateStatus('Completado');
        
        // Reactivar botón
        if (this.rollButton) {
            this.rollButton.disabled = false;
            this.rollButton.classList.remove('dice3d-disabled');
        }
        
        // Callback al juego principal
        if (this.onRollComplete) {
            setTimeout(() => {
                this.onRollComplete(result);
                this.updateStatus('Listo');
            }, 500);
        }
        
        console.log(`Dado completado: ${result}`);
    }

    updateLastRoll(value) {
        if (this.lastRollDisplay) {
            this.lastRollDisplay.textContent = value;
            this.lastRollDisplay.classList.add('dice3d-highlight');
            
            setTimeout(() => {
                this.lastRollDisplay.classList.remove('dice3d-highlight');
            }, 1000);
        }
    }

    updateStatus(status) {
        if (this.statusDisplay) {
            this.statusDisplay.textContent = status;
            
            // Cambiar color según estado
            this.statusDisplay.className = 'dice3d-value';
            if (status === 'Girando...') {
                this.statusDisplay.classList.add('dice3d-rolling');
            } else if (status === 'Completado') {
                this.statusDisplay.classList.add('dice3d-complete');
            } else {
                this.statusDisplay.classList.add('dice3d-ready');
            }
        }
    }

    // Método para uso externo - lanzar dado programáticamente
    triggerRoll() {
        return this.rollDice();
    }

    // Método para obtener el último resultado
    getLastResult() {
        return this.lastResult;
    }

    // Método para verificar si está girando
    getIsRolling() {
        return this.isRolling;
    }

    // Método para deshabilitar/habilitar el dado
    setEnabled(enabled) {
        if (this.rollButton) {
            this.rollButton.disabled = !enabled;
            if (enabled) {
                this.rollButton.classList.remove('dice3d-disabled');
                this.updateStatus('Listo');
            } else {
                this.rollButton.classList.add('dice3d-disabled');
                this.updateStatus('Deshabilitado');
            }
        }
    }

    // Método para destruir el dado (cleanup)
    destroy() {
        if (this.container) {
            this.container.innerHTML = '';
        }
        this.onRollComplete = null;
        console.log('Dado 3D destruido');
    }
}

// Hacer disponible globalmente
if (typeof window !== 'undefined') {
    window.Dice3D = Dice3D;
}