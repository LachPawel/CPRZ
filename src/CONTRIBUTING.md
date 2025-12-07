# 🤝 Contributing to Centralna Platforma Rzeczy Znalezionych

Dziękujemy za zainteresowanie współpracą przy projekcie! Ten dokument zawiera wytyczne jak efektywnie przyczynić się do rozwoju platformy.

## 📋 Spis treści

- [Code of Conduct](#code-of-conduct)
- [Jak zacząć](#jak-zacząć)
- [Proces development](#proces-development)
- [Style guide](#style-guide)
- [Commit messages](#commit-messages)
- [Pull requests](#pull-requests)
- [Zgłaszanie błędów](#zgłaszanie-błędów)

---

## 📜 Code of Conduct

### Nasze wartości
- 🤝 **Szacunek** – traktuj innych z szacunkiem
- 💬 **Konstruktywność** – feedback powinien być pomocny
- 🌍 **Inclusivity** – wszyscy są mile widziani
- 📚 **Wiedza** – dziel się i ucz innych

### Nieakceptowalne zachowanie
- Harassment lub dyskryminacja
- Trolling lub obraźliwe komentarze
- Spam lub niechciane reklamy
- Publikacja prywatnych danych innych osób

---

## 🚀 Jak zacząć

### 1. Fork repozytorium
```bash
# Fork przez GitHub UI, następnie:
git clone https://github.com/your-username/centralna-platforma-rzeczy-znalezionych.git
cd centralna-platforma-rzeczy-znalezionych
```

### 2. Zainstaluj zależności
```bash
npm install
```

### 3. Skonfiguruj environment
```bash
# Skopiuj example env file
cp .env.example .env

# Dodaj swój OpenAI API key
echo "VITE_OPENAI_API_KEY=sk-your-key" >> .env
```

### 4. Uruchom dev server
```bash
npm run dev
```

### 5. Stwórz branch
```bash
git checkout -b feature/your-feature-name
```

---

## 💻 Proces development

### Branch naming
- `feature/` – nowe funkcjonalności
- `fix/` – bugfixy
- `docs/` – dokumentacja
- `refactor/` – refactoring kodu
- `test/` – testy
- `chore/` – maintenance

**Przykłady:**
```
feature/bulk-csv-import
fix/image-upload-error
docs/api-documentation
refactor/wizard-components
```

### Workflow
1. **Stwórz issue** (jeśli nie istnieje)
2. **Przypisz się** do issue
3. **Stwórz branch** z odpowiednim prefixem
4. **Commituj często** z opisowymi messages
5. **Push do forka** regularnie
6. **Otwórz PR** gdy gotowe do review
7. **Odpowiedz na feedback** od reviewers
8. **Merge** gdy approved

---

## 🎨 Style guide

### TypeScript
```typescript
// ✅ Dobre
interface RegistryItem {
  id: string;
  category: string;
  description: string;
}

function addItem(item: RegistryItem): void {
  // implementation
}

// ❌ Złe
function addItem(item: any) {
  // brak type safety
}
```

### React Components
```typescript
// ✅ Dobre - functional component z TypeScript
interface Props {
  items: RegistryItem[];
  onAdd: (item: RegistryItem) => void;
}

export function ItemList({ items, onAdd }: Props) {
  return (
    <div>
      {items.map(item => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}

// ❌ Złe - brak types, class component
class ItemList extends React.Component {
  render() {
    return <div>{this.props.items}</div>;
  }
}
```

### Tailwind CSS
```tsx
// ✅ Dobre - gov.pl compliant
<button className="px-6 py-2 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark border-2 border-govBorder">
  Zapisz
</button>

// ❌ Złe - nie zgodne z wytycznymi
<button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full shadow-lg">
  Zapisz
</button>
```

### File structure
```
components/
  FeatureName.tsx          # Main component
  FeatureName.test.tsx     # Tests (TODO)
  
utils/
  featureName.ts           # Utility functions
  featureName.test.ts      # Tests (TODO)
```

### Naming conventions
- **Components:** PascalCase – `ItemCard.tsx`
- **Utils:** camelCase – `imageCompression.ts`
- **Types:** PascalCase – `interface RegistryItem`
- **Functions:** camelCase – `function compressImage()`
- **Constants:** UPPER_SNAKE_CASE – `const MAX_FILE_SIZE`

---

## 📝 Commit messages

### Format
Używamy **Conventional Commits**:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types
- `feat` – nowa funkcjonalność
- `fix` – bugfix
- `docs` – dokumentacja
- `style` – formatowanie, brak zmian w logice
- `refactor` – refactoring bez zmiany funkcjonalności
- `test` – dodanie/poprawienie testów
- `chore` – maintenance (dependencies, config)

### Przykłady
```bash
# ✅ Dobre
feat(wizard): add bulk CSV import functionality
fix(ai): handle API timeout errors gracefully
docs(readme): add installation instructions
refactor(components): extract EditModal to separate file
style(app): fix formatting in OfficialWizard
test(utils): add tests for image compression
chore(deps): upgrade react to 18.3

# ❌ Złe
update stuff
fix bug
changes
WIP
```

### Body i Footer
```bash
# Przykład z body
feat(export): add JSON export with schema validation

Added comprehensive JSON export that validates against
the dane.gov.pl 17-field schema. Includes error handling
for invalid data structures.

# Przykład z breaking change
feat(api)!: change image upload endpoint

BREAKING CHANGE: Image upload now requires authentication
token in Authorization header. Update all clients.

# Przykład z issue reference
fix(location): autocomplete not working on mobile

Fixed debounce timing issue that prevented autocomplete
from triggering on slower mobile connections.

Fixes #42
```

---

## 🔄 Pull Requests

### Checklist przed otwarciem PR
- [ ] Kod kompiluje się bez błędów
- [ ] Wszystkie testy przechodzą (gdy będą)
- [ ] Dodano testy dla nowej funkcjonalności (gdy będą)
- [ ] Kod zgodny ze style guide
- [ ] Commit messages zgodne z konwencją
- [ ] Dokumentacja zaktualizowana (jeśli potrzebne)
- [ ] Branch jest up-to-date z main

### Template PR
```markdown
## 📋 Opis
[Opisz co zmienia ten PR]

## 🎯 Motywacja
[Dlaczego ta zmiana jest potrzebna?]

## 🔗 Powiązane issues
Closes #123
Related to #456

## 📸 Screenshots (jeśli UI)
[Dodaj screenshoty przed/po]

## ✅ Checklist
- [ ] Kod kompiluje się
- [ ] Testy dodane/zaktualizowane
- [ ] Dokumentacja zaktualizowana
- [ ] Style guide przestrzegany

## 🧪 Jak przetestować
1. Checkout branch
2. npm install
3. npm run dev
4. [Kroki do reprodukcji]
```

### Review process
1. **Automated checks** – CI/CD (TODO)
2. **Code review** – min. 1 approval required
3. **Testing** – manual testing przez reviewer
4. **Merge** – squash and merge do main

---

## 🐛 Zgłaszanie błędów

### Przed zgłoszeniem
1. **Sprawdź existing issues** – może już istnieje
2. **Sprawdź dokumentację** – może to feature, nie bug
3. **Reprodukuj błąd** – upewnij się że powtarzalny

### Template issue
```markdown
## 🐛 Opis błędu
[Krótki opis co nie działa]

## 📋 Kroki do reprodukcji
1. Otwórz formularz
2. Kliknij "Wgraj zdjęcie"
3. Wybierz plik większy niż 5MB
4. Błąd pojawia się

## ✅ Oczekiwane zachowanie
Plik powinien zostać skompresowany automatycznie

## ❌ Rzeczywiste zachowanie
Aplikacja się zawiesza

## 🖥️ Środowisko
- OS: Windows 11
- Browser: Chrome 120
- Version: 1.0.0

## 📸 Screenshots
[Dodaj jeśli pomocne]

## 📝 Dodatkowy kontekst
Console errors:
```
TypeError: Cannot read property 'size' of undefined
```
```

---

## 🎯 Priority labels

Issues są oznaczane priorytetami:
- 🔴 **P0: Critical** – blocker, production down
- 🟠 **P1: High** –ważny bug, brak workaround
- 🟡 **P2: Medium** – bug z workaround
- 🟢 **P3: Low** – nice to have, enhancement

---

## 📚 Dodatkowe resources

- [React Best Practices](https://react.dev/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Gov.pl Design System](https://www.gov.pl/web/gov/zasady-projektowania)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 💡 Masz pytania?

- 📧 Email: dev@example.com
- 💬 Discord: [Link to server]
- 🐦 Twitter: @hacknation2025

---

<div align="center">
  <strong>Dziękujemy za wkład w projekt! 🎉</strong>
</div>
