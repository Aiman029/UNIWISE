# UniWise (`v1.4-chatbot`) — Local Run Guide

Quickstart guide for running **UniWise** from:

```text
C:\Users\Aiman\.gemini\antigravity\scratch\UNIWISE
```

*(Outside Laragon's `www` folder — uses Laravel's built-in server `php artisan serve` instead.)*

---

## 1. Prerequisites

- **PHP 8.2+** (installed via Laragon)
- **Node.js & npm** (already installed)
- **Ollama** (already installed) with model **`uniwise-assistant:latest`**

---

## 2. First-Time Setup (Skip if Already Done)

Open **PowerShell** and go to the project folder:

```powershell
cd C:\Users\Aiman\.gemini\antigravity\scratch\UNIWISE
```

### Option A — Quickest Database (SQLite, matches default `.env`)

```powershell
New-Item -ItemType File -Path "database\database.sqlite" -Force
php artisan migrate --seed
```

### Option B — Use MySQL (Laragon)

1. Start **MySQL** in Laragon.
2. Update these lines in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=career_guidance_system
DB_USERNAME=root
DB_PASSWORD=
```

3. Run migrations & seeders:

```powershell
php artisan migrate --seed
```

### Build the Ollama Model (only if `uniwise-assistant` is missing)

```powershell
ollama pull qwen2.5:7b
ollama create uniwise-assistant -f ollama/Modelfile
```

---

## 3. Running the Project (Daily Use)

### Terminal 1 — Ollama (Local AI Server)

Check if Ollama is already running:

```powershell
ollama list
```

You should see **`uniwise-assistant:latest`**. If Ollama isn't running, start it (or open the Ollama desktop app):

```powershell
ollama serve
```

### Terminal 2 — Laravel Web Server

```powershell
cd C:\Users\Aiman\.gemini\antigravity\scratch\UNIWISE
php artisan serve
```

Open **`http://127.0.0.1:8000`** in your browser.

*(Frontend assets are already built via `npm run build`. Only open a 3rd terminal with `npm run dev` when you are actively editing React/CSS files.)*

---

## 4. Testing the Chatbot

1. **Log in** at `http://127.0.0.1:8000` (register a new student account, or use the seeded admin: `admin@uniwise.com` / `admin123`).
2. Click **`Tanya AI`** in the top-right header (next to **`Panduan`**).
3. Check the status indicator in the drawer:
   - **Green dot** — `Ollama Aktif (uniwise-assistant)`
   - **Amber dot** — `Mod Sandaran Data Tempatan` (fallback mode when Ollama is offline)

> Note: Chat messages are **ephemeral** (never saved to the database). The first message after launching Ollama takes ~20s while the model loads onto the GPU; follow-up replies take ~2–5s.

### Sample Prompts to Try

- `Apa kod RIASEC & merit SPM saya?`
- `Apa syarat untuk kod UPU UA4222001?`
- `Berapa skor merit Diploma Bahasa Etnik?` *(verifies `null` merit is never invented)*
- `Kalau Matematik saya naik ke A+, berapa merit saya?` *(runs `simulate_merit_change` without saving to DB)*
- `Siapa menang bola malam tadi?` *(off-topic guardrail)*

---

## 5. Automated Tests & Anti-Hallucination Eval

```powershell
cd C:\Users\Aiman\.gemini\antigravity\scratch\UNIWISE

# Run all 43 Unit + Feature tests (uses in-memory SQLite, no Ollama needed)
php artisan test

# Run 25-case live anti-hallucination benchmark (needs seeded DB + running Ollama)
php artisan chatbot:eval
```

---

## 6. Common Troubleshooting

| Issue | Fix |
| --- | --- |
| Chatbot shows amber **Mod Sandaran Data Tempatan** | Start Ollama (`ollama serve`) and verify `ollama list` shows `uniwise-assistant:latest`. |
| `Database file at path [...database.sqlite] does not exist` | Run `New-Item -ItemType File -Path "database\database.sqlite" -Force` then `php artisan migrate --seed`. |
| UI changes aren't showing | Run `npm run build` (or keep `npm run dev` running while editing). |
| `composer install` / `dump-autoload` hangs on PHP 8.4 | Laragon's bundled Composer 2.4.1 conflicts with PHP 8.4 during `optimize-autoloader`. Update Composer (`composer self-update`) when ready. |
| Stop the servers | Press `Ctrl + C` in each terminal. |

---

*See [README.md](./README.md) for the full UniWise FYP documentation.*
