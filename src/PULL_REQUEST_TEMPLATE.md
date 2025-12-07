# Pull Request

## 📋 Opis
<!-- Opisz co zmienia ten PR -->

## 🎯 Typ zmiany
<!-- Zaznacz odpowiednie -->
- [ ] 🐛 Bug fix (non-breaking change który naprawia issue)
- [ ] ✨ New feature (non-breaking change który dodaje funkcjonalność)
- [ ] 💥 Breaking change (fix lub feature który powoduje że existing functionality nie działa jak wcześniej)
- [ ] 📝 Documentation update
- [ ] 🎨 Style/UI update (formatowanie, brak zmian w logice)
- [ ] ♻️ Refactoring (brak zmian funkcjonalności)
- [ ] ⚡ Performance improvement
- [ ] ✅ Test addition/update

## 🔗 Powiązane issues
<!-- Link do issue -->
Closes #(issue number)
Related to #(issue number)

## 📸 Screenshots (jeśli UI changes)
<!-- Dodaj before/after jeśli dotyczy -->

### Before
<!-- Screenshot lub opis -->

### After
<!-- Screenshot lub opis -->

## ✅ Checklist
<!-- Zaznacz wszystkie które dotyczą -->
- [ ] Kod kompiluje się bez błędów (`npm run build`)
- [ ] TypeScript types są poprawne (`npm run type-check`)
- [ ] Kod jest zgodny ze style guide
- [ ] Commit messages zgodne z Conventional Commits
- [ ] Dodano/zaktualizowano testy (jeśli applicable)
- [ ] Dokumentacja zaktualizowana (README, API_SCHEMA, etc.)
- [ ] Self-review wykonane
- [ ] Przetestowano na różnych przeglądarkach
- [ ] Przetestowano responsywność (mobile/tablet/desktop)
- [ ] WCAG 2.1 AA compliance zachowane
- [ ] Gov.pl design system przestrzegany

## 🧪 Jak przetestować
<!-- Instrukcje dla reviewers -->
1. Checkout branch: `git checkout feature/branch-name`
2. Install dependencies: `npm install`
3. Run dev server: `npm run dev`
4. Test steps:
   - ...
   - ...

## 📊 Performance impact
<!-- Czy jest wpływ na performance? -->
- [ ] Brak wpływu
- [ ] Pozytywny wpływ (opisz)
- [ ] Negatywny wpływ (opisz i uzasadnij)

## 🔐 Security considerations
<!-- Czy są jakieś security implications? -->
- [ ] Brak security concerns
- [ ] Security improvements (opisz)
- [ ] Potencjalne security issues (opisz)

## 📝 Dodatkowe notatki
<!-- Wszelkie inne informacje dla reviewers -->

## 🎬 GIF/Video demo
<!-- Jeśli to duża zmiana w UI, dodaj screen recording -->

---

**Reviewer guidelines:**
- Sprawdź czy kod jest zgodny z [CONTRIBUTING.md](../CONTRIBUTING.md)
- Przetestuj funkcjonalność lokalnie
- Sprawdź czy nie ma regresji
- Zwróć uwagę na accessibility
- Komentuj konstruktywnie
