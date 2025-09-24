class TesserAppStorage {
    constructor() {
        this.CARDS_KEY = 'tesserapp_cards';
        this.SETTINGS_KEY = 'tesserapp_settings';
        this._init();
    }

    // Initialize with default data if none exists
    _init() {
        if (!localStorage.getItem(this.CARDS_KEY)) {
            localStorage.setItem(this.CARDS_KEY, JSON.stringify([]));
        }
        if (!localStorage.getItem(this.SETTINGS_KEY)) {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify({ theme: 'light' }));
        }
    }

    // --- Card Methods ---

    getCards() {
        try {
            const cards = localStorage.getItem(this.CARDS_KEY);
            return cards ? JSON.parse(cards) : [];
        } catch (e) {
            console.error("Error getting cards:", e);
            return [];
        }
    }

    saveCards(cards) {
        try {
            localStorage.setItem(this.CARDS_KEY, JSON.stringify(cards));
        } catch (e) {
            console.error("Error saving cards:", e);
        }
    }

    getCard(id) {
        const cards = this.getCards();
        return cards.find(card => card.id === id);
    }

    saveCard(cardData) {
        const cards = this.getCards();
        if (cardData.id) {
            // Update existing card
            const index = cards.findIndex(c => c.id === cardData.id);
            if (index !== -1) {
                cards[index] = { ...cards[index], ...cardData };
            }
        } else {
            // Add new card
            cardData.id = this._generateUUID();
            cardData.dateAdded = new Date().toISOString();
            cards.push(cardData);
        }
        this.saveCards(cards);
        return cardData;
    }

    deleteCard(id) {
        let cards = this.getCards();
        cards = cards.filter(card => card.id !== id);
        this.saveCards(cards);
    }

    // --- Settings Methods ---

    getSettings() {
        try {
            const settings = localStorage.getItem(this.SETTINGS_KEY);
            return settings ? JSON.parse(settings) : { theme: 'light' };
        } catch (e) {
            console.error("Error getting settings:", e);
            return { theme: 'light' };
        }
    }

    saveSettings(settings) {
        try {
            const currentSettings = this.getSettings();
            const newSettings = { ...currentSettings, ...settings };
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(newSettings));
        } catch (e) {
            console.error("Error saving settings:", e);
        }
    }

    // --- Utility Methods ---

    _generateUUID() {
        return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
            (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
        );
    }

    // Backup and Restore
    exportData() {
        const data = {
            cards: this.getCards(),
            settings: this.getSettings()
        };
        return JSON.stringify(data, null, 2);
    }

    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.cards && data.settings) {
                this.saveCards(data.cards);
                this.saveSettings(data.settings);
                return true;
            }
            return false;
        } catch (e) {
            console.error("Error importing data:", e);
            return false;
        }
    }
}
