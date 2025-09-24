class TesserApp {
    constructor() {
        this.storage = new TesserAppStorage();
        this.currentView = 'home';
        this.currentCardId = null;

        this.initDOM();
        this.initListeners();
        this.loadAndApplyTheme();
        this.renderHomePage();
    }

    initDOM() {
        // Views
        this.views = {
            home: document.getElementById('home-view'),
            addEdit: document.getElementById('add-edit-view'),
            detail: document.getElementById('detail-view'),
            settings: document.getElementById('settings-view'),
            scanner: document.getElementById('scanner-view'),
        };

        // Scanner
        this.scanner = null;
        this.scannerVideo = document.getElementById('scanner-video');

        // Card List
        this.cardListContainer = document.getElementById('card-list');
        this.searchInput = document.getElementById('search-input');

        // Buttons
        this.addCardBtnFloat = document.getElementById('add-card-btn-float');
        this.settingsBtn = document.getElementById('settings-btn');
        this.closeSettingsBtn = document.getElementById('close-settings-btn');
        this.cancelBtn = document.getElementById('cancel-btn');
        this.backToListBtn = document.getElementById('back-to-list-btn');
        this.scanBtn = document.getElementById('scan-btn');
        this.closeScannerBtn = document.getElementById('close-scanner-btn');

        // Forms & Form Elements
        this.addEditForm = document.getElementById('add-edit-form');
        this.addEditTitle = document.getElementById('add-edit-title');
        this.cardIdInput = document.getElementById('card-id');
        this.cardNameInput = document.getElementById('card-name');
        this.cardNumberInput = document.getElementById('card-number');
        this.barcodeTypeInput = document.getElementById('barcode-type');

        // Settings
        this.themeSelect = document.getElementById('theme-select');
        this.backupBtn = document.getElementById('backup-btn');
        this.restoreBtn = document.getElementById('restore-btn');
        this.restoreInput = document.getElementById('restore-input');

        // Detail View Elements
        this.detailCardName = document.getElementById('detail-card-name');
        this.detailCardNumber = document.getElementById('detail-card-number');
        this.barcodeContainer = document.getElementById('barcode-container');
        this.editCardBtn = document.getElementById('edit-card-btn');
        this.deleteCardBtn = document.getElementById('delete-card-btn');
    }

    initListeners() {
        // Navigation
        this.addCardBtnFloat.addEventListener('click', () => this.showAddView());
        this.settingsBtn.addEventListener('click', () => this.showView('settings'));
        this.closeSettingsBtn.addEventListener('click', () => this.showView('home'));
        this.cancelBtn.addEventListener('click', () => this.showView('home'));
        this.backToListBtn.addEventListener('click', () => this.showView('home'));
        this.scanBtn.addEventListener('click', () => this.startScanner());
        this.closeScannerBtn.addEventListener('click', () => this.stopScanner());

        // Form Submission
        this.addEditForm.addEventListener('submit', (e) => this.handleSaveCard(e));

        // Card list clicks (using event delegation)
        this.cardListContainer.addEventListener('click', (e) => {
            const cardItem = e.target.closest('.card-item');
            if (cardItem) {
                const cardId = cardItem.dataset.id;
                this.showDetailView(cardId);
            }
        });

        // Detail view actions
        this.editCardBtn.addEventListener('click', () => this.showEditView());
        this.deleteCardBtn.addEventListener('click', () => this.handleDeleteCard());

        // Settings
        this.themeSelect.addEventListener('change', (e) => this.handleThemeChange(e));

        // Search
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));

        // Backup & Restore
        this.backupBtn.addEventListener('click', () => this.handleBackup());
        this.restoreBtn.addEventListener('click', () => this.restoreInput.click());
        this.restoreInput.addEventListener('change', (e) => this.handleFileSelect(e));
    }

    // --- View Management ---
    showView(viewName) {
        this.currentView = viewName;
        for (const key in this.views) {
            if (key === viewName) {
                this.views[key].classList.add('active');
            } else {
                this.views[key].classList.remove('active');
            }
        }
        window.scrollTo(0, 0); // Scroll to top on view change
    }

    // --- Page Rendering ---
    renderHomePage(cardsToRender) {
        const cards = cardsToRender || this.storage.getCards();
        this.cardListContainer.innerHTML = ''; // Clear existing list

        if (cards.length === 0) {
            this.cardListContainer.innerHTML = '<p>Nessuna carta trovata. Aggiungine una!</p>';
            return;
        }

        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card-item';
            cardElement.dataset.id = card.id;
            cardElement.innerHTML = `
                <h3>${this.escapeHTML(card.name)}</h3>
                <p>${this.escapeHTML(card.cardNumber)}</p>
            `;
            this.cardListContainer.appendChild(cardElement);
        });

        this.showView('home');
    }

    showAddView() {
        this.currentCardId = null;
        this.addEditTitle.textContent = 'Aggiungi Carta';
        this.addEditForm.reset();
        this.cardIdInput.value = '';
        this.showView('addEdit');
    }

    showEditView() {
        if (!this.currentCardId) return;
        const card = this.storage.getCard(this.currentCardId);
        if (!card) return;

        this.addEditTitle.textContent = 'Modifica Carta';
        this.cardIdInput.value = card.id;
        this.cardNameInput.value = card.name;
        this.cardNumberInput.value = card.cardNumber;
        this.barcodeTypeInput.value = card.barcodeType;

        this.showView('addEdit');
    }

    showDetailView(cardId) {
        const card = this.storage.getCard(cardId);
        if (!card) return;

        this.currentCardId = cardId;
        this.detailCardName.textContent = card.name;
        this.detailCardNumber.textContent = card.cardNumber;

        this.generateBarcode(card);

        this.showView('detail');
    }

    // --- Scanner Management ---
    startScanner() {
        if (!this.scanner) {
            this.scanner = new TesserAppScanner(
                this.scannerVideo,
                (result) => this.handleScanResult(result)
            );
        }
        this.showView('scanner');
        this.scanner.start();
    }

    stopScanner() {
        if (this.scanner) {
            this.scanner.stop();
        }
        this.showView('addEdit'); // Go back to the form
    }

    handleScanResult(result) {
        this.cardNumberInput.value = result;
        this.stopScanner();
    }

    generateBarcode(card) {
        this.barcodeContainer.innerHTML = ''; // Clear previous barcode
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = 'barcode';
        this.barcodeContainer.appendChild(svg);

        try {
            // JsBarcode handles various formats. We need to make sure the format name matches.
            // ZXing format 'QR_CODE' is not supported by JsBarcode.
            // We should provide feedback for this.
            const format = card.barcodeType === 'QR_CODE' ? 'CODE128' : card.barcodeType; // Fallback for QR

            JsBarcode(svg, card.cardNumber, {
                format: format,
                lineColor: '#000',
                width: 2,
                height: 100,
                displayValue: false
            });

            if (card.barcodeType === 'QR_CODE') {
                 const notice = document.createElement('p');
                 notice.textContent = 'I codici QR non sono ancora supportati per la generazione. Viene mostrato un CODE128.';
                 notice.style.textAlign = 'center';
                 notice.style.marginTop = '1rem';
                 this.barcodeContainer.appendChild(notice);
            }

        } catch (e) {
            console.error("Barcode generation error:", e);
            this.barcodeContainer.innerHTML = `<p style="color: red;">Errore nella generazione del codice: ${e.message}</p>`;
        }
    }


    // --- Data Handling ---
    handleSaveCard(event) {
        event.preventDefault();
        const cardData = {
            id: this.cardIdInput.value || null,
            name: this.cardNameInput.value.trim(),
            cardNumber: this.cardNumberInput.value.trim(),
            barcodeType: this.barcodeTypeInput.value,
            // Add other fields from the data structure as needed
            notes: '',
            favorite: false
        };

        if (!cardData.name || !cardData.cardNumber) {
            alert('Nome e numero della carta sono obbligatori.');
            return;
        }

        this.storage.saveCard(cardData);
        this.renderHomePage();
    }

    handleDeleteCard() {
        if (!this.currentCardId) return;

        const card = this.storage.getCard(this.currentCardId);
        if (!card) return;

        // Use a timeout to ensure the confirm dialog does not block the UI thread
        // immediately, which can feel janky on some mobile browsers.
        setTimeout(() => {
            const confirmed = confirm(`Sei sicuro di voler eliminare la carta "${card.name}"?`);
            if (confirmed) {
                this.storage.deleteCard(this.currentCardId);
                this.currentCardId = null;
                this.renderHomePage();
            }
        }, 0);
    }

    // --- Search Management ---
    handleSearch(query) {
        const lowerCaseQuery = query.trim().toLowerCase();
        if (!lowerCaseQuery) {
            this.renderHomePage();
            return;
        }

        const allCards = this.storage.getCards();
        const filteredCards = allCards.filter(card =>
            card.name.toLowerCase().includes(lowerCaseQuery) ||
            card.cardNumber.toLowerCase().includes(lowerCaseQuery)
        );

        this.renderHomePage(filteredCards);
    }

    // --- Theme Management ---
    loadAndApplyTheme() {
        const settings = this.storage.getSettings();
        const theme = settings.theme || 'light';
        this.applyTheme(theme);
        this.themeSelect.value = theme;
    }

    applyTheme(theme) {
        document.body.classList.toggle('dark-mode', theme === 'dark');
    }

    handleThemeChange(event) {
        const newTheme = event.target.value;
        this.applyTheme(newTheme);
        this.storage.saveSettings({ theme: newTheme });
    }

    // --- Backup & Restore ---
    handleBackup() {
        try {
            const dataStr = this.storage.exportData();
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `tesserapp-backup-${new Date().toISOString().slice(0,10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            alert('Backup creato con successo!');
        } catch (e) {
            console.error('Backup failed:', e);
            alert('Errore durante la creazione del backup.');
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            const success = this.storage.importData(content);

            if (success) {
                alert('Dati ripristinati con successo!');
                // Reload state
                this.loadAndApplyTheme();
                this.renderHomePage();
                this.showView('home');
            } else {
                alert('Errore: Il file di backup non è valido o è corrotto.');
            }
            // Reset the input so the same file can be selected again
            event.target.value = null;
        };
        reader.onerror = () => {
            alert('Errore nella lettura del file.');
            event.target.value = null;
        };
        reader.readAsText(file);
    }

    // --- Utilities ---
    escapeHTML(str) {
        const p = document.createElement('p');
        p.appendChild(document.createTextNode(str));
        return p.innerHTML;
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.tesserApp = new TesserApp();
});
