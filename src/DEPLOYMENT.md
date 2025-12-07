# 🚀 Deployment Guide

Instrukcje wdrożenia **Centralnej Platformy Rzeczy Znalezionych** na różne platformy.

---

## 📋 Wymagania pre-deployment

### Environment Variables
```bash
VITE_OPENAI_API_KEY=sk-your-key    # Required dla trybu AI
```

### Build
```bash
npm run build
# Output: dist/ folder
```

---

## ☁️ Vercel (Recommended - 5 minut)

### 1. Install Vercel CLI
```bash
npm install -g vercel
```

### 2. Deploy
```bash
# Z głównego katalogu
vercel

# Production deploy
vercel --prod
```

### 3. Set Environment Variables
```bash
vercel env add VITE_OPENAI_API_KEY
# Paste your key when prompted
```

### 4. Redeploy
```bash
vercel --prod
```

**Done!** Aplikacja dostępna na: `https://your-app.vercel.app`

### Vercel Dashboard
1. Idź na: https://vercel.com/dashboard
2. Import repository z GitHub
3. Dodaj environment variables
4. Deploy!

**Auto-deploy:** Każdy push do `main` = automatic deploy

---

## 🌐 Netlify (5 minut)

### Via Netlify CLI

```bash
# Install
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Production
netlify deploy --prod
```

### Via Netlify UI

1. Idź na: https://app.netlify.com
2. **"Add new site"** → **"Import from Git"**
3. Wybierz repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Environment variables:
   - `VITE_OPENAI_API_KEY` = your key
6. **Deploy!**

**Auto-deploy:** Włączone domyślnie

---

## 📦 GitHub Pages (statyczne)

### Setup GitHub Actions

Stwórz `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      
      - name: Setup Pages
        uses: actions/configure-pages@v4
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: './dist'
      
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### Configure GitHub

1. Repository → **Settings** → **Pages**
2. Source: **GitHub Actions**
3. Repository → **Settings** → **Secrets**
4. Add secret: `OPENAI_API_KEY`
5. Push to `main` → automatic deploy!

**URL:** `https://yourusername.github.io/repo-name`

---

## 🐳 Docker (self-hosted)

### Dockerfile

Stwórz `Dockerfile`:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1000;
}
```

### Build & Run

```bash
# Build image
docker build -t rzeczy-znalezione .

# Run container
docker run -d \
  -p 80:80 \
  -e VITE_OPENAI_API_KEY=sk-your-key \
  --name rzeczy-znalezione-app \
  rzeczy-znalezione

# Check logs
docker logs rzeczy-znalezione-app
```

**Access:** http://localhost

### Docker Compose

`docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "80:80"
    environment:
      - VITE_OPENAI_API_KEY=${OPENAI_API_KEY}
    restart: unless-stopped
```

**Run:**
```bash
docker-compose up -d
```

---

## ☁️ AWS S3 + CloudFront

### 1. Build
```bash
npm run build
```

### 2. Create S3 Bucket
```bash
aws s3 mb s3://rzeczy-znalezione-app
```

### 3. Configure Bucket for Static Hosting
```bash
aws s3 website s3://rzeczy-znalezione-app \
  --index-document index.html \
  --error-document index.html
```

### 4. Upload Build
```bash
aws s3 sync dist/ s3://rzeczy-znalezione-app \
  --delete \
  --cache-control max-age=31536000,public
```

### 5. Create CloudFront Distribution
```bash
aws cloudfront create-distribution \
  --origin-domain-name rzeczy-znalezione-app.s3.amazonaws.com \
  --default-root-object index.html
```

### 6. Configure HTTPS
- Use AWS Certificate Manager (ACM)
- Attach SSL certificate to CloudFront

**URL:** `https://d123456789abcd.cloudfront.net`

---

## 🔥 Firebase Hosting

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
firebase login
```

### 2. Initialize
```bash
firebase init hosting

# Wybierz:
# - Public directory: dist
# - Configure as SPA: Yes
# - GitHub Actions: Optional
```

### 3. Deploy
```bash
npm run build
firebase deploy --only hosting
```

**URL:** `https://your-project.web.app`

---

## 📊 Performance Optimization

### Build optimization

**vite.config.ts:**
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'leaflet-vendor': ['leaflet', 'react-leaflet'],
        },
      },
    },
  },
});
```

### Compression

**nginx.conf dodatki:**
```nginx
# Brotli compression (jeśli dostępne)
brotli on;
brotli_types text/css application/javascript application/json;

# Cache static assets
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### CDN dla obrazów

Rozważ użycie:
- **Cloudinary** – image optimization + CDN
- **imgix** – real-time image processing
- **Cloudflare Images** – tańsza alternatywa

---

## 🔒 Security Best Practices

### Environment Variables
- ❌ **NIGDY nie commituj** `.env` do Git
- ✅ Używaj **secrets** w CI/CD
- ✅ Rotuj API keys regularnie

### Content Security Policy (CSP)

**index.html:**
```html
<meta http-equiv="Content-Security-Policy" 
  content="
    default-src 'self';
    script-src 'self' 'unsafe-inline';
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' data: https: blob:;
    font-src 'self' https://fonts.gstatic.com;
    connect-src 'self' https://api.openai.com https://nominatim.openstreetmap.org;
  "
>
```

### HTTPS
- ✅ Zawsze używaj HTTPS w production
- ✅ Redirect HTTP → HTTPS
- ✅ HSTS headers

---

## 📈 Monitoring

### Error Tracking - Sentry

```bash
npm install @sentry/react
```

**App.tsx:**
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
});
```

### Analytics - Google Analytics

```html
<!-- index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

---

## 🧪 Testing przed deploy

### Checklist
- [ ] `npm run build` – kompiluje bez błędów
- [ ] `npm run type-check` – brak TypeScript errors
- [ ] `npm run preview` – test production build lokalnie
- [ ] Test na mobile (Chrome DevTools)
- [ ] Test na różnych przeglądarkach
- [ ] Lighthouse audit (Performance, Accessibility, SEO)
- [ ] Test z wolnym internetem (Chrome DevTools → Network throttling)

### Lighthouse CI

```bash
npm install -g @lhci/cli

# Run audit
lhci autorun
```

**Target scores:**
- Performance: >90
- Accessibility: >95 (WCAG 2.1 AA)
- Best Practices: >90
- SEO: >90

---

## 🔄 CI/CD Pipeline Example

### GitHub Actions - Full Pipeline

`.github/workflows/ci-cd.yml`:

```yaml
name: CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install
        run: npm ci
      
      - name: Type Check
        run: npm run type-check
      
      - name: Lint
        run: npm run lint
      
      # TODO: Add unit tests
      # - name: Test
      #   run: npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          VITE_OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      
      - name: Upload Build
        uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist/

  deploy:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: dist
          path: dist/
      
      # Deploy to Vercel
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 🌍 Multi-environment Setup

### Development
```bash
# .env.development
VITE_OPENAI_API_KEY=sk-dev-key
VITE_API_URL=http://localhost:3000
```

### Staging
```bash
# .env.staging
VITE_OPENAI_API_KEY=sk-staging-key
VITE_API_URL=https://staging-api.example.com
```

### Production
```bash
# .env.production (via secrets)
VITE_OPENAI_API_KEY=sk-prod-key
VITE_API_URL=https://api.example.com
```

---

## 📝 Post-deployment Checklist

- [ ] DNS skonfigurowane
- [ ] HTTPS działa
- [ ] Environment variables ustawione
- [ ] Monitoring enabled (Sentry/Analytics)
- [ ] Backup strategy defined
- [ ] CDN configured (dla obrazów)
- [ ] Error pages (404, 500) działają
- [ ] Mobile responsive test
- [ ] Cross-browser test
- [ ] Lighthouse audit passed
- [ ] WCAG 2.1 AA compliance verified

---

## 🆘 Troubleshooting

### Build fails
```bash
# Clear cache
rm -rf node_modules dist
npm install
npm run build
```

### Environment variables not working
```bash
# Must start with VITE_
VITE_MY_VAR=value  ✅
MY_VAR=value       ❌

# Restart dev server after changes
```

### 404 on refresh (SPA routing)
Configure server to serve `index.html` for all routes:

**Nginx:**
```nginx
try_files $uri $uri/ /index.html;
```

**Vercel:** (automatic)

**Netlify:** Create `_redirects`:
```
/*    /index.html   200
```

---

## 📞 Support

Problemy z deployment? Kontakt:
- 📧 Email: devops@example.com
- 💬 Discord: [Link]
- 📖 Docs: [README.md](README.md)

---

<div align="center">
  <strong>Powodzenia z deployment! 🚀</strong>
</div>
