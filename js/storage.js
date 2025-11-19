/**
 * Storage Module - Gestione persistenza dati
 * Gestisce il salvataggio e caricamento delle carte fedeltà nel localStorage
 */

class StorageManager {
    constructor() {
        this.STORAGE_KEY = 'tesserapp_data';
        this.SETTINGS_KEY = 'tesserapp_settings';
        this.DEFAULT_SETTINGS = {
            theme: 'auto',
            barcodeSize: 'medium',
            lastSync: null,
            version: '1.0.0'
        };
    }

    /**
     * Inizializza lo storage con dati di default se necessario
     */
    initialize() {
        try {
            // Verifica se esistono dati salvati
            const data = this.getData();
            if (!data) {
                this.saveData({
                    cards: [],
                    settings: this.DEFAULT_SETTINGS,
                    version: '1.0.0'
                });
            }

            // Verifica se esistono impostazioni salvate
            const settings = this.getSettings();
            if (!settings) {
                this.saveSettings(this.DEFAULT_SETTINGS);
            }

            console.log('Storage initialized successfully');
            return true;
        } catch (error) {
            console.error('Error initializing storage:', error);
            return false;
        }
    }

    /**
     * Ottiene tutti i dati salvati
     */
    getData() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error getting data from storage:', error);
            return null;
        }
    }

    /**
     * Salva tutti i dati
     */
    saveData(data) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving data to storage:', error);
            return false;
        }
    }

    /**
     * Ottiene le impostazioni
     */
    getSettings() {
        try {
            const settings = localStorage.getItem(this.SETTINGS_KEY);
            return settings ? JSON.parse(settings) : this.DEFAULT_SETTINGS;
        } catch (error) {
            console.error('Error getting settings from storage:', error);
            return this.DEFAULT_SETTINGS;
        }
    }

    /**
     * Salva le impostazioni
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving settings to storage:', error);
            return false;
        }
    }

    /**
     * Ottiene tutte le carte fedeltà
     */
    getCards() {
        try {
            const data = this.getData();
            return data ? data.cards : [];
        } catch (error) {
            console.error('Error getting cards from storage:', error);
            return [];
        }
    }

    /**
     * Salva tutte le carte fedeltà
     */
    saveCards(cards) {
        try {
            const data = this.getData() || { cards: [], settings: this.DEFAULT_SETTINGS };
            data.cards = cards;
            data.lastUpdated = new Date().toISOString();
            return this.saveData(data);
        } catch (error) {
            console.error('Error saving cards to storage:', error);
            return false;
        }
    }

    /**
     * Aggiunge una nuova carta
     */
    addCard(card) {
        try {
            const cards = this.getCards();
            const newCard = {
                ...card,
                id: this.generateId(),
                dateAdded: new Date().toISOString(),
                lastUsed: new Date().toISOString()
            };
            
            cards.push(newCard);
            const success = this.saveCards(cards);
            
            if (success) {
                console.log('Card added successfully:', newCard.id);
                return newCard;
            }
            return null;
        } catch (error) {
            console.error('Error adding card:', error);
            return null;
        }
    }

    /**
     * Aggiorna una carta esistente
     */
    updateCard(cardId, updates) {
        try {
            const cards = this.getCards();
            const cardIndex = cards.findIndex(card => card.id === cardId);
            
            if (cardIndex === -1) {
                console.error('Card not found:', cardId);
                return false;
            }

            cards[cardIndex] = {
                ...cards[cardIndex],
                ...updates,
                lastUpdated: new Date().toISOString()
            };

            const success = this.saveCards(cards);
            
            if (success) {
                console.log('Card updated successfully:', cardId);
                return cards[cardIndex];
            }
            return false;
        } catch (error) {
            console.error('Error updating card:', error);
            return false;
        }
    }

    /**
     * Elimina una carta
     */
    deleteCard(cardId) {
        try {
            const cards = this.getCards();
            const filteredCards = cards.filter(card => card.id !== cardId);
            
            if (filteredCards.length === cards.length) {
                console.error('Card not found for deletion:', cardId);
                return false;
            }

            const success = this.saveCards(filteredCards);
            
            if (success) {
                console.log('Card deleted successfully:', cardId);
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting card:', error);
            return false;
        }
    }

    /**
     * Ottiene una carta specifica per ID
     */
    getCard(cardId) {
        try {
            const cards = this.getCards();
            return cards.find(card => card.id === cardId) || null;
        } catch (error) {
            console.error('Error getting card:', error);
            return null;
        }
    }

    /**
     * Cerca carte per nome o numero
     */
    searchCards(query) {
        try {
            const cards = this.getCards();
            const lowerQuery = query.toLowerCase();
            
            return cards.filter(card => 
                card.name.toLowerCase().includes(lowerQuery) ||
                card.cardNumber.toLowerCase().includes(lowerQuery) ||
                (card.notes && card.notes.toLowerCase().includes(lowerQuery))
            );
        } catch (error) {
            console.error('Error searching cards:', error);
            return [];
        }
    }

    /**
     * Filtra carte per categoria
     */
    filterCardsByCategory(category) {
        try {
            const cards = this.getCards();
            if (category === 'all') {
                return cards;
            }
            return cards.filter(card => card.category === category);
        } catch (error) {
            console.error('Error filtering cards by category:', error);
            return [];
        }
    }

    /**
     * Ottiene le carte preferite
     */
    getFavoriteCards() {
        try {
            const cards = this.getCards();
            return cards.filter(card => card.favorite);
        } catch (error) {
            console.error('Error getting favorite cards:', error);
            return [];
        }
    }

    /**
     * Aggiorna la data di ultimo utilizzo di una carta
     */
    updateLastUsed(cardId) {
        try {
            return this.updateCard(cardId, {
                lastUsed: new Date().toISOString()
            });
        } catch (error) {
            console.error('Error updating last used:', error);
            return false;
        }
    }

    /**
     * Toggle preferito per una carta
     */
    toggleFavorite(cardId) {
        try {
            const card = this.getCard(cardId);
            if (!card) {
                return false;
            }

            return this.updateCard(cardId, {
                favorite: !card.favorite
            });
        } catch (error) {
            console.error('Error toggling favorite:', error);
            return false;
        }
    }

    /**
     * Esporta tutti i dati
     */
    exportData() {
        try {
            const data = this.getData();
            const settings = this.getSettings();
            
            const exportData = {
                cards: data ? data.cards : [],
                settings: settings,
                exportDate: new Date().toISOString(),
                version: '1.0.0'
            };

            return JSON.stringify(exportData, null, 2);
        } catch (error) {
            console.error('Error exporting data:', error);
            return null;
        }
    }

    /**
     * Importa dati
     */
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Validazione struttura dati
            if (!data.cards || !Array.isArray(data.cards)) {
                throw new Error('Invalid data structure: cards array missing');
            }

            // Validazione carte
            for (const card of data.cards) {
                if (!card.name || !card.cardNumber) {
                    throw new Error('Invalid card data: missing required fields');
                }
            }

            // Salvataggio dati
            const success = this.saveCards(data.cards);
            
            if (data.settings) {
                this.saveSettings(data.settings);
            }

            if (success) {
                console.log('Data imported successfully');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error importing data:', error);
            throw error;
        }
    }

    /**
     * Cancella tutti i dati
     */
    clearAllData() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
            console.log('All data cleared successfully');
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    /**
     * Ottiene statistiche sui dati
     */
    getStats() {
        try {
            const cards = this.getCards();
            const settings = this.getSettings();
            
            const stats = {
                totalCards: cards.length,
                favoriteCards: cards.filter(card => card.favorite).length,
                categories: {},
                lastAdded: null,
                mostUsed: null
            };

            // Statistiche per categoria
            cards.forEach(card => {
                stats.categories[card.category] = (stats.categories[card.category] || 0) + 1;
            });

            // Ultima carta aggiunta
            if (cards.length > 0) {
                const sortedByDate = [...cards].sort((a, b) => 
                    new Date(b.dateAdded) - new Date(a.dateAdded)
                );
                stats.lastAdded = sortedByDate[0];
            }

            // Carta più utilizzata
            if (cards.length > 0) {
                const sortedByUsage = [...cards].sort((a, b) => 
                    new Date(b.lastUsed) - new Date(a.lastUsed)
                );
                stats.mostUsed = sortedByUsage[0];
            }

            return stats;
        } catch (error) {
            console.error('Error getting stats:', error);
            return null;
        }
    }

    /**
     * Verifica se lo storage è disponibile
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Ottiene lo spazio utilizzato nello storage
     */
    getStorageUsage() {
        try {
            const data = this.getData();
            const settings = this.getSettings();
            
            const dataSize = JSON.stringify(data).length;
            const settingsSize = JSON.stringify(settings).length;
            const totalSize = dataSize + settingsSize;
            
            return {
                dataSize,
                settingsSize,
                totalSize,
                dataSizeKB: (dataSize / 1024).toFixed(2),
                settingsSizeKB: (settingsSize / 1024).toFixed(2),
                totalSizeKB: (totalSize / 1024).toFixed(2)
            };
        } catch (error) {
            console.error('Error getting storage usage:', error);
            return null;
        }
    }

    /**
     * Genera un ID univoco
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Backup automatico dei dati
     */
    createBackup() {
        try {
            const data = this.exportData();
            if (data) {
                const backupKey = `tesserapp_backup_${Date.now()}`;
                localStorage.setItem(backupKey, data);
                
                // Mantieni solo gli ultimi 5 backup
                this.cleanOldBackups();
                
                console.log('Backup created successfully');
                return backupKey;
            }
            return null;
        } catch (error) {
            console.error('Error creating backup:', error);
            return null;
        }
    }

    /**
     * Pulisce i backup vecchi
     */
    cleanOldBackups() {
        try {
            const backupKeys = Object.keys(localStorage)
                .filter(key => key.startsWith('tesserapp_backup_'))
                .sort()
                .reverse();

            // Mantieni solo gli ultimi 5 backup
            if (backupKeys.length > 5) {
                backupKeys.slice(5).forEach(key => {
                    localStorage.removeItem(key);
                });
            }
        } catch (error) {
            console.error('Error cleaning old backups:', error);
        }
    }

    /**
     * Ripristina da backup
     */
    restoreFromBackup(backupKey) {
        try {
            const backupData = localStorage.getItem(backupKey);
            if (backupData) {
                return this.importData(backupData);
            }
            return false;
        } catch (error) {
            console.error('Error restoring from backup:', error);
            return false;
        }
    }
}

// Esporta l'istanza singleton
const storage = new StorageManager();

// Inizializza lo storage quando il modulo viene caricato
storage.initialize(); 