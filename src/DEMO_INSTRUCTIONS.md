# 🎯 FINDX - Demo Instructions

## Jak przetestować system

### 1. Sprawdź połączenie z backendem
- Kliknij przycisk "Test API Connection" w prawym dolnym rogu
- Powinien pokazać się komunikat "✅ Backend połączony poprawnie!"
- Jeśli wystąpi błąd, sprawdź logi w konsoli deweloperskiej

### 2. Zgłoś znaleziony przedmiot

**Krok po kroku:**

1. Kliknij "Znalazłem przedmiot" na stronie głównej
2. Wybierz/przeciągnij zdjęcie znalezionego przedmiotu
   - Możesz użyć dowolnego zdjęcia (portfel, klucze, telefon, etc.)
   - System zaakceptuje JPG, PNG do 10MB
3. Zaczekaj 2-5 sekund na analizę AI
4. AI automatycznie:
   - Rozpozna typ przedmiotu
   - Wykryje kolor
   - Znajdzie markę/model (jeśli widoczne)
   - Zidentyfikuje unikalne cechy
   - Wygeneruje opis i pytanie weryfikacyjne
5. Możesz edytować wygenerowany opis
6. Wybierz lokalizację:
   - Wpisz adres w wyszukiwarkę (np. "Warszawa Centralna")
   - Lub użyj współrzędnych GPS
7. Wybierz datę znalezienia
8. Sprawdź pytanie weryfikacyjne (możesz edytować)
9. Opcjonalnie dodaj swój kontakt
10. Kliknij "Zgłoś znalezienie"

**Co się dzieje po zgłoszeniu:**
- Zdjęcie jest uploadowane do Supabase Storage
- AI tworzy embedding opisu
- System automatycznie szuka dopasowań w bazie zgub
- Jeśli znajdzie dopasowania, pokazuje liczbę potencjalnych match'ów

### 3. Zgłoś zgubiony przedmiot

**Krok po kroku:**

1. Kliknij "Zgubiłem przedmiot" na stronie głównej
2. Wybierz kategorię (portfel, klucze, telefon, etc.)
3. Opisz szczegółowo przedmiot:
   - Kolor
   - Marka/model
   - Rozmiar
   - Unikalne cechy (naklejki, zadrapania, etc.)
   - Co się w środku znajduje
4. Wybierz lokalizację gdzie zgubiłeś
5. Ustaw promień wyszukiwania (1-50 km)
6. Wybierz datę zgubienia
7. Opcjonalnie dodaj kontakt
8. Kliknij "Szukaj w bazie znalezisk"

**Co się dzieje po zgłoszeniu:**
- AI ulepsza opis (suggestions)
- System tworzy embedding
- Przeszukuje całą bazę znalezionych przedmiotów
- Pokazuje TOP dopasowania z % match
- Filtruje według lokalizacji (promień)
- Zapisuje zgubę w localStorage (ID)
- Przekierowuje do widoku "Moje Dopasowania"

### 4. Przeglądaj dopasowania

**Co zobaczysz:**
- Lista wszystkich potencjalnych dopasowań
- Scoring 0-100% (AI cosine similarity)
- Kolory badge'ów:
  - Zielony (90%+): Bardzo wysokie dopasowanie
  - Niebieski (80-89%): Wysokie dopasowanie
  - Żółty (70-79%): Średnie dopasowanie
  - Pomarańczowy (<70%): Niskie dopasowanie
- Zdjęcie znalezionego przedmiotu
- Opis z analizy AI
- Lokalizacja i data
- Cechy szczególne

**Kliknij na dopasowanie aby:**
- Zobaczyć pełne detale
- Zobaczyć pytanie weryfikacyjne
- Odpowiedzieć na pytanie
- Skontaktować się ze znalazcą

### 5. Przeglądaj mapę

- Kliknij "Mapa" w górnym menu
- Zobaczysz wszystkie znalezione przedmioty
- Możesz filtrować według kategorii
- Kliknij na przedmiot aby zobaczyć szczegóły
- Kolorowe badge'e oznaczają różne kategorie

### 6. Auto-refresh dopasowań

- System automatycznie odświeża dopasowania co 30 sekund
- Jeśli ktoś zgłosi nowe znalezisko pasujące do Twojej zguby, zobaczysz je automatycznie

## Testowanie AI Features

### Image Analysis (GPT-4 Vision)

**Dobre zdjęcia do testowania:**
- Portfel z widoczną marką
- Klucze z breloczkiem
- Telefon z naklejką
- Dokumenty (AI wykryje tekst)
- Zwierzęta (AI rozpozna rasę)

**Co AI wykryje:**
- Typ przedmiotu
- Kolor dominujący
- Marka/model (jeśli widoczne)
- Tekst na przedmiocie
- Unikalne cechy (naklejki, zadrapania)
- Stan (nowy/używany/uszkodzony)

### Semantic Matching (Embeddings)

**Przykłady dobrych dopasowań:**

1. **Znaleziono:** "Czarny skórzany portfel marki Wittchen z kartą Multisport"
   **Zgubiono:** "Portfel czarny z kartami"
   **Match:** ~85-90%

2. **Znaleziono:** "Klucze z czerwonym brelokiem Marvel Iron Man"
   **Zgubiono:** "Zgubiłem klucze z brelokiem superbohater czerwony"
   **Match:** ~90-95%

3. **Znaleziono:** "iPhone 13 Pro niebieski z pękniętym ekranem"
   **Zgubiono:** "Telefon Apple niebieski uszkodzony"
   **Match:** ~80-85%

**Dlaczego działa:**
- Embeddings wychwytują podobieństwo semantyczne (nie tylko słowa)
- "portfel" ≈ "wallet"
- "czerwony brelok" ≈ "red keychain"
- "uszkodzony" ≈ "pęknięty ekran"

## Troubleshooting

### Błąd: "Failed to analyze image"
- **Przyczyna:** OpenAI API timeout lub rate limit
- **Rozwiązanie:** Poczekaj chwilę i spróbuj ponownie
- **Sprawdź:** Console logs dla szczegółów błędu

### Błąd: "Upload failed"
- **Przyczyna:** Plik za duży (>10MB) lub zły format
- **Rozwiązanie:** Użyj mniejszego zdjęcia w formacie JPG/PNG

### Brak dopasowań
- **To normalne!** Jeśli baza jest pusta, nie będzie dopasowań
- **Rozwiązanie:** Najpierw zgłoś kilka znalezionych przedmiotów, potem zgłoś zgubę

### Dopasowania nie pokazują się automatycznie
- **Sprawdź:** Czy ID zguby jest zapisane w localStorage?
- **Refresh:** Odśwież stronę
- **Debug:** Sprawdź console logs

## Backend Logs

**Co sprawdzać w console.log:**

```
✅ Dobre logi:
- "Image uploaded, creating signed URL..."
- "Analyzing image with AI..."
- "Analysis complete: {...}"
- "Creating embedding for found item..."
- "Found item stored, checking for matches..."

❌ Błędy do debugowania:
- "OpenAI API error: ..." → Problem z API key
- "Upload error: ..." → Problem z Supabase Storage
- "Failed to create embedding: ..." → Problem z OpenAI
```

## Performance Metrics

**Oczekiwane czasy:**
- Upload zdjęcia: 1-2 sekundy
- AI analiza obrazu: 2-5 sekund
- Tworzenie embedding: <1 sekunda
- Matching search: <1 sekunda
- **Total (upload → results):** 3-8 sekund

**Koszty AI (approximate):**
- Analiza 1 zdjęcia: ~$0.002-0.005
- Embedding 1 opisu: ~$0.00002
- 100 zgłoszeń: ~$0.20-0.50

## Tips dla najlepszych wyników

### Dla znalezionych przedmiotów:
1. ✅ Zrób ostre, dobrze oświetlone zdjęcie
2. ✅ Pokaż unikalne cechy (naklejki, logo, zadrapania)
3. ✅ Jeśli dokument, upewnij się że tekst jest czytelny
4. ✅ Edytuj opis AI jeśli coś przeoczyło

### Dla zgub:
1. ✅ Bądź bardzo szczegółowy w opisie
2. ✅ Dodaj unikalne cechy które tylko Ty znasz
3. ✅ Użyj dokładnej lokalizacji
4. ✅ Sprawdzaj regularnie czy nie ma nowych dopasowań

## Security & Privacy Note

⚠️ **WAŻNE:**
- Ten system to MVP/Prototype
- NIE używaj do danych osobowych w produkcji
- Figma Make nie jest przeznaczone do zbierania PII
- W produkcji dodaj: encryption, access control, GDPR compliance

---

**Powodzenia w testowaniu! 🎯**

Jeśli znajdziesz bugi, sprawdź console logs i logi backend'u w Supabase Dashboard.
