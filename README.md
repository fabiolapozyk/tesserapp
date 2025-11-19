# TesserApp - Gestione Carte Fedeltà

Una Progressive Web App (PWA) moderna per gestire le carte fedeltà dei supermercati in modo semplice e sicuro.

## 🚀 Caratteristiche

### ✨ Funzionalità Core
- **Scansione Codici**: Scansiona codici a barre e QR tramite fotocamera
- **Inserimento Manuale**: Aggiungi carte inserendo manualmente i dati
- **Storage Locale**: Tutti i dati salvati localmente sul dispositivo
- **Visualizzazione Ottimizzata**: Codici a barre ottimizzati per la scansione
- **Ricerca Avanzata**: Cerca tra le tue carte per nome o numero
- **Gestione Completa**: Aggiungi, modifica, elimina e organizza le carte

### 📱 PWA Features
- **Installabile**: Installa come app nativa sul dispositivo
- **Offline**: Funziona completamente offline
- **Responsive**: Design ottimizzato per mobile e desktop
- **Temi**: Supporto per tema chiaro, scuro e automatico
- **Notifiche**: Sistema di notifiche integrato

### 🎨 Design & UX
- **Material Design**: Interfaccia moderna e pulita
- **Animazioni Fluide**: Transizioni e feedback visivo
- **Accessibilità**: Supporto completo per screen reader e navigazione da tastiera
- **Mobile-First**: Ottimizzato per smartphone

## 🛠️ Tecnologie

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **PWA**: Service Worker, Web App Manifest, Cache API
- **Scanner**: ZXing.js per lettura codici a barre/QR
- **Storage**: LocalStorage per persistenza dati
- **Camera**: MediaDevices API per accesso fotocamera
- **Icons**: Font Awesome per icone

## 📦 Installazione

### Prerequisiti
- Browser moderno con supporto PWA
- Server web (per HTTPS in produzione)

### Setup Locale
1. Clona il repository:
```bash
git clone https://github.com/yourusername/tesserapp.git
cd tesserapp
```

2. Avvia un server locale:
```bash
# Con Python
python -m http.server 8000

# Con Node.js
npx serve .

# Con PHP
php -S localhost:8000
```

3. Apri il browser su `http://localhost:8000`

### Deploy Produzione
1. Carica i file su un server web con HTTPS
2. Verifica che il service worker sia registrato
3. Testa l'installazione PWA

## 📱 Utilizzo

### Aggiungere una Carta

#### Metodo 1: Scansione
1. Tocca il pulsante "+" (FAB)
2. Seleziona "Scansiona Codice"
3. Concedi i permessi per la fotocamera
4. Posiziona il codice a barre nel riquadro
5. Conferma i dati e salva

#### Metodo 2: Inserimento Manuale
1. Tocca il pulsante "+" (FAB)
2. Seleziona "Inserimento Manuale"
3. Compila i campi richiesti
4. Salva la carta

### Gestire le Carte
- **Visualizzare**: Tocca una carta per vedere i dettagli
- **Modificare**: Tocca l'icona di modifica nella vista dettaglio
- **Eliminare**: Tocca l'icona del cestino nella vista dettaglio
- **Preferiti**: Tocca l'icona del cuore per aggiungere ai preferiti
- **Cercare**: Usa la barra di ricerca per trovare carte specifiche

### Impostazioni
- **Tema**: Cambia tra chiaro, scuro e automatico
- **Dimensione Codici**: Regola la dimensione dei codici a barre
- **Esporta/Importa**: Backup e ripristino dei dati
- **Pulisci Dati**: Cancella tutti i dati salvati

## 🔧 Configurazione

### Personalizzazione Temi
Modifica `css/themes.css` per personalizzare i colori:

```css
[data-theme="light"] {
    --primary-color: #2196F3;
    --bg-primary: #ffffff;
    /* ... altri colori */
}
```

### Configurazione Scanner
Modifica `js/scanner.js` per personalizzare lo scanner:

```javascript
this.config = {
    formats: ['CODE_128', 'EAN_13', 'QR_CODE'],
    fps: 10,
    qrbox: { width: 250, height: 150 }
};
```

### Configurazione PWA
Modifica `manifest.json` per personalizzare la PWA:

```json
{
    "name": "TesserApp - Carte Fedeltà",
    "short_name": "TesserApp",
    "theme_color": "#2196F3",
    "background_color": "#ffffff"
}
```

## 📊 Struttura Dati

### Formato Carta Fedeltà
```json
{
    "id": "unique_id",
    "name": "Nome Supermercato",
    "cardNumber": "1234567890",
    "barcodeType": "CODE_128",
    "category": "supermercato",
    "color": "#2196F3",
    "dateAdded": "2024-01-01T00:00:00.000Z",
    "lastUsed": "2024-01-01T00:00:00.000Z",
    "notes": "Note opzionali",
    "favorite": false
}
```

### Formato Impostazioni
```json
{
    "theme": "auto",
    "barcodeSize": "medium",
    "lastSync": "2024-01-01T00:00:00.000Z",
    "version": "1.0.0"
}
```

## 🔒 Sicurezza

- **Dati Locali**: Tutti i dati sono salvati localmente sul dispositivo
- **Nessun Server**: Nessun invio di dati a server esterni
- **HTTPS**: Richiesto per funzionalità PWA in produzione
- **Permessi Minimi**: Solo accesso fotocamera quando necessario

## 🌐 Browser Supportati

- **Chrome**: 67+ (PWA completa)
- **Firefox**: 67+ (PWA completa)
- **Safari**: 11.1+ (PWA limitata)
- **Edge**: 79+ (PWA completa)

## 📱 Dispositivi Supportati

- **Android**: Chrome, Firefox, Samsung Internet
- **iOS**: Safari (PWA limitata)
- **Desktop**: Chrome, Firefox, Edge, Safari

## 🚀 Roadmap

### v1.1.0
- [ ] Backup su cloud (Google Drive, iCloud)
- [ ] Sincronizzazione multi-dispositivo
- [ ] Categorie personalizzabili
- [ ] Statistiche di utilizzo

### v1.2.0
- [ ] Notifiche push
- [ ] Widget per home screen
- [ ] Condivisione carte
- [ ] Importazione da immagini

### v2.0.0
- [ ] OCR per riconoscimento automatico
- [ ] Integrazione con app supermercati
- [ ] Sistema di punti e sconti
- [ ] Community e recensioni

## 🤝 Contribuire

1. Fork il progetto
2. Crea un branch per la feature (`git checkout -b feature/AmazingFeature`)
3. Commit le modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

### Linee Guida
- Segui le convenzioni di codice esistenti
- Aggiungi test per nuove funzionalità
- Aggiorna la documentazione
- Verifica la compatibilità PWA

## 📄 Licenza

Questo progetto è rilasciato sotto licenza MIT. Vedi il file `LICENSE` per i dettagli.

## 🙏 Ringraziamenti

- [ZXing](https://github.com/zxing-js/library) per la libreria di scansione
- [Font Awesome](https://fontawesome.com/) per le icone
- [Google Fonts](https://fonts.google.com/) per i font
- [Material Design](https://material.io/) per le linee guida di design

## 📞 Supporto

- **Issues**: [GitHub Issues](https://github.com/yourusername/tesserapp/issues)
- **Email**: support@tesserapp.com
- **Documentazione**: [Wiki](https://github.com/yourusername/tesserapp/wiki)

---

**TesserApp** - Gestisci le tue carte fedeltà in modo semplice e sicuro! 🛒✨ 