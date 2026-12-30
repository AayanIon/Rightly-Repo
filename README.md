# Rightly: consumer dispute navigator (India)

The folder has two parts that work together:
- **C++ server** (`main.cpp`, `rules.hpp`): the rules engine and the API. It also serves the website.
- **Website** (`web/`): a React + TypeScript + Tailwind design. The **finished, built site is already in `public/`**, so you do NOT need Node.js just to run the project.

A C++ web application that takes a person from "I was cheated" to a ready-to-file consumer complaint.
It is **not a chatbot**. A **rules engine written in C++** makes every legal decision, and the AI only reads the user's story.

| Step | What happens | Who decides |
|---|---|---|
| Story to facts | The person writes what happened. The AI fills in the form. | AI (the person checks it) |
| Coverage | Is this a "consumer" case? (CPA 2019, s.2(7)) | C++ rules |
| Deadline | Two years from the cause of action (s.69) | C++ date maths |
| Forum | District / State / National, chosen by the amount PAID (2021 Rules) | C++ rules |
| Fee | Rule 7(2) fee table, amended 2023 | C++ rules |
| Evidence meter | Weighted checklist, 0 to 100, with advice on what is missing | C++ rules |
| Roadmap | Dated steps, adjusted when time is short or expired; `.ics` calendar file | C++ rules |
| Drafts | Seller complaint, grievance-officer email, 1915 script, legal notice, complaint | Templates (AI may polish wording) |

Every answer has a **"Why this answer?"** panel showing the rule, the working and a source from `knowledge.json`.
If a source id is missing, the automated tests fail ("cite or refuse").

## 1. What to download (you already have most of it)
Already installed from the first project: **VS Code, the g++ compiler (MSYS2 on Windows), curl, and your Groq API key.**
`httplib.h` and `json.hpp` are included in this folder.

Only if you want to EDIT the website design: **Node.js 22 LTS** (https://nodejs.org). Not needed to run the project.

New, only for GitHub: **Git** (https://git-scm.com/downloads) and a free **GitHub account** (https://github.com).

## 2. Set up
1. Extract this folder (for example to `Documents\rightly`) and open it in VS Code (File, Open Folder).
2. Copy your old `config.json` into this folder, or copy `config.example.json` to `config.json` and paste your key.
   The rules engine works **without** a key. Only the auto-fill and the wording polish need it.

## 3. Compile and run (in the VS Code terminal, inside this folder)
Windows:
```
g++ -std=c++17 -O1 -D_WIN32_WINNT=0x0A00 main.cpp -o rightly.exe -lws2_32
.\rightly.exe
```
macOS / Linux:
```
g++ -std=c++17 -O1 main.cpp -o rightly -pthread
./rightly
```
Open http://localhost:8080. Stop with Ctrl+C. Editing `index.html` or the JSON files needs only a refresh (Ctrl+F5). Editing `.cpp` or `.hpp` files needs a recompile.

## 4. Run the automated tests
```
g++ -std=c++17 tests.cpp -o tests
.\tests.exe        (Windows: the output file is tests.exe; macOS/Linux: ./tests)
```
You should see `53 passed, 0 failed`. The tests cover date maths (leap years), forum thresholds at the exact boundaries, every fee band, deadline and urgent/expired plans, coverage rules, evidence scoring and the "every source exists" check.
Put these numbers in your report.

## 5. User manual
1. **Your story**: type what happened and press *Auto-fill* (needs the key), or press *I'll fill the form myself*.
2. **Details**: check every field. Amounts and dates matter most.
3. **Evidence**: tick what you already have.
4. **Case plan**: read the four tiles (covered? deadline, where to file, fee). Open *Why this answer?* on any of them. Follow the roadmap, copy the drafts, download the documents, and add the dates to your calendar.
Your answers are saved only in your own browser (localStorage). *Start a new case* clears them.

## 6. Put the code on GitHub
GitHub stores your code, shows its history and can run your tests automatically. **GitHub cannot run this C++ server itself** (GitHub Pages only serves static pages).

1. On github.com click **New repository**. Name it `rightly`. Leave "Add a README" **unticked**. Create it.
2. In the VS Code terminal, inside this folder:
```
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git init
git add .
git status
```
3. **Check the `git status` list. `config.json` must NOT be in it** (the `.gitignore` file keeps your API key out). If it is, stop and ask for help.
4. Then:
```
git commit -m "Rightly first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/rightly.git
git push -u origin main
```
A browser window will ask you to sign in the first time.
5. Open the **Actions** tab on GitHub. The workflow in `.github/workflows/ci.yml` compiles the project and runs the tests on every push. A green tick is good evidence for your marks.
6. If your API key is ever pushed by mistake, delete it at console.groq.com and create a new one. Removing the file later does not remove it from history.

## 7. Running it as a real website (optional, later)
You need a service that runs programs, such as a small Linux server or a Docker host (Render, Railway and Fly.io all run a `Dockerfile`; check their current prices). The included `Dockerfile` builds the project. Set `RIGHTLY_API_KEY` as a secret in the host's dashboard. Environment variables `PORT` and `RIGHTLY_HOST` are supported.
Before the site is public you must add rate limiting (strangers could use up your AI credit), HTTPS, a privacy notice, and replace every SAMPLE directory entry with verified contacts. For a college demo, run it on your laptop or record a screen video instead.

## 8. Sources used (checked 27 Dec 2026)
- Pecuniary jurisdiction: Consumer Protection (Jurisdiction of the District, State and National Commissions) Rules, 2021 (PIB release, 30 Dec 2021).
- Fees: Consumer Protection (Consumer Disputes Redressal Commissions) Rules, 2020, Rule 7(2), as amended by G.S.R. 606(E), 17 Aug 2023.
- Limitation: Section 69, Consumer Protection Act, 2019.
- E-commerce grievance officer: Consumer Protection (E-Commerce) Rules, 2020, Rules 4(5) and 6(4)(b). Amended from 1 Jan 2027, so recheck.
- Filing portal: e-Jagriti (replaced e-Daakhil on 1 Jan 2025). Helpline: NCH 1915.
Entries in `knowledge.json` marked "Confirm against the official text" were not checked against the Act itself. Laws and fees change, so always re-verify before relying on them.

## 9. Limits (say these in your report)
General information only, not legal advice. India only. Covers consumer disputes, not criminal, tenancy or employment matters. The evidence score and the compensation estimate are project designs, not legal tests or predictions. The sample lawyers and organisations are fake. The AI can misread a story, so the user confirms every field.

## 10. Editing the website design (optional, needs Node.js)
The design lives in `web/src`. Colours and fonts are in `web/src/index.css` (the `@theme` block). Page text is in `web/src/lib/content.ts`. Each section is its own file in `web/src/components`, and the app screens are in `web/src/app`.

```
cd web
npm install          (once, takes a minute)
npm run dev          (live preview at http://localhost:5173, keep the C++ server running too)
npm run build        (writes the finished site into ../public, which the C++ server serves)
```
After `npm run build`, refresh http://localhost:8080 (Ctrl+F5). If you change nothing in `web/`, you never need Node.

How the website talks to the server: `web/src/lib/api.ts` calls `/api/extract` (AI reads the story), `/api/analyze` (rules engine) and `/api/directory`. Cases are saved in the browser by `web/src/lib/store.ts`.

Demo data on the landing page (the sample chat and the three feature mock-ups) is clearly labelled "Sample". Everything inside the workspace (New case, My cases) is real and uses the C++ server.
