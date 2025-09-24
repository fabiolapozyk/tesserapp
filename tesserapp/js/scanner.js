class TesserAppScanner {
    constructor(videoElement, onScanSuccess) {
        this.videoElement = videoElement;
        this.onScanSuccess = onScanSuccess;
        this.codeReader = new ZXing.BrowserMultiFormatReader();
        this.stream = null;
        this.isScanning = false;
    }

    async start() {
        if (this.isScanning) return;

        try {
            const constraints = {
                video: {
                    facingMode: 'environment' // Prefer the rear camera
                }
            };
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;
            this.videoElement.setAttribute("playsinline", true); // Required to work on iOS
            this.videoElement.play();
            this.isScanning = true;
            this.decode();
        } catch (err) {
            console.error("Error starting scanner:", err);
            alert("Impossibile accedere alla fotocamera. Assicurati di aver dato i permessi.");
            // Could add a fallback to a file input here
        }
    }

    decode() {
        this.codeReader.decodeFromVideoStream(this.videoElement.srcObject, this.videoElement)
            .then(result => {
                if (result) {
                    this.onScanSuccess(result.getText());
                }
            }).catch(err => {
                // This is expected to be called frequently if no barcode is found
                if (!(err instanceof ZXing.NotFoundException)) {
                    console.error('Decode error:', err);
                }
            });
    }

    stop() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        this.codeReader.reset();
        this.videoElement.srcObject = null;
        this.isScanning = false;
    }
}
