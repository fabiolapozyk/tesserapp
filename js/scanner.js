/**
 * Scanner Module - Gestione scansione codici a barre
 * Utilizza la libreria ZXing per la lettura di codici a barre e QR
 */

class BarcodeScanner {
    constructor() {
        this.codeReader = null;
        this.videoElement = null;
        this.isScanning = false;
        this.currentStream = null;
        this.onResultCallback = null;
        this.onErrorCallback = null;
        this.flashEnabled = false;
        this.currentCamera = 'environment'; // 'environment' o 'user'
        
        // Configurazione scanner
        this.config = {
            formats: [
                'CODE_128',
                'EAN_13',
                'EAN_8',
                'CODE_39',
                'UPC_A',
                'UPC_E',
                'QR_CODE',
                'DATA_MATRIX'
            ],
            fps: 10,
            qrbox: {
                width: 250,
                height: 150
            }
        };
    }

    /**
     * Inizializza lo scanner
     */
    async initialize() {
        try {
            // Verifica se ZXing è disponibile
            if (typeof ZXing === 'undefined') {
                throw new Error('ZXing library not loaded');
            }

            // Crea il code reader
            this.codeReader = new ZXing.BrowserMultiFormatReader();
            
            // Ottieni il video element
            this.videoElement = document.getElementById('scannerVideo');
            if (!this.videoElement) {
                throw new Error('Video element not found');
            }

            console.log('Scanner initialized successfully');
            return true;
        } catch (error) {
            console.error('Error initializing scanner:', error);
            return false;
        }
    }

    /**
     * Avvia la scansione
     */
    async startScanning(onResult, onError) {
        try {
            if (this.isScanning) {
                console.warn('Scanner already running');
                return false;
            }

            this.onResultCallback = onResult;
            this.onErrorCallback = onError;

            // Verifica permessi fotocamera
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Camera not supported');
            }

            // Ottieni stream fotocamera
            const constraints = {
                video: {
                    facingMode: this.currentCamera,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };

            this.currentStream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.currentStream;

            // Aspetta che il video sia caricato
            await new Promise((resolve) => {
                this.videoElement.onloadedmetadata = resolve;
            });

            // Avvia la scansione
            await this.codeReader.decodeFromVideoDevice(
                null, // Usa la fotocamera predefinita
                this.videoElement,
                (result, error) => {
                    if (result) {
                        this.handleScanResult(result);
                    }
                    if (error && error.name !== 'NotFoundException') {
                        this.handleScanError(error);
                    }
                }
            );

            this.isScanning = true;
            console.log('Scanner started successfully');
            return true;

        } catch (error) {
            console.error('Error starting scanner:', error);
            this.handleScanError(error);
            return false;
        }
    }

    /**
     * Ferma la scansione
     */
    async stopScanning() {
        try {
            if (!this.isScanning) {
                return true;
            }

            // Ferma il code reader
            if (this.codeReader) {
                await this.codeReader.reset();
            }

            // Ferma lo stream video
            if (this.currentStream) {
                this.currentStream.getTracks().forEach(track => track.stop());
                this.currentStream = null;
            }

            // Pulisci il video element
            if (this.videoElement) {
                this.videoElement.srcObject = null;
            }

            this.isScanning = false;
            console.log('Scanner stopped successfully');
            return true;

        } catch (error) {
            console.error('Error stopping scanner:', error);
            return false;
        }
    }

    /**
     * Gestisce il risultato della scansione
     */
    handleScanResult(result) {
        try {
            console.log('Scan result:', result);

            // Valida il risultato
            if (!result || !result.text) {
                console.warn('Invalid scan result');
                return;
            }

            // Pulisci il testo del codice
            const cleanText = this.cleanBarcodeText(result.text);
            
            // Determina il tipo di codice
            const barcodeType = this.detectBarcodeType(cleanText, result.format);

            // Crea l'oggetto risultato
            const scanResult = {
                text: cleanText,
                format: result.format,
                barcodeType: barcodeType,
                timestamp: new Date().toISOString()
            };

            // Chiama il callback
            if (this.onResultCallback) {
                this.onResultCallback(scanResult);
            }

            // Ferma la scansione dopo il successo
            this.stopScanning();

        } catch (error) {
            console.error('Error handling scan result:', error);
            this.handleScanError(error);
        }
    }

    /**
     * Gestisce gli errori della scansione
     */
    handleScanError(error) {
        console.error('Scanner error:', error);

        let errorMessage = 'Errore durante la scansione';

        if (error.name === 'NotAllowedError') {
            errorMessage = 'Permesso fotocamera negato';
        } else if (error.name === 'NotFoundError') {
            errorMessage = 'Fotocamera non trovata';
        } else if (error.name === 'NotReadableError') {
            errorMessage = 'Fotocamera non accessibile';
        } else if (error.name === 'OverconstrainedError') {
            errorMessage = 'Fotocamera non supporta i requisiti';
        } else if (error.name === 'StreamApiNotSupportedError') {
            errorMessage = 'API fotocamera non supportata';
        } else if (error.name === 'NotFoundException') {
            // Questo è normale durante la scansione
            return;
        }

        if (this.onErrorCallback) {
            this.onErrorCallback(errorMessage, error);
        }
    }

    /**
     * Pulisce il testo del codice a barre
     */
    cleanBarcodeText(text) {
        if (!text) return '';

        // Rimuovi spazi extra e caratteri non validi
        let cleaned = text.trim();
        
        // Rimuovi caratteri di controllo
        cleaned = cleaned.replace(/[\x00-\x1F\x7F]/g, '');
        
        // Normalizza spazi
        cleaned = cleaned.replace(/\s+/g, ' ');

        return cleaned;
    }

    /**
     * Determina il tipo di codice a barre
     */
    detectBarcodeType(text, format) {
        if (!text) return 'UNKNOWN';

        // Usa il formato rilevato da ZXing se disponibile
        if (format) {
            return format;
        }

        // Altrimenti prova a determinarlo dal testo
        const length = text.length;

        // EAN-13: 13 cifre
        if (length === 13 && /^\d{13}$/.test(text)) {
            return 'EAN_13';
        }

        // EAN-8: 8 cifre
        if (length === 8 && /^\d{8}$/.test(text)) {
            return 'EAN_8';
        }

        // UPC-A: 12 cifre
        if (length === 12 && /^\d{12}$/.test(text)) {
            return 'UPC_A';
        }

        // UPC-E: 8 cifre
        if (length === 8 && /^\d{8}$/.test(text)) {
            return 'UPC_E';
        }

        // CODE-39: inizia e finisce con *
        if (text.startsWith('*') && text.endsWith('*')) {
            return 'CODE_39';
        }

        // CODE-128: alfanumerico
        if (/^[A-Za-z0-9]+$/.test(text)) {
            return 'CODE_128';
        }

        // QR Code: può contenere qualsiasi carattere
        return 'QR_CODE';
    }

    /**
     * Cambia fotocamera (frontale/retro)
     */
    async switchCamera() {
        try {
            if (!this.isScanning) {
                return false;
            }

            // Ferma la scansione corrente
            await this.stopScanning();

            // Cambia fotocamera
            this.currentCamera = this.currentCamera === 'environment' ? 'user' : 'environment';

            // Riavvia la scansione
            return await this.startScanning(this.onResultCallback, this.onErrorCallback);

        } catch (error) {
            console.error('Error switching camera:', error);
            return false;
        }
    }

    /**
     * Toggle flash/torch
     */
    async toggleFlash() {
        try {
            if (!this.currentStream) {
                return false;
            }

            const videoTrack = this.currentStream.getVideoTracks()[0];
            if (!videoTrack) {
                return false;
            }

            // Verifica se il flash è supportato
            const capabilities = videoTrack.getCapabilities();
            if (!capabilities.torch) {
                console.warn('Flash not supported on this device');
                return false;
            }

            // Toggle flash
            this.flashEnabled = !this.flashEnabled;
            await videoTrack.applyConstraints({
                advanced: [{ torch: this.flashEnabled }]
            });

            console.log('Flash toggled:', this.flashEnabled);
            return true;

        } catch (error) {
            console.error('Error toggling flash:', error);
            return false;
        }
    }

    /**
     * Genera un codice a barre
     */
    generateBarcode(text, format = 'CODE_128') {
        try {
            // Verifica se ZXing è disponibile
            if (typeof ZXing === 'undefined') {
                throw new Error('ZXing library not loaded');
            }

            // Crea il writer
            const writer = new ZXing.BarcodeWriter();
            
            // Configura il writer
            writer.setFormat(format);
            writer.setMargin(10);

            // Genera il codice
            const canvas = writer.write(text, 300, 100);
            
            return canvas;

        } catch (error) {
            console.error('Error generating barcode:', error);
            return null;
        }
    }

    /**
     * Verifica se la fotocamera è disponibile
     */
    async checkCameraAvailability() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                return {
                    available: false,
                    error: 'Camera API not supported'
                };
            }

            // Prova ad accedere alla fotocamera
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            
            // Ferma lo stream di test
            stream.getTracks().forEach(track => track.stop());

            return {
                available: true,
                error: null
            };

        } catch (error) {
            return {
                available: false,
                error: error.message
            };
        }
    }

    /**
     * Ottiene la lista delle fotocamere disponibili
     */
    async getAvailableCameras() {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
                return [];
            }

            const devices = await navigator.mediaDevices.enumerateDevices();
            const cameras = devices.filter(device => device.kind === 'videoinput');

            return cameras.map(camera => ({
                deviceId: camera.deviceId,
                label: camera.label || `Camera ${camera.deviceId.slice(0, 8)}`,
                groupId: camera.groupId
            }));

        } catch (error) {
            console.error('Error getting available cameras:', error);
            return [];
        }
    }

    /**
     * Ottiene le statistiche della scansione
     */
    getScanStats() {
        return {
            isScanning: this.isScanning,
            flashEnabled: this.flashEnabled,
            currentCamera: this.currentCamera,
            supportedFormats: this.config.formats
        };
    }

    /**
     * Configura lo scanner
     */
    configure(config) {
        this.config = { ...this.config, ...config };
        console.log('Scanner configured:', this.config);
    }

    /**
     * Pulisce le risorse
     */
    destroy() {
        this.stopScanning();
        this.codeReader = null;
        this.videoElement = null;
        this.onResultCallback = null;
        this.onErrorCallback = null;
        console.log('Scanner destroyed');
    }
}

// Esporta l'istanza singleton
const scanner = new BarcodeScanner();

// Inizializza lo scanner quando il modulo viene caricato
document.addEventListener('DOMContentLoaded', () => {
    scanner.initialize();
}); 