# 🔒 Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

---

## 🐛 Reporting a Vulnerability

**Znalazłeś lukę bezpieczeństwa? Dziękujemy za pomoc!**

### ⚠️ Proszę NIE zgłaszaj publicznie

**Zamiast otwierać public issue**, skontaktuj się prywatnie:

📧 **Email:** security@example.com

**W raporcie podaj:**
1. Typ luki (XSS, SQL injection, authentication bypass, etc.)
2. Kroki do reprodukcji
3. Potencjalny impact
4. Sugerowane rozwiązanie (jeśli masz)

### ⏱️ Response Timeline

- **24h** – Potwierdzenie otrzymania raportu
- **72h** – Initial assessment i severity rating
- **7 dni** – Plan naprawy
- **30 dni** – Fix released (lub wcześniej dla critical)

### 🏆 Recognition

Jeśli chcesz, dodamy Cię do **Hall of Fame** w README.md (za zgodą).

---

## 🔐 Known Security Considerations

### 1. OpenAI API Key Exposure

**Risk:** API key w client-side code może być wykradziony.

**Current mitigation:**
- Environment variables (nie hardcoded)
- `.env` w `.gitignore`

**Future (V2):**
- Backend proxy – API key tylko server-side
- Rate limiting per user
- Usage monitoring

**Best practice:**
```bash
# NEVER commit
VITE_OPENAI_API_KEY=sk-your-key

# ALWAYS use secrets in production
# Vercel/Netlify secrets, NOT in code
```

### 2. localStorage Data

**Risk:** Dane w localStorage mogą być dostępne przez XSS.

**Current mitigation:**
- Brak wrażliwych danych (hasła, SSN, etc.)
- Content Security Policy (recommended)

**Future (V2):**
- Encrypted storage
- Session expiration
- Server-side data

**Recommendation:**
Nie przechowuj bardzo wrażliwych danych (pełne numery dokumentów, etc.)

### 3. CORS & API Calls

**Risk:** Unauthorized API access.

**Current:**
- OpenAI API calls z client-side (wymaga API key)
- Nominatim API (public, rate limited)

**Future (V2):**
- Backend proxy dla wszystkich external APIs
- Authentication & authorization
- Rate limiting

### 4. File Upload

**Risk:** Malicious file upload (XSS via SVG, etc.)

**Current mitigation:**
- Only accept image/* MIME types
- Client-side compression (sanitization)
- No file execution, tylko display

**Future:**
- Server-side validation
- Antivirus scanning
- File type verification (magic bytes)

### 5. XSS (Cross-Site Scripting)

**Risk:** User input w description może zawierać scripts.

**Current mitigation:**
- React auto-escapes by default
- No `dangerouslySetInnerHTML` used

**Recommendation:**
- Add Content Security Policy headers
- Sanitize user input server-side (future)

### 6. Dependencies

**Risk:** Vulnerable npm packages.

**Current mitigation:**
- `npm audit` regularnie
- Dependabot alerts enabled (GitHub)

**Best practice:**
```bash
# Run before deployment
npm audit
npm audit fix
```

---

## 🛡️ Security Best Practices

### For Users (Urzędnicy)

1. **Nie wpisuj super wrażliwych danych** w opis (pełne numery PESEL, etc.)
2. **Używaj mocnych haseł** (future - when auth added)
3. **Logout po użyciu** na shared computers (future)
4. **Sprawdź HTTPS** przed użyciem (production)

### For Administrators

1. **Rotuj API keys** regularnie (co 90 dni)
2. **Monitor usage** OpenAI dashboard
3. **Enable 2FA** na OpenAI account
4. **Backup data** regularnie
5. **Update dependencies** (npm audit)
6. **Use HTTPS only** w production
7. **Enable CSP headers**

### For Developers

1. **Never commit secrets** (`.env` w `.gitignore`)
2. **Review PRs** dokładnie
3. **Scan dependencies** (`npm audit`)
4. **Follow OWASP Top 10**
5. **Code reviews** dla security changes
6. **Sanitize user input**
7. **Use TypeScript** (type safety)

---

## 🔍 Security Checklist

### Development
- [ ] No secrets in code
- [ ] `.env` in `.gitignore`
- [ ] TypeScript strict mode
- [ ] ESLint security rules
- [ ] No `eval()` or `dangerouslySetInnerHTML`

### Deployment
- [ ] HTTPS only (redirect HTTP → HTTPS)
- [ ] Environment variables via secrets
- [ ] CSP headers configured
- [ ] HSTS enabled
- [ ] No exposed sensitive endpoints
- [ ] Rate limiting (future)

### Monitoring
- [ ] Error tracking (Sentry)
- [ ] API usage monitoring
- [ ] Suspicious activity alerts (future)
- [ ] Regular security audits

---

## 📚 Resources

### OWASP Top 10
https://owasp.org/www-project-top-ten/

### Content Security Policy
https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP

### OpenAI Security Best Practices
https://platform.openai.com/docs/guides/safety-best-practices

### React Security
https://react.dev/reference/react-dom/server/renderToString#security-considerations

---

## 🔄 Security Updates

Subscribe to security updates:
- **GitHub:** Watch this repo → Custom → Security alerts
- **Email:** security-updates@example.com (future)
- **RSS:** (future)

---

## 🏅 Hall of Fame

Dziękujemy za zgłoszenia security issues:

<!-- 
Contributors będą dodawani tutaj po zgłoszeniu i naprawie luk
Format:
- **[@username](link)** – Typ luki, Data
-->

*Jeszcze nikogo tutaj nie ma - bądź pierwszy!* 🎯

---

## 📜 Disclosure Policy

**Responsible Disclosure:**
1. Zgłoś do nas prywatnie (security@example.com)
2. Daj nam **30 dni** na naprawę
3. Dopiero potem publish (jeśli chcesz)

**Public Disclosure:**
Po naprawie, publikujemy:
- CVE (jeśli applicable)
- Patch notes w CHANGELOG.md
- Security advisory na GitHub

---

## 📞 Contact

**Security Team:**
- 📧 Email: security@example.com
- 🔐 PGP Key: (coming soon)

**Non-security issues:**
- 🐛 Bugs: GitHub Issues
- 💬 Discussion: Discord

---

<div align="center">
  <strong>Bezpieczeństwo jest priorytetem! 🔒</strong>
  <br />
  <sub>Dziękujemy za pomoc w utrzymaniu aplikacji bezpiecznej</sub>
</div>
