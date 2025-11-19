/**
 * PWA Module - Gestione Progressive Web App
 * Gestisce installazione, aggiornamenti, notifiche e funzionalità offline
 */

class PWAManager {
    constructor() {
        this.deferredPrompt = null;
        this.isInstalled = false;
        this.isOnline = navigator.onLine;
        this.updateAvailable = false;
        this.registration = null;
        
        // Configurazione PWA
        this.config = {
            appName: 'TesserApp',
            appVersion: '1.0.0',
            cacheName: 'tesserapp-v1.0.0',
            enableNotifications: true,
            enableBackgroundSync: true
        };
    }

    /**
     * Inizializza la PWA
     */
    async initialize() {
        try {
            console.log('Initializing PWA...');

            // Registra il service worker
            await this.registerServiceWorker();

            // Imposta gli event listeners
            this.setupEventListeners();

            // Verifica lo stato dell'installazione
            this.checkInstallationStatus();

            // Verifica la connettività
            this.checkConnectivity();

            console.log('PWA initialized successfully');
            return true;
        } catch (error) {
            console.error('Error initializing PWA:', error);
            return false;
        }
    }

    /**
     * Registra il service worker
     */
    async registerServiceWorker() {
        try {
            if ('serviceWorker' in navigator) {
                this.registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('Service Worker registered:', this.registration);

                // Gestisci aggiornamenti del service worker
                this.registration.addEventListener('updatefound', () => {
                    const newWorker = this.registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.updateAvailable = true;
                            this.showUpdateNotification();
                        }
                    });
                });

                return this.registration;
            } else {
                throw new Error('Service Worker not supported');
            }
        } catch (error) {
            console.error('Error registering Service Worker:', error);
            throw error;
        }
    }

    /**
     * Imposta gli event listeners
     */
    setupEventListeners() {
        // Event listener per l'installazione
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallPrompt();
        });

        // Event listener per l'installazione completata
        window.addEventListener('appinstalled', () => {
            this.isInstalled = true;
            this.deferredPrompt = null;
            this.hideInstallPrompt();
            this.showToast('App installata con successo!', 'success');
        });

        // Event listeners per la connettività
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.handleOnline();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.handleOffline();
        });

        // Event listener per i messaggi del service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
            this.handleServiceWorkerMessage(event.data);
        });
    }

    /**
     * Verifica lo stato dell'installazione
     */
    checkInstallationStatus() {
        // Verifica se l'app è installata
        if (window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true) {
            this.isInstalled = true;
            console.log('App is installed');
        }

        // Verifica se l'app può essere installata
        if (this.deferredPrompt) {
            this.showInstallPrompt();
        }
    }

    /**
     * Verifica la connettività
     */
    checkConnectivity() {
        this.isOnline = navigator.onLine;
        if (!this.isOnline) {
            this.handleOffline();
        }
    }

    /**
     * Mostra il prompt di installazione
     */
    showInstallPrompt() {
        const installButton = document.getElementById('installApp');
        if (installButton) {
            installButton.style.display = 'block';
            installButton.addEventListener('click', () => {
                this.installApp();
            });
        }
    }

    /**
     * Nasconde il prompt di installazione
     */
    hideInstallPrompt() {
        const installButton = document.getElementById('installApp');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }

    /**
     * Installa l'app
     */
    async installApp() {
        try {
            if (!this.deferredPrompt) {
                console.warn('Install prompt not available');
                return false;
            }

            // Mostra il prompt di installazione
            this.deferredPrompt.prompt();

            // Aspetta la risposta dell'utente
            const { outcome } = await this.deferredPrompt.userChoice;

            if (outcome === 'accepted') {
                console.log('User accepted the install prompt');
                this.showToast('Installazione in corso...', 'info');
            } else {
                console.log('User dismissed the install prompt');
                this.showToast('Installazione annullata', 'warning');
            }

            this.deferredPrompt = null;
            this.hideInstallPrompt();

            return outcome === 'accepted';
        } catch (error) {
            console.error('Error installing app:', error);
            this.showToast('Errore durante l\'installazione', 'error');
            return false;
        }
    }

    /**
     * Gestisce quando l'app va online
     */
    handleOnline() {
        console.log('App is online');
        this.showToast('Connessione ripristinata', 'success');
        
        // Sincronizza i dati se necessario
        this.syncData();
        
        // Aggiorna l'interfaccia
        document.body.classList.remove('offline');
    }

    /**
     * Gestisce quando l'app va offline
     */
    handleOffline() {
        console.log('App is offline');
        this.showToast('Modalità offline attiva', 'warning');
        
        // Aggiorna l'interfaccia
        document.body.classList.add('offline');
    }

    /**
     * Sincronizza i dati
     */
    async syncData() {
        try {
            if ('serviceWorker' in navigator && this.registration) {
                await this.registration.sync.register('background-sync');
                console.log('Background sync registered');
            }
        } catch (error) {
            console.error('Error registering background sync:', error);
        }
    }

    /**
     * Gestisce i messaggi del service worker
     */
    handleServiceWorkerMessage(data) {
        switch (data.type) {
            case 'UPDATE_AVAILABLE':
                this.updateAvailable = true;
                this.showUpdateNotification();
                break;
            case 'CACHE_UPDATED':
                console.log('Cache updated');
                break;
            default:
                console.log('Unknown message from service worker:', data);
        }
    }

    /**
     * Mostra notifica di aggiornamento
     */
    showUpdateNotification() {
        if (this.updateAvailable) {
            this.showToast('Nuova versione disponibile. Ricarica per aggiornare.', 'info', {
                action: 'Ricarica',
                onClick: () => this.updateApp()
            });
        }
    }

    /**
     * Aggiorna l'app
     */
    async updateApp() {
        try {
            if (this.registration && this.registration.waiting) {
                // Invia messaggio al service worker per aggiornare
                this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                
                // Ricarica la pagina
                window.location.reload();
            }
        } catch (error) {
            console.error('Error updating app:', error);
        }
    }

    /**
     * Richiede i permessi per le notifiche
     */
    async requestNotificationPermission() {
        try {
            if (!('Notification' in window)) {
                throw new Error('Notifications not supported');
            }

            if (Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                return permission === 'granted';
            }

            return Notification.permission === 'granted';
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    }

    /**
     * Invia una notifica
     */
    sendNotification(title, options = {}) {
        try {
            if (Notification.permission === 'granted' && this.config.enableNotifications) {
                const notification = new Notification(title, {
                    icon: '/icons/icon-192x192.png',
                    badge: '/icons/icon-72x72.png',
                    ...options
                });

                notification.addEventListener('click', () => {
                    window.focus();
                    notification.close();
                });

                return notification;
            }
        } catch (error) {
            console.error('Error sending notification:', error);
        }
    }

    /**
     * Mostra un toast notification
     */
    showToast(message, type = 'info', options = {}) {
        try {
            const toastContainer = document.getElementById('toastContainer');
            if (!toastContainer) return;

            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `
                <div class="toast-content">
                    <span class="toast-message">${message}</span>
                    ${options.action ? `<button class="toast-action">${options.action}</button>` : ''}
                    <button class="toast-close">&times;</button>
                </div>
            `;

            // Aggiungi event listeners
            const closeBtn = toast.querySelector('.toast-close');
            closeBtn.addEventListener('click', () => {
                toast.remove();
            });

            if (options.action && options.onClick) {
                const actionBtn = toast.querySelector('.toast-action');
                actionBtn.addEventListener('click', options.onClick);
            }

            // Aggiungi il toast al container
            toastContainer.appendChild(toast);

            // Mostra il toast
            setTimeout(() => {
                toast.classList.add('show');
            }, 100);

            // Rimuovi automaticamente dopo 5 secondi
            setTimeout(() => {
                toast.classList.remove('show');
                setTimeout(() => {
                    toast.remove();
                }, 300);
            }, 5000);

        } catch (error) {
            console.error('Error showing toast:', error);
        }
    }

    /**
     * Ottiene le informazioni sulla PWA
     */
    getPWAInfo() {
        return {
            isInstalled: this.isInstalled,
            isOnline: this.isOnline,
            updateAvailable: this.updateAvailable,
            canInstall: !!this.deferredPrompt,
            notificationPermission: Notification.permission,
            serviceWorkerSupported: 'serviceWorker' in navigator,
            ...this.config
        };
    }

    /**
     * Ottiene le statistiche della PWA
     */
    async getPWAStats() {
        try {
            const stats = {
                ...this.getPWAInfo(),
                cacheSize: 0,
                lastUpdate: null
            };

            // Ottieni informazioni sulla cache
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                let totalSize = 0;

                for (const cacheName of cacheNames) {
                    if (cacheName.includes('tesserapp')) {
                        const cache = await caches.open(cacheName);
                        const requests = await cache.keys();
                        
                        for (const request of requests) {
                            const response = await cache.match(request);
                            if (response) {
                                const blob = await response.blob();
                                totalSize += blob.size;
                            }
                        }
                    }
                }

                stats.cacheSize = totalSize;
            }

            // Ottieni data ultimo aggiornamento
            if (this.registration) {
                stats.lastUpdate = this.registration.updateTime;
            }

            return stats;
        } catch (error) {
            console.error('Error getting PWA stats:', error);
            return this.getPWAInfo();
        }
    }

    /**
     * Pulisce la cache
     */
    async clearCache() {
        try {
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                const tesserappCaches = cacheNames.filter(name => name.includes('tesserapp'));
                
                await Promise.all(
                    tesserappCaches.map(cacheName => caches.delete(cacheName))
                );

                console.log('Cache cleared successfully');
                this.showToast('Cache pulita con successo', 'success');
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error clearing cache:', error);
            this.showToast('Errore durante la pulizia della cache', 'error');
            return false;
        }
    }

    /**
     * Verifica se l'app può essere installata
     */
    canInstall() {
        return !!this.deferredPrompt;
    }

    /**
     * Verifica se l'app è installata
     */
    isAppInstalled() {
        return this.isInstalled;
    }

    /**
     * Verifica se l'app è online
     */
    isAppOnline() {
        return this.isOnline;
    }

    /**
     * Verifica se ci sono aggiornamenti disponibili
     */
    hasUpdateAvailable() {
        return this.updateAvailable;
    }

    /**
     * Configura la PWA
     */
    configure(config) {
        this.config = { ...this.config, ...config };
        console.log('PWA configured:', this.config);
    }

    /**
     * Pulisce le risorse
     */
    destroy() {
        // Rimuovi event listeners se necessario
        this.deferredPrompt = null;
        this.registration = null;
        console.log('PWA manager destroyed');
    }
}

// Esporta l'istanza singleton
const pwa = new PWAManager();

// Inizializza la PWA quando il DOM è caricato
document.addEventListener('DOMContentLoaded', () => {
    pwa.initialize();
}); 