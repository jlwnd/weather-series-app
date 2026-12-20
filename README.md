# weather-series

Aplikacja do zbierania i prezentacji temperatury powietrza w wielu miastach
(Warszawa, Funchal, Heraklion, Busan) jako serii pomiarowych w czasie. Projekt
na przedmiot Zaawansowane Aplikacje Internetowe (26Z).

Dane pochodzą z autonomicznych czujników (generator danych) wysyłających wyniki
do API; interfejs służy wyłącznie do prezentacji (wykres + tabela, filtrowanie
po czasie i seriach). Zalogowany administrator zarządza seriami i czujnikami.

## Stos technologiczny

| Warstwa    | Technologia                          |
| ---------- | ------------------------------------ |
| Backend    | Node.js + Fastify                    |
| Baza       | PostgreSQL (Neon) + Drizzle ORM      |
| Frontend   | React + Vite + Recharts              |
| Generator  | Node.js (CLI)                        |
| Hosting    | Render (aplikacja) + Neon (baza)     |

## Struktura katalogów

| Katalog      | Zawartość                                        |
| ------------ | ------------------------------------------------ |
| `backend/`   | Serwer Fastify, API, autoryzacja                 |
| `frontend/`  | Aplikacja SPA (React)                            |
| `generator/` | Emulator czujnika (CLI) wysyłający wyniki do API |
| `docs/`      | Dokumentacja projektu (źródło PDF, diagram ERD)  |

## Uruchomienie lokalne

Wymagania: Node.js 24 lub nowszy (backend i generator są uruchamiane bezpośrednio
z plików TypeScript, bez kompilacji), npm oraz Docker (lokalna baza PostgreSQL 16).
Instrukcję sprawdzono na Node.js 24.13 i Dockerze 28.

1. Konfiguracja - w pliku `.env` należy ustawić `DATABASE_URL` na lokalną bazę
   oraz dane konta administratora (np. `admin` / `admin12345`):

   ```bash
   cp .env.example .env
   # DATABASE_URL=postgres://weather:weather@localhost:5432/weather
   # ADMIN_USERNAME=admin
   # ADMIN_PASSWORD=admin12345
   ```

2. Baza danych:

   ```bash
   docker compose up -d
   ```

3. Frontend - zbudowana aplikacja jest serwowana przez backend, dlatego należy ją
   zbudować przed uruchomieniem serwera:

   ```bash
   cd frontend
   npm install
   npm run build
   ```

4. Backend - migracje tworzą strukturę bazy, a konto administratora jest tworzone
   przy pierwszym uruchomieniu na podstawie zmiennych `ADMIN_*`:

   ```bash
   cd backend
   npm install
   npm run db:migrate
   npm run dev
   ```

   Aplikacja jest dostępna pod adresem http://localhost:3000. Podczas pracy nad
   interfejsem można dodatkowo uruchomić `npm run dev` w katalogu `frontend/`
   (http://localhost:5173, żądania `/api` są przekazywane do portu 3000).

5. Dane przykładowe (F11) - skrypt loguje administratora, tworzy cztery serie,
   rejestruje dla każdej czujnik i wysyła przez API rzeczywiste temperatury
   godzinowe z usługi Open-Meteo:

   ```bash
   cd generator
   npm run seed
   ```

## Generator danych (emulator czujnika)

Generator wysyła wyniki do aplikacji wyłącznie przez API
(`POST /api/measurements` z nagłówkiem `X-API-Key`). Klucz czujnika otrzymuje się
w widoku **Konfiguracja** po rejestracji czujnika.

```bash
cd generator
node generate.ts --api <adres aplikacji> --key=<klucz czujnika> [opcje]
```

| Parametr     | Opis                                                                     | Domyślnie        |
| ------------ | ------------------------------------------------------------------------ | ---------------- |
| `--api`      | adres aplikacji (wymagany)                                               | -                |
| `--key`      | klucz API czujnika; można go też podać w zmiennej `SENSOR_API_KEY`       | -                |
| `--mode`     | `backfill` - seria wyników z przeszłości, `live` - bieżące wyniki co `--interval` | `backfill` |
| `--source`   | `openmeteo` - rzeczywiste temperatury, `sine` - przebieg sinusoidalny, `random` - wartości losowe | `openmeteo` |
| `--lat`, `--lon` | współrzędne miejsca (wymagane dla `openmeteo`)                       | -                |
| `--from`, `--to` | zakres dat `RRRR-MM-DD` dla `backfill` + `openmeteo`                 | 9-6 dni wstecz   |
| `--count`    | liczba wyników dla `backfill` + `sine`/`random` (co godzinę wstecz)      | `24`             |
| `--interval` | odstęp między wynikami w trybie `live`, w sekundach                      | `10`             |
| `--min`, `--max` | zakres wartości dla `sine`/`random`                                  | `-20`, `45`      |

Wartości ujemne oraz klucze zaczynające się od `-` należy podawać ze znakiem `=`
(np. `--min=-5`, `--key=-abc...`). Odrzucony wynik (np. spoza zakresu serii)
generator zgłasza czytelnym komunikatem, np.
`Rejected (422): Value 60.5 is outside the series range [-25, 40]`.

Przykłady:

```bash
# 48 wartości sinusoidalnych z przeszłości
node generate.ts --api http://localhost:3000 --key=<klucz> --source sine --count 48 --min=-5 --max=30

# bieżąca temperatura w Warszawie co 60 s
node generate.ts --api http://localhost:3000 --key=<klucz> --mode live --interval 60 --lat 52.2297 --lon 21.0122
```
