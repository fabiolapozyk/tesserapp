/**
 * TesserApp - Main Application
 * Gestisce l'interfaccia utente, la navigazione e tutte le funzionalità dell'app
 */

class TesserApp {
    constructor() {
        this.currentView = 'home';
        this.currentCard = null;
        this.searchQuery = '';
        this.isLoading = false;
        
        // Elementi DOM
        this.elements = {};
        
        // Inizializza l'app
        this.initialize();
    }

    /**
     * Inizializza l'app
     */
    async initialize() {
        try {
            console.log('Initializing TesserApp...');
            
            // Inizializza gli elementi DOM
            this.initializeElements();
            
            // Imposta gli event listeners
            this.setupEventListeners();
            
            // Carica le impostazioni
            this.loadSettings();
            
            // Carica le carte
            this.loadCards();
            
            // Inizializza lo scanner
            await scanner.initialize();
            
            console.log('TesserApp initialized successfully');
            
        } catch (error) {
            console.error('Error initializing TesserApp:', error);
            this.showToast('Errore durante l\'inizializzazione dell\'app', 'error');
        }
    }

    /**
     * Inizializza gli elementi DOM
     */
    initializeElements() {
        this.elements = {
            // Views
            homeView: document.getElementById('homeView'),
            addCardView: document.getElementById('addCardView'),
            scannerView: document.getElementById('scannerView'),
            manualAddView: document.getElementById('manualAddView'),
            cardDetailView: document.getElementById('cardDetailView'),
            editCardView: document.getElementById('editCardView'),
            settingsView: document.getElementById('settingsView'),
            
            // Lists
            cardsList: document.getElementById('cardsList'),
            emptyState: document.getElementById('emptyState'),
            
            // Forms
            cardForm: document.getElementById('cardForm'),
            editCardForm: document.getElementById('editCardForm'),
            
            // Search
            searchBar: document.getElementById('searchBar'),
            searchInput: document.getElementById('searchInput'),
            searchToggle: document.getElementById('searchToggle'),
            searchClear: document.getElementById('searchClear'),
            
            // Buttons
            fab: document.getElementById('fab'),
            addFirstCard: document.getElementById('addFirstCard'),
            scanCardBtn: document.getElementById('scanCardBtn'),
            manualCardBtn: document.getElementById('manualCardBtn'),
            editCardBtn: document.getElementById('editCardBtn'),
            deleteCardBtn: document.getElementById('deleteCardBtn'),
            copyNumberBtn: document.getElementById('copyNumberBtn'),
            shareCardBtn: document.getElementById('shareCardBtn'),
            toggleFlash: document.getElementById('toggleFlash'),
            switchCamera: document.getElementById('switchCamera'),
            
            // Settings
            themeSetting: document.getElementById('themeSetting'),
            barcodeSizeSetting: document.getElementById('barcodeSizeSetting'),
            exportDataBtn: document.getElementById('exportDataBtn'),
            importDataBtn: document.getElementById('importDataBtn'),
            importFile: document.getElementById('importFile'),
            clearDataBtn: document.getElementById('clearDataBtn'),
            
            // Modals
            confirmModal: document.getElementById('confirmModal'),
            confirmTitle: document.getElementById('confirmTitle'),
            confirmMessage: document.getElementById('confirmMessage'),
            confirmOk: document.getElementById('confirmOk'),
            confirmCancel: document.getElementById('confirmCancel'),
            
            // Loading
            loadingOverlay: document.getElementById('loadingOverlay')
        };
    }

    /**
     * Imposta gli event listeners
     */
    setupEventListeners() {
        // FAB - Aggiungi carta
        this.elements.fab.addEventListener('click', () => {
            this.navigateTo('addCard');
        });

        // Aggiungi prima carta
        this.elements.addFirstCard.addEventListener('click', () => {
            this.navigateTo('addCard');
        });

        // Metodi di aggiunta carta
        this.elements.scanCardBtn.addEventListener('click', () => {
            this.navigateTo('scanner');
        });

        this.elements.manualCardBtn.addEventListener('click', () => {
            this.navigateTo('manualAdd');
        });

        // Form carta
        this.elements.cardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddCard();
        });

        // Form modifica carta
        this.elements.editCardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditCard();
        });

        // Azioni carta
        this.elements.editCardBtn.addEventListener('click', () => {
            this.navigateTo('editCard');
        });

        this.elements.deleteCardBtn.addEventListener('click', () => {
            this.showDeleteConfirmation();
        });

        this.elements.copyNumberBtn.addEventListener('click', () => {
            this.copyCardNumber();
        });

        this.elements.shareCardBtn.addEventListener('click', () => {
            this.shareCard();
        });

        // Controlli scanner
        this.elements.toggleFlash.addEventListener('click', () => {
            scanner.toggleFlash();
        });

        this.elements.switchCamera.addEventListener('click', () => {
            scanner.switchCamera();
        });

        // Ricerca
        this.elements.searchToggle.addEventListener('click', () => {
            this.toggleSearch();
        });

        this.elements.searchInput.addEventListener('input', (e) => {
            this.handleSearch(e.target.value);
        });

        this.elements.searchClear.addEventListener('click', () => {
            this.clearSearch();
        });

        // Tema
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Impostazioni
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => {
                this.navigateTo('settings');
            });
        }

        // Impostazioni form
        this.elements.themeSetting.addEventListener('change', (e) => {
            this.updateTheme(e.target.value);
        });

        this.elements.barcodeSizeSetting.addEventListener('change', (e) => {
            this.updateBarcodeSize(e.target.value);
        });

        // Esporta/Importa dati
        this.elements.exportDataBtn.addEventListener('click', () => {
            this.exportData();
        });

        this.elements.importDataBtn.addEventListener('click', () => {
            this.elements.importFile.click();
        });

        this.elements.importFile.addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        this.elements.clearDataBtn.addEventListener('click', () => {
            this.showClearDataConfirmation();
        });

        // Modal conferma
        this.elements.confirmOk.addEventListener('click', () => {
            this.handleConfirmAction();
        });

        this.elements.confirmCancel.addEventListener('click', () => {
            this.hideConfirmModal();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    /**
     * Carica le impostazioni
     */
    loadSettings() {
        try {
            const settings = storage.getSettings();
            
            // Applica tema
            this.updateTheme(settings.theme);
            
            // Applica dimensione codici
            this.updateBarcodeSize(settings.barcodeSize);
            
            // Aggiorna UI
            this.updateSettingsUI(settings);
            
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    }

    /**
     * Carica le carte
     */
    loadCards() {
        try {
            const cards = storage.getCards();
            this.renderCards(cards);
        } catch (error) {
            console.error('Error loading cards:', error);
        }
    }

    /**
     * Renderizza le carte
     */
    renderCards(cards) {
        const cardsList = this.elements.cardsList;
        const emptyState = this.elements.emptyState;

        if (!cards || cards.length === 0) {
            cardsList.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');
        
        // Ordina le carte (preferite prima, poi per data)
        const sortedCards = cards.sort((a, b) => {
            if (a.favorite && !b.favorite) return -1;
            if (!a.favorite && b.favorite) return 1;
            return new Date(b.lastUsed) - new Date(a.lastUsed);
        });

        cardsList.innerHTML = sortedCards.map(card => this.createCardHTML(card)).join('');
        
        // Aggiungi event listeners alle carte
        this.addCardEventListeners();
    }

    /**
     * Crea l'HTML per una carta
     */
    createCardHTML(card) {
        const lastUsed = new Date(card.lastUsed).toLocaleDateString('it-IT');
        const favoriteIcon = card.favorite ? 'fas fa-heart' : 'far fa-heart';
        const favoriteClass = card.favorite ? 'active' : '';
        
        return `
            <div class="card" data-card-id="${card.id}">
                <div class="card-header">
                    <h3 class="card-name">${this.escapeHTML(card.name)}</h3>
                    <button class="card-favorite ${favoriteClass}" data-card-id="${card.id}">
                        <i class="${favoriteIcon}"></i>
                    </button>
                </div>
                <p class="card-number">${this.escapeHTML(card.cardNumber)}</p>
                <div class="card-meta">
                    <span class="card-category">${this.escapeHTML(card.category)}</span>
                    <span class="card-date">Ultimo uso: ${lastUsed}</span>
                </div>
            </div>
        `;
    }

    /**
     * Aggiunge event listeners alle carte
     */
    addCardEventListeners() {
        // Click sulla carta
        document.querySelectorAll('.card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.card-favorite')) {
                    const cardId = card.dataset.cardId;
                    this.openCardDetail(cardId);
                }
            });
        });

        // Toggle preferito
        document.querySelectorAll('.card-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const cardId = btn.dataset.cardId;
                this.toggleFavorite(cardId);
            });
        });
    }

    /**
     * Naviga tra le viste
     */
    navigateTo(view) {
        try {
            // Nascondi tutte le viste
            document.querySelectorAll('.view').forEach(v => {
                v.classList.remove('active');
            });

            // Mostra la vista richiesta
            const targetView = document.getElementById(view + 'View');
            if (targetView) {
                targetView.classList.add('active');
                this.currentView = view;
                
                // Azioni specifiche per vista
                this.handleViewChange(view);
            }

        } catch (error) {
            console.error('Error navigating to view:', error);
        }
    }

    /**
     * Gestisce il cambio di vista
     */
    handleViewChange(view) {
        switch (view) {
            case 'home':
                this.loadCards();
                break;
            case 'scanner':
                this.startScanner();
                break;
            case 'cardDetail':
                this.loadCardDetail();
                break;
            case 'editCard':
                this.loadEditForm();
                break;
            case 'settings':
                this.loadSettingsView();
                break;
        }
    }

    /**
     * Avvia lo scanner
     */
    async startScanner() {
        try {
            this.showLoading('Avvio scanner...');
            
            const success = await scanner.startScanning(
                (result) => {
                    this.handleScanResult(result);
                },
                (error) => {
                    this.handleScanError(error);
                }
            );

            this.hideLoading();

            if (!success) {
                this.showToast('Errore nell\'avvio dello scanner', 'error');
            }

        } catch (error) {
            this.hideLoading();
            console.error('Error starting scanner:', error);
            this.showToast('Errore nell\'avvio dello scanner', 'error');
        }
    }

    /**
     * Gestisce il risultato della scansione
     */
    handleScanResult(result) {
        try {
            console.log('Scan result:', result);
            
            // Prepopola il form con i dati scansionati
            this.populateFormFromScan(result);
            
            // Vai al form di inserimento manuale
            this.navigateTo('manualAdd');
            
            this.showToast('Codice scansionato con successo!', 'success');
            
        } catch (error) {
            console.error('Error handling scan result:', error);
            this.showToast('Errore nella gestione del risultato', 'error');
        }
    }

    /**
     * Gestisce l'errore della scansione
     */
    handleScanError(error) {
        console.error('Scan error:', error);
        this.showToast(error, 'error');
    }

    /**
     * Popola il form con i dati scansionati
     */
    populateFormFromScan(result) {
        try {
            const cardName = document.getElementById('cardName');
            const cardNumber = document.getElementById('cardNumber');
            
            if (cardNumber) {
                cardNumber.value = result.text;
            }
            
            // Prova a determinare il nome dal tipo di codice
            if (cardName && !cardName.value) {
                const suggestedName = this.suggestCardName(result.barcodeType);
                cardName.value = suggestedName;
            }
            
        } catch (error) {
            console.error('Error populating form from scan:', error);
        }
    }

    /**
     * Suggerisce un nome per la carta basato sul tipo di codice
     */
    suggestCardName(barcodeType) {
        const suggestions = {
            'EAN_13': 'Supermercato',
            'EAN_8': 'Supermercato',
            'UPC_A': 'Supermercato',
            'UPC_E': 'Supermercato',
            'CODE_128': 'Carta Fedeltà',
            'CODE_39': 'Carta Fedeltà',
            'QR_CODE': 'QR Code'
        };
        
        return suggestions[barcodeType] || 'Carta Fedeltà';
    }

    /**
     * Gestisce l'aggiunta di una carta
     */
    async handleAddCard() {
        try {
            this.showLoading('Salvataggio carta...');
            
            const formData = new FormData(this.elements.cardForm);
            const cardData = {
                name: formData.get('name'),
                cardNumber: formData.get('cardNumber'),
                category: formData.get('category'),
                color: formData.get('color'),
                notes: formData.get('notes'),
                favorite: false
            };

            // Validazione
            if (!cardData.name || !cardData.cardNumber) {
                throw new Error('Nome e numero carta sono obbligatori');
            }

            // Aggiungi la carta
            const newCard = storage.addCard(cardData);
            
            if (newCard) {
                this.showToast('Carta aggiunta con successo!', 'success');
                this.elements.cardForm.reset();
                this.navigateTo('home');
            } else {
                throw new Error('Errore nel salvataggio della carta');
            }

        } catch (error) {
            console.error('Error adding card:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Apre il dettaglio di una carta
     */
    openCardDetail(cardId) {
        try {
            this.currentCard = storage.getCard(cardId);
            if (this.currentCard) {
                // Aggiorna la data di ultimo utilizzo
                storage.updateLastUsed(cardId);
                
                // Vai alla vista dettaglio
                this.navigateTo('cardDetail');
            }
        } catch (error) {
            console.error('Error opening card detail:', error);
            this.showToast('Errore nell\'apertura della carta', 'error');
        }
    }

    /**
     * Carica il dettaglio della carta
     */
    loadCardDetail() {
        try {
            if (!this.currentCard) return;

            const cardDetailInfo = document.getElementById('cardDetailInfo');
            const barcodeNumber = document.getElementById('barcodeNumber');
            const barcodeType = document.getElementById('barcodeType');
            const barcodeDisplay = document.getElementById('barcodeDisplay');

            // Popola le informazioni
            cardDetailInfo.innerHTML = `
                <h3>${this.escapeHTML(this.currentCard.name)}</h3>
                <p><strong>Categoria:</strong> ${this.escapeHTML(this.currentCard.category)}</p>
                <p><strong>Aggiunta:</strong> ${new Date(this.currentCard.dateAdded).toLocaleDateString('it-IT')}</p>
                <p><strong>Ultimo uso:</strong> ${new Date(this.currentCard.lastUsed).toLocaleDateString('it-IT')}</p>
                ${this.currentCard.notes ? `<p><strong>Note:</strong> ${this.escapeHTML(this.currentCard.notes)}</p>` : ''}
            `;

            // Popola il codice a barre
            barcodeNumber.textContent = this.currentCard.cardNumber;
            barcodeType.textContent = this.currentCard.barcodeType || 'CODE_128';

            // Genera il codice a barre
            this.generateBarcodeDisplay(barcodeDisplay, this.currentCard.cardNumber);

        } catch (error) {
            console.error('Error loading card detail:', error);
        }
    }

    /**
     * Genera la visualizzazione del codice a barre
     */
    generateBarcodeDisplay(container, text) {
        try {
            const canvas = scanner.generateBarcode(text);
            if (canvas) {
                container.innerHTML = '';
                container.appendChild(canvas);
            } else {
                container.innerHTML = '<p>Errore nella generazione del codice</p>';
            }
        } catch (error) {
            console.error('Error generating barcode display:', error);
            container.innerHTML = '<p>Errore nella generazione del codice</p>';
        }
    }

    /**
     * Carica il form di modifica
     */
    loadEditForm() {
        try {
            if (!this.currentCard) return;

            // Popola il form con i dati della carta
            const form = this.elements.editCardForm;
            form.innerHTML = this.elements.cardForm.innerHTML; // Copia la struttura

            // Popola i campi
            form.querySelector('[name="name"]').value = this.currentCard.name;
            form.querySelector('[name="cardNumber"]').value = this.currentCard.cardNumber;
            form.querySelector('[name="category"]').value = this.currentCard.category;
            form.querySelector('[name="color"]').value = this.currentCard.color;
            form.querySelector('[name="notes"]').value = this.currentCard.notes || '';

        } catch (error) {
            console.error('Error loading edit form:', error);
        }
    }

    /**
     * Gestisce la modifica di una carta
     */
    async handleEditCard() {
        try {
            this.showLoading('Aggiornamento carta...');
            
            const formData = new FormData(this.elements.editCardForm);
            const updates = {
                name: formData.get('name'),
                cardNumber: formData.get('cardNumber'),
                category: formData.get('category'),
                color: formData.get('color'),
                notes: formData.get('notes')
            };

            // Validazione
            if (!updates.name || !updates.cardNumber) {
                throw new Error('Nome e numero carta sono obbligatori');
            }

            // Aggiorna la carta
            const success = storage.updateCard(this.currentCard.id, updates);
            
            if (success) {
                this.showToast('Carta aggiornata con successo!', 'success');
                this.navigateTo('cardDetail');
            } else {
                throw new Error('Errore nell\'aggiornamento della carta');
            }

        } catch (error) {
            console.error('Error editing card:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Toggle preferito per una carta
     */
    async toggleFavorite(cardId) {
        try {
            const success = storage.toggleFavorite(cardId);
            if (success) {
                this.loadCards(); // Ricarica per aggiornare l'UI
            }
        } catch (error) {
            console.error('Error toggling favorite:', error);
        }
    }

    /**
     * Copia il numero della carta
     */
    copyCardNumber() {
        try {
            if (!this.currentCard) return;

            navigator.clipboard.writeText(this.currentCard.cardNumber).then(() => {
                this.showToast('Numero copiato negli appunti!', 'success');
            }).catch(() => {
                this.showToast('Errore nella copia del numero', 'error');
            });
        } catch (error) {
            console.error('Error copying card number:', error);
        }
    }

    /**
     * Condividi la carta
     */
    shareCard() {
        try {
            if (!this.currentCard || !navigator.share) {
                this.copyCardNumber();
                return;
            }

            navigator.share({
                title: this.currentCard.name,
                text: `Carta fedeltà: ${this.currentCard.cardNumber}`,
                url: window.location.href
            }).catch(() => {
                this.copyCardNumber();
            });
        } catch (error) {
            console.error('Error sharing card:', error);
            this.copyCardNumber();
        }
    }

    /**
     * Gestisce la ricerca
     */
    handleSearch(query) {
        try {
            this.searchQuery = query;
            const cards = storage.searchCards(query);
            this.renderCards(cards);
        } catch (error) {
            console.error('Error handling search:', error);
        }
    }

    /**
     * Toggle barra di ricerca
     */
    toggleSearch() {
        const searchBar = this.elements.searchBar;
        searchBar.classList.toggle('hidden');
        
        if (!searchBar.classList.contains('hidden')) {
            this.elements.searchInput.focus();
        }
    }

    /**
     * Pulisce la ricerca
     */
    clearSearch() {
        this.elements.searchInput.value = '';
        this.searchQuery = '';
        this.loadCards();
    }

    /**
     * Toggle tema
     */
    toggleTheme() {
        try {
            const settings = storage.getSettings();
            const newTheme = settings.theme === 'dark' ? 'light' : 'dark';
            this.updateTheme(newTheme);
        } catch (error) {
            console.error('Error toggling theme:', error);
        }
    }

    /**
     * Aggiorna il tema
     */
    updateTheme(theme) {
        try {
            document.documentElement.setAttribute('data-theme', theme);
            
            // Salva nelle impostazioni
            const settings = storage.getSettings();
            settings.theme = theme;
            storage.saveSettings(settings);
            
            // Aggiorna l'icona
            const themeToggle = document.getElementById('themeToggle');
            if (themeToggle) {
                const icon = themeToggle.querySelector('i');
                icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
            
        } catch (error) {
            console.error('Error updating theme:', error);
        }
    }

    /**
     * Aggiorna la dimensione dei codici a barre
     */
    updateBarcodeSize(size) {
        try {
            const settings = storage.getSettings();
            settings.barcodeSize = size;
            storage.saveSettings(settings);
            
            // Aggiorna l'UI se siamo nella vista dettaglio
            if (this.currentView === 'cardDetail' && this.currentCard) {
                this.loadCardDetail();
            }
            
        } catch (error) {
            console.error('Error updating barcode size:', error);
        }
    }

    /**
     * Aggiorna l'UI delle impostazioni
     */
    updateSettingsUI(settings) {
        try {
            if (this.elements.themeSetting) {
                this.elements.themeSetting.value = settings.theme;
            }
            if (this.elements.barcodeSizeSetting) {
                this.elements.barcodeSizeSetting.value = settings.barcodeSize;
            }
        } catch (error) {
            console.error('Error updating settings UI:', error);
        }
    }

    /**
     * Carica la vista impostazioni
     */
    loadSettingsView() {
        try {
            const settings = storage.getSettings();
            this.updateSettingsUI(settings);
        } catch (error) {
            console.error('Error loading settings view:', error);
        }
    }

    /**
     * Esporta i dati
     */
    exportData() {
        try {
            const data = storage.exportData();
            if (data) {
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `tesserapp_backup_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                
                this.showToast('Dati esportati con successo!', 'success');
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showToast('Errore nell\'esportazione dei dati', 'error');
        }
    }

    /**
     * Importa i dati
     */
    async importData(file) {
        try {
            if (!file) return;

            this.showLoading('Importazione dati...');
            
            const text = await file.text();
            await storage.importData(text);
            
            this.showToast('Dati importati con successo!', 'success');
            this.loadCards();
            
        } catch (error) {
            console.error('Error importing data:', error);
            this.showToast(`Errore nell'importazione: ${error.message}`, 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Mostra conferma eliminazione
     */
    showDeleteConfirmation() {
        this.showConfirmModal(
            'Elimina Carta',
            'Sei sicuro di voler eliminare questa carta? L\'azione non può essere annullata.',
            'deleteCard'
        );
    }

    /**
     * Mostra conferma cancellazione dati
     */
    showClearDataConfirmation() {
        this.showConfirmModal(
            'Cancella Tutti i Dati',
            'Sei sicuro di voler cancellare tutti i dati? Questa azione non può essere annullata.',
            'clearData'
        );
    }

    /**
     * Mostra modal di conferma
     */
    showConfirmModal(title, message, action) {
        this.elements.confirmTitle.textContent = title;
        this.elements.confirmMessage.textContent = message;
        this.elements.confirmModal.dataset.action = action;
        this.elements.confirmModal.classList.remove('hidden');
    }

    /**
     * Nasconde modal di conferma
     */
    hideConfirmModal() {
        this.elements.confirmModal.classList.add('hidden');
    }

    /**
     * Gestisce l'azione di conferma
     */
    handleConfirmAction() {
        const action = this.elements.confirmModal.dataset.action;
        
        switch (action) {
            case 'deleteCard':
                this.deleteCard();
                break;
            case 'clearData':
                this.clearData();
                break;
        }
        
        this.hideConfirmModal();
    }

    /**
     * Elimina la carta corrente
     */
    async deleteCard() {
        try {
            if (!this.currentCard) return;

            this.showLoading('Eliminazione carta...');
            
            const success = storage.deleteCard(this.currentCard.id);
            
            if (success) {
                this.showToast('Carta eliminata con successo!', 'success');
                this.navigateTo('home');
            } else {
                throw new Error('Errore nell\'eliminazione della carta');
            }

        } catch (error) {
            console.error('Error deleting card:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Cancella tutti i dati
     */
    async clearData() {
        try {
            this.showLoading('Cancellazione dati...');
            
            const success = storage.clearAllData();
            
            if (success) {
                this.showToast('Tutti i dati sono stati cancellati!', 'success');
                this.navigateTo('home');
                this.loadCards();
            } else {
                throw new Error('Errore nella cancellazione dei dati');
            }

        } catch (error) {
            console.error('Error clearing data:', error);
            this.showToast(error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    /**
     * Gestisce le scorciatoie da tastiera
     */
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + N: Nuova carta
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.navigateTo('addCard');
        }
        
        // Ctrl/Cmd + F: Ricerca
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            this.toggleSearch();
        }
        
        // Escape: Chiudi modali/ricerca
        if (e.key === 'Escape') {
            this.hideConfirmModal();
            if (!this.elements.searchBar.classList.contains('hidden')) {
                this.toggleSearch();
            }
        }
    }

    /**
     * Mostra loading overlay
     */
    showLoading(message = 'Caricamento...') {
        this.isLoading = true;
        this.elements.loadingOverlay.classList.remove('hidden');
        this.elements.loadingOverlay.querySelector('p').textContent = message;
    }

    /**
     * Nasconde loading overlay
     */
    hideLoading() {
        this.isLoading = false;
        this.elements.loadingOverlay.classList.add('hidden');
    }

    /**
     * Mostra toast notification
     */
    showToast(message, type = 'info') {
        pwa.showToast(message, type);
    }

    /**
     * Escape HTML per prevenire XSS
     */
    escapeHTML(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Inizializza l'app quando il DOM è caricato
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TesserApp();
}); 