# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2025-12-06 (HackNation 2025 MVP)

### ✨ Added
- **4-krokowy wizard** – kompletny proces digitalizacji w 4 krokach
- **GPT-4 Vision integration** – automatyczne rozpoznawanie przedmiotów ze zdjęć
- **Tryb AI** – upload zdjęcia → analiza → auto-fill formularza
- **Tryb ręczny** – pełna kontrola nad 17 polami danych
- **Autocomplete lokalizacji** – OpenStreetMap Nominatim API z debounce
- **Geolokalizacja** – automatyczne pobieranie współrzędnych z przeglądarki
- **Kompresja obrazów** – automatyczna optymalizacja do 200KB
- **Lista robocza** – zarządzanie wieloma pozycjami przed eksportem
- **CRUD operations** – edycja i usuwanie pozycji z listy
- **Export CSV** – zgodny ze standardem dane.gov.pl (17 pól)
- **Export JSON** – strukturyzowany format machine-readable
- **Gov.pl design** – pełna zgodność z wytycznymi rządowymi
- **WCAG 2.1 AA** – dostępność dla wszystkich użytkowników
- **Responsywność** – działa na telefonie, tablecie, komputerze
- **Custom scrollbar** – stylowany scrollbar w modalach
- **Info tooltips** – pomocnicze podpowiedzi z ikonką ℹ️
- **Profile modal** – dane urzędnika i jednostki JST
- **12 standardowych kategorii** – zgodnych z klasyfikacją dane.gov.pl

### 🎨 Design
- **Kolor primary:** #005EA5 (gov.pl blue)
- **Font:** Lato (Google Fonts)
- **Zero gradientów** – flat design
- **Prostokątne elementy** – bez border-radius
- **Cienkie ramki** – #E0E0E0 grey
- **Minimalistyczny styl** – zgodny z zasadami gov.pl

### 🛠️ Tech Stack
- React 18.3 + TypeScript 5.6
- Tailwind CSS 4.0 (custom tokens)
- Vite build tool
- OpenAI GPT-4 Vision API
- Leaflet maps
- Lucide React icons

### 📊 Data Schema
17-polowy standard eksportu:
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
16. width & height (metadata)
17. created_at

### 🐛 Fixed
- Responsywność tabeli – dodano overflow-x-auto
- Preview zdjęcia w edycji – pokazuje obrazek + rozmiar
- Preview zdjęcia w liście – pokazuje miniaturę
- Autocomplete lokalizacji – debounce 500ms
- Scrollbar styling – custom style w modalach
- Icon Info → okrągła niebieska ikonka bez ramki
- Icon Edit → dodano obok ikony śmietnika

### 📝 Documentation
- README.md – kompletna dokumentacja projektu
- CONTRIBUTING.md – wytyczne dla developerów
- CHANGELOG.md – historia zmian
- LICENSE – MIT License

---

## [Unreleased] - Roadmap

### V2 (Q1 2026)
- [ ] Backend z Supabase
- [ ] Autentykacja urzędników
- [ ] Multi-tenancy (różne JST)
- [ ] API dla dane.gov.pl
- [ ] Bulk import CSV
- [ ] Statystyki i raporty
- [ ] Email notifications
- [ ] QR codes

### V3 (Q2 2026)
- [ ] Mobile app (React Native)
- [ ] OCR dla dokumentów
- [ ] Integracja z ePUAP
- [ ] Blockchain audit trail
- [ ] ML model (fine-tuned)
- [ ] Multi-language
- [ ] Public search portal

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to contribute to this project.

---

[1.0.0]: https://github.com/yourusername/centralna-platforma-rzeczy-znalezionych/releases/tag/v1.0.0
