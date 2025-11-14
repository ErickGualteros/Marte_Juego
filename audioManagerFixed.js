// audioManagerEnhanced.js - Sistema de audio mejorado con sonidos adicionales

class AudioManagerEnhanced {
    constructor() {
        this.sounds = {};
        this.musicVolume = 0.3;
        this.effectsVolume = 0.5;
        this.isMuted = false;
        this.currentMusic = null;
        this.isInitialized = false;
        this.loadedSounds = new Set();
        this.failedSounds = new Set();
        this.isAudioSupported = false;
        this.contextStarted = false;
        
        // Tone.js components
        this.masterVolume = null;
        this.musicBus = null;
        this.effectsBus = null;
        this.musicSynth = null;
        this.backgroundSequence = null;
        
        this.checkAudioSupport();
        console.log('🎵 AudioManager mejorado creado - esperando interacción del usuario');
    }

    checkAudioSupport() {
        try {
            this.isAudioSupported = !!(window.Audio && new Audio().canPlayType && typeof Tone !== 'undefined');
            if (!this.isAudioSupported) {
                console.warn('Tone.js no disponible, usando sistema básico');
                this.initializeFallbackSounds();
            }
        } catch (e) {
            console.warn('Error verificando soporte de audio:', e);
            this.isAudioSupported = false;
            this.initializeFallbackSounds();
        }
    }

    async initializeAfterUserGesture() {
        if (this.isInitialized || this.contextStarted) {
            return;
        }

        console.log('🎵 Iniciando sistema de audio mejorado...');

        if (!this.isAudioSupported) {
            this.initializeFallbackSounds();
            return;
        }

        try {
            if (typeof Tone === 'undefined') {
                throw new Error('Tone.js no está cargado');
            }

            if (Tone.context.state !== 'running') {
                await Tone.start();
                console.log('✅ Contexto de audio iniciado');
            }
            
            this.masterVolume = new Tone.Volume(-10).toDestination();
            this.musicBus = new Tone.Volume(this.dBFromLinear(this.musicVolume)).connect(this.masterVolume);
            this.effectsBus = new Tone.Volume(this.dBFromLinear(this.effectsVolume)).connect(this.masterVolume);
            
            await this.generateAllSounds();
            
            this.isInitialized = true;
            this.contextStarted = true;
            
            // 🆕 REPRODUCIR SONIDO DE INICIO
            setTimeout(() => {
                this.playSound('gameStart', 0.7);
            }, 500);
            
            console.log('✅ Sistema de audio mejorado inicializado');
        } catch (error) {
            console.error('❌ Error inicializando Tone.js:', error);
            this.initializeFallbackSounds();
        }
    }

    dBFromLinear(linear) {
        return linear > 0 ? 20 * Math.log10(linear) : -60;
    }

    async generateAllSounds() {
        const soundDefinitions = {
            // Sonidos existentes
            backgroundMusic: { type: 'ambient' },
            diceRoll: { type: 'percussion' },
            diceComplete: { type: 'chime' },
            collectItem: { type: 'pickup' },
            correctAnswer: { type: 'success' },
            wrongAnswer: { type: 'error' },
            timeWarning: { type: 'alert' },
            powerActivated: { type: 'power' },
            dayComplete: { type: 'fanfare' },
            gameWon: { type: 'victory' },
            gameLost: { type: 'defeat' },
            buttonClick: { type: 'ui' },
            modalOpen: { type: 'swoosh' },
            characterSelect: { type: 'confirm' },
            specialCell: { type: 'mystery' },
            penalty: { type: 'negative' },
            benefit: { type: 'positive' },
            
            // 🆕 NUEVOS SONIDOS SOLICITADOS
            gameStart: { type: 'gameStart' },        // Sonido al inicio del juego
            buttonHover: { type: 'buttonHover' },    // Sonido de botones (hover)
            buttonPress: { type: 'buttonPress' },    // Sonido de botones (click)
            playerWalk: { type: 'playerWalk' },      // Sonido cuando camina el personaje
            keyPress: { type: 'keyPress' },          // Sonido al escribir
            wrongAnswerEnhanced: { type: 'wrongAnswerEnhanced' } // Sonido mejorado para respuesta incorrecta
        };

        for (const [name, definition] of Object.entries(soundDefinitions)) {
            try {
                this.sounds[name] = this.generateSound(name, definition);
                this.loadedSounds.add(name);
            } catch (error) {
                console.warn(`⚠️ Error generando sonido ${name}:`, error);
                this.failedSounds.add(name);
                this.sounds[name] = this.createSilentSound();
            }
        }

        console.log(`✅ Sonidos generados: ${this.loadedSounds.size}/${Object.keys(soundDefinitions).length}`);
    }

    generateSound(name, definition) {
        const { type } = definition;
        
        switch (type) {
            // Sonidos existentes
            case 'ambient':
                return this.createAmbientMusic();
            case 'percussion':
                return this.createPercussionSound();
            case 'chime':
                return this.createChimeSound([800, 1000, 1200]);
            case 'pickup':
                return this.createMelodicSound([400, 600, 800]);
            case 'success':
                return this.createMelodicSound([523, 659, 784, 1047]);
            case 'error':
                return this.createMelodicSound([400, 300, 200]);
            case 'alert':
                return this.createAlertSound(1000);
            case 'power':
                return this.createSweepSound([200, 1600]);
            case 'fanfare':
                return this.createMelodicSound([440, 554, 659, 880]);
            case 'victory':
                return this.createVictorySound();
            case 'defeat':
                return this.createMelodicSound([440, 370, 311]);
            case 'ui':
                return this.createUISound(1200);
            case 'swoosh':
                return this.createSwooshSound();
            case 'confirm':
                return this.createMelodicSound([659, 880]);
            case 'mystery':
                return this.createMysterySound();
            case 'negative':
                return this.createMelodicSound([600, 400]);
            case 'positive':
                return this.createMelodicSound([500, 700, 900]);
                
            // 🆕 NUEVOS SONIDOS
            case 'gameStart':
                return this.createGameStartSound();
            case 'buttonHover':
                return this.createButtonHoverSound();
            case 'buttonPress':
                return this.createButtonPressSound();
            case 'playerWalk':
                return this.createPlayerWalkSound();
            case 'keyPress':
                return this.createKeyPressSound();
            case 'wrongAnswerEnhanced':
                return this.createWrongAnswerEnhancedSound();
                
            default:
                return this.createUISound(440);
        }
    }

    // 🆕 CREAR SONIDO DE INICIO DEL JUEGO
    createGameStartSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: "triangle" },
                envelope: { attack: 0.1, decay: 0.2, sustain: 0.8, release: 1.5 }
            }).connect(this.effectsBus);

            const reverb = new Tone.Reverb(3).connect(this.effectsBus);
            synth.connect(reverb);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        // Fanfarria espacial épica
                        const melody = [
                            { note: 'C4', time: '0:0' },
                            { note: 'E4', time: '0:1' },
                            { note: 'G4', time: '0:2' },
                            { note: 'C5', time: '0:3' },
                            { note: ['C4', 'E4', 'G4', 'C5'], time: '0:4' } // Acorde final
                        ];
                        
                        melody.forEach(({ note, time }) => {
                            if (Array.isArray(note)) {
                                synth.triggerAttackRelease(note, '1n', time);
                            } else {
                                synth.triggerAttackRelease(note, '4n', time);
                            }
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo inicio:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando sonido de inicio:', error);
            return this.createSilentSound();
        }
    }

    // 🆕 CREAR SONIDO DE HOVER DE BOTONES
    createButtonHoverSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "sine2" },
                envelope: { attack: 0.02, decay: 0.1, sustain: 0.1, release: 0.1 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        synth.triggerAttackRelease(800, '32n');
                    } catch (error) {
                        console.warn('Error reproduciendo hover:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando hover:', error);
            return this.createSilentSound();
        }
    }

    // 🆕 CREAR SONIDO DE CLICK DE BOTONES
    createButtonPressSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "square2" },
                envelope: { attack: 0.01, decay: 0.05, sustain: 0.1, release: 0.1 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        synth.triggerAttackRelease(1200, '16n');
                    } catch (error) {
                        console.warn('Error reproduciendo click:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando click:', error);
            return this.createSilentSound();
        }
    }

    // 🆕 CREAR SONIDO DE CAMINAR
    createPlayerWalkSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const noise = new Tone.Noise("brown").connect(this.effectsBus);
            const filter = new Tone.Filter(200, "lowpass").connect(this.effectsBus);
            const envelope = new Tone.AmplitudeEnvelope({
                attack: 0.01, decay: 0.1, sustain: 0, release: 0.1
            }).connect(filter);
            
            noise.connect(envelope);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        // Simular pasos con dos sonidos rápidos
                        for (let i = 0; i < 2; i++) {
                            setTimeout(() => {
                                noise.start();
                                envelope.triggerAttackRelease('32n');
                                noise.stop('+0.05');
                            }, i * 150);
                        }
                    } catch (error) {
                        console.warn('Error reproduciendo caminar:', error);
                    }
                },
                stop: () => noise.stop()
            };
        } catch (error) {
            console.warn('Error creando caminar:', error);
            return this.createSilentSound();
        }
    }

    // 🆕 CREAR SONIDO DE TECLAS
    createKeyPressSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "sine" },
                envelope: { attack: 0.001, decay: 0.02, sustain: 0.05, release: 0.05 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        // Sonido sutil de tecla con frecuencia variable
                        const frequency = 600 + Math.random() * 200; // 600-800 Hz
                        synth.triggerAttackRelease(frequency, '64n');
                    } catch (error) {
                        console.warn('Error reproduciendo tecla:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando tecla:', error);
            return this.createSilentSound();
        }
    }

    // 🆕 CREAR SONIDO MEJORADO DE RESPUESTA INCORRECTA
    createWrongAnswerEnhancedSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "sawtooth3" },
                envelope: { attack: 0.05, decay: 0.3, sustain: 0.2, release: 0.6 }
            }).connect(this.effectsBus);

            const filter = new Tone.Filter(800, "lowpass").connect(this.effectsBus);
            synth.connect(filter);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        // Secuencia descendente más dramática
                        const sequence = [500, 400, 300, 200];
                        sequence.forEach((freq, index) => {
                            synth.triggerAttackRelease(freq, '8n', `+${index * 0.2}`);
                            // Filtro descendente para más dramatismo
                            filter.frequency.setValueAtTime(800, `+${index * 0.2}`);
                            filter.frequency.exponentialRampToValueAtTime(200, `+${index * 0.2 + 0.1}`);
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo respuesta incorrecta:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando respuesta incorrecta mejorada:', error);
            return this.createSilentSound();
        }
    }

    // Resto de métodos existentes (createAmbientMusic, createPercussionSound, etc.)
    createAmbientMusic() {
        if (!this.musicBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: "triangle" },
                envelope: { attack: 2, decay: 0.5, sustain: 0.8, release: 3 }
            }).connect(this.musicBus);

            const reverb = new Tone.Reverb(4).connect(this.musicBus);
            synth.connect(reverb);

            return {
                synth: synth,
                reverb: reverb,
                play: () => {
                    if (this.isMuted) return;
                    try {
                        const notes = ['A3', 'F3', 'C4', 'G3'];
                        let noteIndex = 0;
                        
                        if (this.backgroundSequence) {
                            this.backgroundSequence.dispose();
                        }
                        
                        this.backgroundSequence = new Tone.Loop((time) => {
                            if (!this.isMuted && this.isInitialized) {
                                synth.triggerAttackRelease(notes[noteIndex], '2n', time);
                                noteIndex = (noteIndex + 1) % notes.length;
                            }
                        }, '2n');
                        
                        this.backgroundSequence.start(0);
                        if (Tone.Transport.state !== 'started') {
                            Tone.Transport.start();
                        }
                    } catch (error) {
                        console.warn('Error reproduciendo música:', error);
                    }
                },
                stop: () => {
                    if (this.backgroundSequence) {
                        this.backgroundSequence.stop();
                        Tone.Transport.stop();
                    }
                }
            };
        } catch (error) {
            console.warn('Error creando música ambiental:', error);
            return this.createSilentSound();
        }
    }

    createPercussionSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const noise = new Tone.Noise("white").connect(this.effectsBus);
            const envelope = new Tone.AmplitudeEnvelope({
                attack: 0.01, decay: 0.1, sustain: 0, release: 0.1
            }).connect(this.effectsBus);
            
            noise.connect(envelope);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        const rhythm = [0, 0.1, 0.2, 0.3, 0.4];
                        rhythm.forEach(time => {
                            Tone.context.setTimeout(() => {
                                if (!this.isMuted) {
                                    noise.start();
                                    envelope.triggerAttackRelease('32n');
                                    noise.stop('+0.05');
                                }
                            }, time);
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo percusión:', error);
                    }
                },
                stop: () => noise.stop()
            };
        } catch (error) {
            console.warn('Error creando percusión:', error);
            return this.createSilentSound();
        }
    }

    createChimeSound(frequencies) {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "sine" },
                envelope: { attack: 0.01, decay: 0.1, sustain: 0.3, release: 0.4 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        frequencies.forEach((freq, index) => {
                            synth.triggerAttackRelease(freq, '8n', `+${index * 0.1}`);
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo campanita:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando campanita:', error);
            return this.createSilentSound();
        }
    }

    createMelodicSound(frequencies) {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth().connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        frequencies.forEach((freq, index) => {
                            synth.triggerAttackRelease(freq, '8n', `+${index * 0.1}`);
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo sonido melódico:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando sonido melódico:', error);
            return this.createSilentSound();
        }
    }

    createAlertSound(frequency) {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth().connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        for (let i = 0; i < 3; i++) {
                            synth.triggerAttackRelease(frequency, '16n', `+${i * 0.2}`);
                        }
                    } catch (error) {
                        console.warn('Error reproduciendo alerta:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando alerta:', error);
            return this.createSilentSound();
        }
    }

    createSweepSound(freqRange) {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth().connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        synth.triggerAttack(freqRange[0]);
                        synth.frequency.exponentialRampToValueAtTime(freqRange[1], '+1');
                        synth.triggerRelease('+1');
                    } catch (error) {
                        console.warn('Error reproduciendo sweep:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando sweep:', error);
            return this.createSilentSound();
        }
    }

    createUISound(frequency) {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                envelope: { attack: 0.005, decay: 0.02, sustain: 0.1, release: 0.1 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        synth.triggerAttackRelease(frequency, '32n');
                    } catch (error) {
                        console.warn('Error reproduciendo UI:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando sonido UI:', error);
            return this.createSilentSound();
        }
    }

    createSwooshSound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const noise = new Tone.Noise("pink").connect(this.effectsBus);
            const filter = new Tone.Filter(1000, "lowpass").connect(this.effectsBus);
            const envelope = new Tone.AmplitudeEnvelope({
                attack: 0.1, decay: 0.2, sustain: 0.3, release: 0.2
            }).connect(filter);

            noise.connect(envelope);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        noise.start();
                        envelope.triggerAttack();
                        filter.frequency.setValueAtTime(200, '+0');
                        filter.frequency.exponentialRampToValueAtTime(1000, '+0.3');
                        envelope.triggerRelease('+0.4');
                        noise.stop('+0.5');
                    } catch (error) {
                        console.warn('Error reproduciendo swoosh:', error);
                    }
                },
                stop: () => noise.stop()
            };
        } catch (error) {
            console.warn('Error creando swoosh:', error);
            return this.createSilentSound();
        }
    }

    createVictorySound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.PolySynth().connect(this.effectsBus);
            const reverb = new Tone.Reverb(2).connect(this.effectsBus);
            synth.connect(reverb);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        const melody = [523, 659, 784, 1047];
                        melody.forEach((freq, index) => {
                            synth.triggerAttackRelease(freq, '4n', `+${index * 0.4}`);
                        });
                        setTimeout(() => {
                            synth.triggerAttackRelease(melody, '2n');
                        }, melody.length * 400);
                    } catch (error) {
                        console.warn('Error reproduciendo victoria:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando victoria:', error);
            return this.createSilentSound();
        }
    }

    createMysterySound() {
        if (!this.effectsBus) return this.createSilentSound();
        
        try {
            const synth = new Tone.Synth({
                oscillator: { type: "sine" },
                envelope: { attack: 0.3, decay: 0.2, sustain: 0.5, release: 0.5 }
            }).connect(this.effectsBus);

            return {
                play: () => {
                    if (this.isMuted) return;
                    try {
                        const frequencies = [500, 750, 500];
                        frequencies.forEach((freq, index) => {
                            synth.triggerAttackRelease(freq, '4n', `+${index * 0.3}`);
                        });
                    } catch (error) {
                        console.warn('Error reproduciendo misterio:', error);
                    }
                },
                stop: () => synth.triggerRelease()
            };
        } catch (error) {
            console.warn('Error creando misterio:', error);
            return this.createSilentSound();
        }
    }

    initializeFallbackSounds() {
        console.log('🔄 Inicializando sistema de audio básico (fallback)');
        
        const soundNames = [
            'backgroundMusic', 'diceRoll', 'diceComplete', 'collectItem',
            'correctAnswer', 'wrongAnswer', 'timeWarning', 'powerActivated',
            'dayComplete', 'gameWon', 'gameLost', 'buttonClick', 'modalOpen',
            'characterSelect', 'specialCell', 'penalty', 'benefit',
            // Nuevos sonidos
            'gameStart', 'buttonHover', 'buttonPress', 'playerWalk', 
            'keyPress', 'wrongAnswerEnhanced'
        ];

        soundNames.forEach(soundName => {
            this.sounds[soundName] = this.createSilentSound();
            this.loadedSounds.add(soundName);
        });

        this.isInitialized = true;
        console.log('✅ Sistema básico mejorado inicializado');
    }

    createSilentSound() {
        return {
            play: () => {},
            stop: () => {}
        };
    }

    playSound(soundName, volume = null) {
        if (this.isMuted) return;
        
        if (!this.isInitialized && this.isAudioSupported) {
            this.initializeAfterUserGesture();
        }
        
        if (!this.sounds[soundName]) {
            console.warn(`⚠️ Sonido no encontrado: ${soundName}`);
            return;
        }

        try {
            if (volume !== null && this.effectsBus) {
                this.effectsBus.volume.value = this.dBFromLinear(volume * this.effectsVolume);
            }
            
            this.sounds[soundName].play();
            
            if (volume !== null && this.effectsBus) {
                setTimeout(() => {
                    this.effectsBus.volume.value = this.dBFromLinear(this.effectsVolume);
                }, 1000);
            }
        } catch (error) {
            console.warn(`⚠️ Error reproduciendo sonido ${soundName}:`, error);
        }
    }

    playBackgroundMusic() {
        if (!this.isInitialized && this.isAudioSupported) {
            this.initializeAfterUserGesture();
        }
        
        if (this.isMuted || !this.sounds.backgroundMusic) return;
        
        this.currentMusic = this.sounds.backgroundMusic;
        this.currentMusic.play();
    }

    stopBackgroundMusic() {
        if (this.currentMusic && this.currentMusic.stop) {
            this.currentMusic.stop();
        }
    }

    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.musicBus) {
            this.musicBus.volume.value = this.dBFromLinear(this.musicVolume);
        }
    }

    setEffectsVolume(volume) {
        this.effectsVolume = Math.max(0, Math.min(1, volume));
        if (this.effectsBus) {
            this.effectsBus.volume.value = this.dBFromLinear(this.effectsVolume);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        
        if (this.masterVolume) {
            this.masterVolume.mute = this.isMuted;
        }
        
        if (this.isMuted && this.currentMusic) {
            this.currentMusic.stop();
        } else if (!this.isMuted && this.currentMusic) {
            this.currentMusic.play();
        }
        
        this.updateMuteButton();
        return this.isMuted;
    }

    updateMuteButton() {
        const muteBtn = document.getElementById('mute-btn');
        if (muteBtn) {
            muteBtn.innerHTML = this.isMuted ? '🔇 Sonido Off' : '🔊 Sonido On';
            muteBtn.classList.toggle('muted', this.isMuted);
        }
    }

    getAudioStatus() {
        return {
            supported: this.isAudioSupported,
            initialized: this.isInitialized,
            contextStarted: this.contextStarted,
            loaded: this.loadedSounds.size,
            failed: this.failedSounds.size,
            total: Object.keys(this.sounds).length,
            failedSounds: Array.from(this.failedSounds),
            toneJSVersion: typeof Tone !== 'undefined' ? Tone.version : 'No disponible',
            contextState: typeof Tone !== 'undefined' ? Tone.context.state : 'N/A'
        };
    }

    // Métodos de conveniencia existentes
    onDiceRoll() { this.playSound('diceRoll'); }
    onDiceComplete() { this.playSound('diceComplete'); }
    onCorrectAnswer() { this.playSound('correctAnswer', 0.7); }
    onWrongAnswer() { this.playSound('wrongAnswerEnhanced', 0.8); } // 🆕 Usar sonido mejorado
    onCollectItem() { this.playSound('collectItem', 0.4); }
    onTimeWarning() { this.playSound('timeWarning', 0.8); }
    onButtonClick() { this.playSound('buttonPress', 0.3); } // 🆕 Usar sonido de botón
    onModalOpen() { this.playSound('modalOpen', 0.4); }
    onCharacterSelect() { this.playSound('characterSelect', 0.5); }
    onPowerActivated() { this.playSound('powerActivated', 0.6); }
    onSpecialCell() { this.playSound('specialCell', 0.5); }
    onPenalty() { this.playSound('penalty', 0.6); }
    onBenefit() { this.playSound('benefit', 0.5); }
    onDayComplete() { this.playSound('dayComplete', 0.7); }
    
    onGameWon() {
        this.stopBackgroundMusic();
        this.playSound('gameWon', 0.8);
    }
    
    onGameLost() {
        this.stopBackgroundMusic();
        this.playSound('gameLost', 0.6);
    }

    // 🆕 NUEVOS MÉTODOS DE CONVENIENCIA
    onGameStart() { this.playSound('gameStart', 0.7); }
    onButtonHover() { this.playSound('buttonHover', 0.2); }
    onButtonPress() { this.playSound('buttonPress', 0.3); }
    onPlayerWalk() { this.playSound('playerWalk', 0.4); }
    onKeyPress() { this.playSound('keyPress', 0.2); }

    dispose() {
        this.stopBackgroundMusic();
        
        if (this.backgroundSequence) {
            this.backgroundSequence.dispose();
        }
        
        if (this.musicSynth) this.musicSynth.dispose();
        if (this.musicBus) this.musicBus.dispose();
        if (this.effectsBus) this.effectsBus.dispose();
        if (this.masterVolume) this.masterVolume.dispose();
        
        Object.values(this.sounds).forEach(sound => {
            if (sound.synth && sound.synth.dispose) sound.synth.dispose();
            if (sound.reverb && sound.reverb.dispose) sound.reverb.dispose();
        });
        
        console.log('✅ Sistema de audio mejorado limpiado');
    }
}

// Crear instancia global
if (typeof window !== 'undefined') {
    window.audioManager = new AudioManagerEnhanced();
    
    document.addEventListener('click', async function initAudio() {
        if (window.audioManager && !window.audioManager.contextStarted) {
            window.audioManager.initializeAfterUserGesture();
        }
    }, { once: true });
}