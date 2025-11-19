# Guida al Deployment - TesserApp

Questa guida ti aiuterà a deployare TesserApp su diversi servizi di hosting.

## 🚀 Prerequisiti

- **HTTPS**: Richiesto per le funzionalità PWA
- **Server Web**: Apache, Nginx, o servizio di hosting
- **MIME Types**: Configurati correttamente per i file statici

## 📁 Struttura File

Assicurati che tutti i file siano presenti:

```
tesserapp/
├── index.html
├── manifest.json
├── service-worker.js
├── css/
│   ├── styles.css
│   └── themes.css
├── js/
│   ├── app.js
│   ├── storage.js
│   ├── scanner.js
│   └── pwa.js
├── icons/
│   ├── icon-16x16.png
│   ├── icon-32x32.png
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   ├── icon-128x128.png
│   ├── icon-144x144.png
│   ├── icon-152x152.png
│   ├── icon-192x192.png
│   ├── icon-384x384.png
│   └── icon-512x512.png
└── assets/
    └── [loghi supermercati opzionali]
```

## 🌐 Servizi di Hosting

### 1. Netlify

**Vantaggi**: Gratuito, HTTPS automatico, deploy automatico

1. **Preparazione**:
   ```bash
   # Crea un file _redirects per SPA routing
   echo "/* /index.html 200" > _redirects
   ```

2. **Deploy**:
   - Vai su [netlify.com](https://netlify.com)
   - Crea un account o accedi
   - Trascina la cartella del progetto o connetti il repository Git
   - Configura le impostazioni:
     - Build command: `echo "No build required"`
     - Publish directory: `.`

3. **Configurazione**:
   - Vai su "Site settings" > "Build & deploy"
   - Aggiungi header per service worker:
     ```
     Cache-Control: no-cache
     ```

### 2. Vercel

**Vantaggi**: Gratuito, ottimizzato per PWA, deploy automatico

1. **Preparazione**:
   ```bash
   # Installa Vercel CLI
   npm i -g vercel
   ```

2. **Deploy**:
   ```bash
   # Nel directory del progetto
   vercel
   ```

3. **Configurazione**:
   - Crea `vercel.json`:
   ```json
   {
     "headers": [
       {
         "source": "/service-worker.js",
         "headers": [
           {
             "key": "Cache-Control",
             "value": "no-cache"
           }
         ]
       }
     ]
   }
   ```

### 3. GitHub Pages

**Vantaggi**: Gratuito, integrato con Git

1. **Preparazione**:
   ```bash
   # Crea branch gh-pages
   git checkout -b gh-pages
   git push origin gh-pages
   ```

2. **Configurazione**:
   - Vai su repository > Settings > Pages
   - Source: "Deploy from a branch"
   - Branch: `gh-pages`
   - Folder: `/ (root)`

3. **HTTPS**:
   - GitHub Pages fornisce HTTPS automaticamente
   - Assicurati che il dominio sia configurato correttamente

### 4. Firebase Hosting

**Vantaggi**: Gratuito, CDN globale, HTTPS automatico

1. **Preparazione**:
   ```bash
   # Installa Firebase CLI
   npm install -g firebase-tools
   
   # Login
   firebase login
   
   # Inizializza progetto
   firebase init hosting
   ```

2. **Configurazione**:
   - Seleziona il progetto Firebase
   - Public directory: `.`
   - Configure as single-page app: `Yes`
   - Don't overwrite index.html: `No`

3. **Deploy**:
   ```bash
   firebase deploy
   ```

### 5. AWS S3 + CloudFront

**Vantaggi**: Scalabile, CDN globale, controllo completo

1. **Setup S3**:
   - Crea un bucket S3
   - Abilita "Static website hosting"
   - Configura policy per accesso pubblico

2. **Setup CloudFront**:
   - Crea una distribuzione CloudFront
   - Origin: S3 bucket
   - Viewer Protocol Policy: "Redirect HTTP to HTTPS"

3. **Deploy**:
   ```bash
   # Usa AWS CLI per upload
   aws s3 sync . s3://your-bucket-name --delete
   ```

## 🔧 Configurazione Server

### Apache (.htaccess)

```apache
# Abilita compressione
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache per risorse statiche
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>

# Service Worker cache
<Files "service-worker.js">
    Header set Cache-Control "no-cache, no-store, must-revalidate"
    Header set Pragma "no-cache"
    Header set Expires 0
</Files>

# SPA routing
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

### Nginx

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /var/www/tesserapp;
    index index.html;
    
    # Compressione
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
    
    # Cache per risorse statiche
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Service Worker
    location = /service-worker.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires 0;
    }
    
    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 🔍 Verifica Deployment

### 1. Test PWA

- **Lighthouse**: Usa Chrome DevTools per testare la PWA
- **Installazione**: Verifica che l'app sia installabile
- **Offline**: Testa il funzionamento offline
- **Service Worker**: Verifica la registrazione

### 2. Test Funzionalità

- **Scanner**: Testa la scansione codici
- **Storage**: Verifica il salvataggio dati
- **Temi**: Testa il cambio tema
- **Responsive**: Testa su diversi dispositivi

### 3. Performance

- **PageSpeed Insights**: Testa le performance
- **WebPageTest**: Analizza i tempi di caricamento
- **Core Web Vitals**: Verifica i metrici

## 🚨 Troubleshooting

### Service Worker non registrato

1. **Verifica HTTPS**: Il service worker richiede HTTPS
2. **Controlla Console**: Verifica errori JavaScript
3. **Cache Browser**: Pulisci cache e ricarica
4. **MIME Types**: Verifica che service-worker.js sia servito come JavaScript

### App non installabile

1. **Manifest**: Verifica che manifest.json sia valido
2. **Icons**: Assicurati che tutte le icone siano presenti
3. **HTTPS**: Verifica che il sito sia su HTTPS
4. **Criteria**: Verifica che l'app soddisfi i criteri di installazione

### Scanner non funziona

1. **HTTPS**: La fotocamera richiede HTTPS
2. **Permessi**: Verifica i permessi del browser
3. **ZXing**: Verifica che la libreria sia caricata
4. **Console**: Controlla errori JavaScript

## 📊 Monitoraggio

### Google Analytics

```html
<!-- Aggiungi in index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### Error Tracking

Considera l'uso di servizi come:
- **Sentry**: Per tracking errori JavaScript
- **LogRocket**: Per session replay
- **Bugsnag**: Per error reporting

## 🔒 Sicurezza

### Headers di Sicurezza

```apache
# Apache
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'"
```

```nginx
# Nginx
add_header X-Content-Type-Options nosniff;
add_header X-Frame-Options DENY;
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy "strict-origin-when-cross-origin";
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://unpkg.com https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'";
```

## 📈 Ottimizzazioni

### Compressione

- **Gzip**: Abilita compressione Gzip
- **Brotli**: Usa Brotli per compressione migliore
- **Minificazione**: Minifica CSS e JavaScript

### Caching

- **Cache Headers**: Configura correttamente i cache headers
- **Service Worker**: Ottimizza la strategia di caching
- **CDN**: Usa un CDN per distribuzione globale

### Performance

- **Lazy Loading**: Implementa lazy loading per le immagini
- **Code Splitting**: Dividi il codice in chunks più piccoli
- **Preloading**: Precarica risorse critiche

---

**Nota**: Questa guida copre i metodi di deployment più comuni. Scegli quello che meglio si adatta alle tue esigenze e competenze tecniche. 