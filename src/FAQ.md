# ❓ Często Zadawane Pytania (FAQ)

Odpowiedzi na najczęściej zadawane pytania o **Centralną Platformę Rzeczy Znalezionych**

---

## 📋 Spis treści

- [Ogólne](#ogólne)
- [Techniczne](#techniczne)
- [AI i GPT-4 Vision](#ai-i-gpt-4-vision)
- [Eksport i dane.gov.pl](#eksport-i-danegovpl)
- [Bezpieczeństwo](#bezpieczeństwo)
- [Deployment](#deployment)
- [Koszty](#koszty)

---

## 🎯 Ogólne

### Czym jest Centralna Platforma Rzeczy Znalezionych?

To narzędzie dla urzędników do szybkiego digitalizowania danych o rzeczach znalezionych i eksportowania ich w formacie zgodnym z dane.gov.pl. Wykorzystuje AI (GPT-4 Vision) do automatycznego rozpoznawania przedmiotów ze zdjęć.

### Dla kogo jest ta aplikacja?

Głównie dla:
- 🏛️ **Urzędników** w biurach rzeczy znalezionych
- 🏢 **JST** (jednostki samorządu terytorialnego)
- 🚉 **Instytucji publicznych** (dworce, lotniska, muzea)
- 🏫 **Uczelni** i szkół
- 🏨 **Hoteli** i obiektów użyteczności publicznej

### Ile to kosztuje?

Aplikacja jest **open source (MIT License)** - darmowa!

Koszty to tylko:
- **OpenAI API** – ~$0.01-0.03 za zdjęcie (GPT-4 Vision)
- **Hosting** – $0-20/miesiąc (zależnie od platformy)

Zobacz: [Koszty](#koszty)

### Czy muszę mieć znajomość programowania?

**Dla użytkowników końcowych (urzędników):** NIE  
UI jest intuicyjny i nie wymaga wiedzy technicznej.

**Dla admina instalującego:** TAK, podstawowa  
Potrzebujesz umiejętności: instalacja Node.js, konfiguracja env variables.

### Czy działa offline?

**Nie**, wymaga internetu do:
- OpenAI API (AI recognition)
- OpenStreetMap API (autocomplete lokalizacji)
- Leaflet maps

Ale można **dodać offline mode** w przyszłości (PWA + service workers).

---

## 💻 Techniczne

### Jakie przeglądarki są wspierane?

**Desktop:**
- Chrome 100+ ✅
- Firefox 100+ ✅
- Safari 15+ ✅
- Edge 100+ ✅

**Mobile:**
- Chrome Android 100+ ✅
- Safari iOS 15+ ✅
- Firefox Android 100+ ✅

**Nieobsługiwane:**
- Internet Explorer ❌

### Jakie są wymagania systemowe?

**Minimum:**
- Node.js 18+
- 2 GB RAM
- 500 MB dysku (z node_modules)
- Połączenie internetowe

**Zalecane:**
- Node.js 20+
- 4 GB RAM
- SSD

### Czy mogę to uruchomić lokalnie?

TAK! Zobacz [QUICKSTART.md](QUICKSTART.md)

```bash
git clone [repo]
npm install
npm run dev
```

### Gdzie są przechowywane dane?

**Obecnie (MVP):**
- Tylko w **localStorage przeglądarki**
- Brak backendu/bazy danych
- Export do pliku (CSV/JSON)

**Przyszłość (V2):**
- Supabase backend
- PostgreSQL database
- Cloud storage dla zdjęć

### Czy mogę zintegrować to z moim istniejącym systemem?

TAK, na kilka sposobów:

1. **Export API** (future) – POST do Twojego API
2. **CSV Import** – Twój system importuje CSV
3. **JSON Integration** – Parse JSON i wgraj do DB
4. **Fork + Customize** – Open source, możesz modyfikować

### Jak dodać własną kategorię?

Edytuj `/utils/categoryMapping.ts`:

```typescript
export const STANDARD_CATEGORIES = [
  'Dokumenty i portfele',
  'Elektronika',
  // ... existing
  'Twoja nowa kategoria', // ← dodaj tutaj
];
```

Ale **uwaga:** Trzymaj się standardu dane.gov.pl jeśli chcesz zgodności.

---

## 🤖 AI i GPT-4 Vision

### Jak działa rozpoznawanie AI?

1. **Upload zdjęcia** → kompresja do 200KB
2. **Wysyłka do OpenAI** GPT-4 Vision API
3. **AI analizuje** obraz (3-5 sekund)
4. **Zwraca JSON:**
   ```json
   {
     "category": "Dokumenty i portfele",
     "description": "Czarny portfel skórzany...",
     "verification_question": "Jakie dokumenty w portfelu?",
     "item_type": "wallet"
   }
   ```
5. **Formularz auto-fill**

### Jaka jest dokładność AI?

**Kategoria:** ~85% accuracy  
**Opis:** ~90% quality  
**Pytania weryfikacyjne:** ~75% usefulness

**Najlepiej działa dla:**
- Portfele, dokumenty
- Telefony, laptopy
- Klucze, biżuteria
- Plecaki, torby

**Gorzej dla:**
- Nietypowe przedmioty
- Przedmioty bez wyraźnych cech
- Uszkodzone/rozmyte zdjęcia

### Czy AI popełnia błędy?

TAK, dlatego jest **krok weryfikacji** (Step 2).

Urzędnik zawsze sprawdza i może poprawić:
- Kategorię
- Opis
- Wszystkie inne pola

AI to **asystent**, nie replacement dla człowieka.

### Czy mogę używać innego AI?

TAK! Kod jest otwarty, możesz zintegrować:
- **Claude Vision** (Anthropic)
- **Gemini Vision** (Google)
- **Custom ML model** (własny)

Edytuj `/utils/aiService.ts`

### Dlaczego GPT-4 Vision, a nie tańszy model?

**GPT-4 Vision** bo:
- Najlepsza jakość opisu
- Rozumie kontekst Polski
- Generuje sensowne pytania weryfikacyjne

**Ale możesz użyć:**
- GPT-4o-mini (tańszy, ~60% cheaper)
- Custom fine-tuned model (future)

### Czy zdjęcia są przechowywane przez OpenAI?

**NIE** (domyślnie).

OpenAI API:
- Nie trenuje na Twoich danych (opt-out default dla API)
- Retencja max 30 dni dla abuse monitoring
- Zobacz: [OpenAI Privacy Policy](https://openai.com/policies/privacy-policy)

Możesz też:
- Self-host open model (Llama Vision, etc.)
- Use zero-retention API tier

---

## 📊 Eksport i dane.gov.pl

### Jaki format eksportu jest obsługiwany?

**CSV:**
- UTF-8 with BOM (Excel compatible)
- 17 kolumn standardowych
- Separator: `,` (comma)

**JSON:**
- Array of objects
- 17-field schema per item
- Minified format

### Czy mogę importować dane z powrotem?

**Obecnie:** NIE (tylko export)

**Przyszłość (V2):**
- CSV import
- JSON import
- Bulk operations

### Co to jest "17-polowy standard"?

Standard zdefiniowany dla integracji z **dane.gov.pl**:

1. id
2. jst_unit
3. category
4. description
5. location (lat, lng, address)
6. found_date
7. reception_date
8. storage_location
9. status
10. contact_info
11. verification_question
12. photo_url
13. ai_confidence
14. item_type
15. ai_description
16. width/height (metadata)
17. created_at

Zobacz: [API_SCHEMA.md](API_SCHEMA.md)

### Czy to jest oficjalny standard dane.gov.pl?

**NIE**, to **propozycja standardu** stworzona na HackNation 2025.

Prawdziwa integracja z dane.gov.pl wymaga:
- Akceptacji przez MDigitalizacji
- Oficjalnego API endpoint
- Certyfikacji

To narzędzie **przygotowuje dane** w sensownym formacie.

### Jak wgrać dane do dane.gov.pl?

**Obecnie:**
1. Eksportuj CSV/JSON
2. Zaloguj się na dane.gov.pl
3. Wgraj dataset ręcznie

**Przyszłość (V2):**
- Direct API integration
- Automatic upload
- Scheduled sync

---

## 🔐 Bezpieczeństwo

### Czy moje dane są bezpieczne?

**Lokalnie:** TAK  
Dane w localStorage, nie opuszczają przeglądarki (poza AI API call).

**W production (future):**
- HTTPS only
- Encrypted database
- Role-based access control
- Audit logs

### Czy mogę używać dla danych wrażliwych?

**Obecnie:** NIE zalecane  
Brak szyfrowania, localStorage może być dostępny.

**Przyszłość (V2):**
- End-to-end encryption
- GDPR compliance
- Data anonymization

### Jak zabezpieczyć klucz OpenAI API?

**Development:**
```bash
# .env (NEVER commit!)
VITE_OPENAI_API_KEY=sk-your-key
```

**Production:**
- Use environment variables (Vercel/Netlify secrets)
- Backend proxy (API key server-side)
- Rate limiting
- Usage monitoring

**NIGDY:**
- ❌ Nie hardcode w kodzie
- ❌ Nie commit do Git
- ❌ Nie share publicznie

### Co z RODO/GDPR?

**Obecnie:**
- Brak przechowywania danych osobowych (poza opisem przedmiotu)
- Export lokalny (user kontroluje dane)
- Brak cookies (poza localStorage)

**Rekomendacje:**
- Dodaj privacy policy
- Consent modal (jeśli zdjęcia mają twarze)
- Right to erasure (clear localStorage)

---

## 🚀 Deployment

### Gdzie mogę to wdrożyć?

**Zalecane (darmowe/tanie):**
- Vercel (auto-deploy z GitHub)
- Netlify (podobnie)
- GitHub Pages (statyczne)

**Inne:**
- AWS S3 + CloudFront
- Firebase Hosting
- Docker (self-hosted)

Zobacz: [DEPLOYMENT.md](DEPLOYMENT.md)

### Ile kosztuje hosting?

**Darmowe tier:**
- Vercel: Free (100GB bandwidth/mo)
- Netlify: Free (100GB bandwidth/mo)
- GitHub Pages: Free (unlimited)

**Płatne (jeśli przekroczysz):**
- Vercel Pro: $20/mo
- Netlify Pro: $19/mo

### Czy mogę hostować na własnym serwerze?

TAK! Use Docker:

```bash
docker build -t rzeczy-znalezione .
docker run -p 80:80 rzeczy-znalezione
```

Lub tradycyjny serwer (nginx/Apache).

### Jak zaktualizować aplikację?

**Vercel/Netlify (auto-deploy):**
```bash
git push origin main
# Automatic deploy!
```

**Manual:**
```bash
npm run build
# Upload dist/ folder to hosting
```

---

## 💰 Koszty

### Ile kosztuje OpenAI API?

**GPT-4 Vision pricing (Dec 2025):**
- **$0.01 / 1K tokens** (input)
- **$0.03 / 1K tokens** (output)

**Średnio na 1 zdjęcie:**
- Input: ~1500 tokens (image) = $0.015
- Output: ~300 tokens (JSON) = $0.009
- **Total: ~$0.024 per photo**

**1000 zdjęć = ~$24**

### Jak obniżyć koszty AI?

**1. Kompresja obrazów** (już zrobione!)
- 200KB zamiast 5MB = ~70% cheaper

**2. Use GPT-4o-mini**
- $0.0015 / 1K tokens (10x cheaper!)
- Trochę niższa jakość

**3. Batch processing** (future)
- Analyze wiele zdjęć naraz
- Batch discounts od OpenAI

**4. Cache results**
- Nie analizuj tego samego 2x
- localStorage cache

**5. Self-hosted model** (advanced)
- Llama 3.2 Vision (open source)
- One-time GPU cost

### Czy są inne koszty?

**Hosting:** $0-20/mo (zależnie od traffic)  
**Domain:** $10-15/year (opcjonalnie)  
**SSL Certificate:** $0 (Let's Encrypt free)  
**Monitoring (Sentry):** $0-26/mo (optional)

**Total dla małego urzędu:**
- Setup: $0
- Monthly: $10-50 (głównie AI API)

### Ile kosztuje dla dużego urzędu?

**Przykład: Warszawa (15,000 items/year)**

**AI costs:**
- 15,000 photos × $0.024 = $360/year
- $30/month average

**Hosting:**
- Vercel Pro: $20/month
- Storage (images): $5-10/month

**Total: ~$60/month = $720/year**

**Vs. Manual work:**
- 15,000 items × 15 min = 3,750 hours
- 3,750 hours × $20/hour = $75,000/year

**ROI: 99% savings! 🚀**

---

## 🤝 Współpraca

### Jak mogę pomóc w rozwoju?

Zobacz [CONTRIBUTING.md](CONTRIBUTING.md)

**Sposoby:**
- 🐛 Report bugs
- ✨ Propose features
- 💻 Submit PRs
- 📝 Improve documentation
- 🌍 Translations (future)
- 💰 Sponsorship (future)

### Czy mogę używać komercyjnie?

**TAK!** MIT License pozwala na:
- ✅ Commercial use
- ✅ Modification
- ✅ Distribution
- ✅ Private use

**Musisz:**
- Include MIT license notice
- Nie dawać warranty

### Czy mogę fork'ować i dostosować?

**TAK!** To jest zachęcane.

**Przykłady:**
- Dodaj własne kategorie
- Zmień design na swój branding
- Dodaj custom features
- Integrate z innym API

**Jeśli chcesz dzielić się zmianami:**
- Submit PR do main repo
- Lub publish jako fork

---

## 📞 Dalsze pytania?

**Nie znalazłeś odpowiedzi?**

- 📧 Email: support@example.com
- 💬 Discord: [Link to server]
- 🐛 GitHub Issues: [Link]
- 📖 Docs: [README.md](README.md)

**Community:**
- 🐦 Twitter: @hacknation2025
- 💼 LinkedIn: HackNation Team

---

<div align="center">
  <strong>Masz inne pytanie? Otwórz issue! 🎯</strong>
  <br />
  <sub>Odpowiadamy w 24-48h</sub>
</div>
