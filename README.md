# F1 Stats Hub

Studentski projekt iz kolegija *Nerelacijske baze podataka* (PMF Split).
Web aplikacija za pregled povijesnih podataka Formule 1 (sezone, vozači,
konstruktori, utrke, poredak, agregirana analitika), s autentifikacijom i
osobnim favoritima. Podaci se povlače s otvorenog Ergast (Jolpica) API-ja
i pohranjuju u MongoDB.

## Tehnologije

* **Baza podataka:** MongoDB (lokalno, Atlas ili in-memory za demo)
* **Backend:** Node.js, Express, Mongoose, JWT autentifikacija, bcrypt
* **Frontend:** React, Vite, Redux Toolkit, React Router, react-toastify
* **Izvor podataka:** https://api.jolpi.ca/ergast/f1/ (cijela povijest F1 od 1950.)

## Brzi start

### Preduvjeti

* **Node.js 20+** (Node 18 također radi)
* Sve ostalo (MongoDB) skripta povlači sama — ne moraš ništa ručno instalirati.

### 1. Klon repozitorija

```bash
git clone https://github.com/<tvoj-username>/f1-stats-hub.git
cd f1-stats-hub
```

### 2. Backend

```bash
cd backend
cp .env.example .env       # ili na Windowsu: copy .env.example .env
npm install
npm start
```

Backend sluša na `http://localhost:5000`. Pri **prvom pokretanju** dogodit će se sljedeće:

1. Skida se MongoDB binary (~600 MB, jednokratno, traje par minuta ovisno o vezi).
2. Pokreće se *in-memory* MongoDB instanca.
3. Skripta `importErgast.js` uvozi sezone navedene u `SEED_SEASONS` iz `.env`-a
   (po defaultu 2022., 2023. i 2024.). Uvoz traje **~2 minute** za tri sezone.

Nakon toga server normalno odgovara na sve rute (vidi popis ispod).

### 3. Frontend

U **novom terminalu**:

```bash
cd frontend
npm install
npm run dev
```

Otvori `http://localhost:5173/`. Vite preusmjerava sve `/api/*` pozive na backend.

## Što ćeš vidjeti

* **Početna** s brojem dokumenata u svakoj kolekciji (`/api/analytics/summary`)
* **Sezone** s listom svih uvezenih sezona
* **Detalj sezone** s tri kartice: kalendar, poredak vozača, poredak konstruktora
* **Detalj utrke** s tablicom rezultata
* **Vozači** s pretragom po imenu/kodu i klikabilnim profilima
* **Konstruktori** s pretragom
* **Analitika** s tri agregirana prikaza
* **Registracija / Prijava** preko JWT-a
* **Omiljeni** za prijavljene korisnike

## Konfiguracija (`backend/.env`)

| Varijabla | Default | Što radi |
| --- | --- | --- |
| `PORT` | `5000` | Port na kojem sluša Express |
| `JWT_SECRET` | dev string | Tajni ključ za potpisivanje JWT tokena |
| `MONGODB_URI` | prazno | Ako prazno, koristi se `mongodb-memory-server`. Za pravu bazu postavi npr. `mongodb://localhost:27017/f1stats` ili Atlas URI. |
| `SEED_SEASONS` | `2022,2023,2024` | Koje sezone uvozi auto-seed. Može i `all` za sve od 1950. |
| `ERGAST_BASE` | `https://api.jolpi.ca/ergast/f1` | Bazni URL API-ja |

### Pravi MongoDB umjesto in-memory

Ako želiš podatke koji preživljavaju restart, instaliraj
[MongoDB Community](https://www.mongodb.com/try/download/community) ili otvori
besplatni cluster na [MongoDB Atlas](https://www.mongodb.com/atlas), pa u
`.env` postavi:

```
MONGODB_URI=mongodb://localhost:27017/f1stats
```

ili

```
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/f1stats
```

### Uvoz cijele povijesti (1950–danas)

```
SEED_SEASONS=all
```

Traje 30–40 minuta zbog rate-limita API-ja. Rezultira sa ~877 vozača, ~213
konstruktora, ~1 156 utrka i ~26 000 rezultata.

## Struktura projekta

```
f1-stats-hub/
├── backend/
│   ├── config/db.js            # Spajanje na MongoDB
│   ├── models/                 # Mongoose sheme
│   ├── controllers/            # Logika rute (CRUD + agregacije)
│   ├── routes/                 # Express rute
│   ├── middleware/             # JWT i error handling
│   ├── scripts/
│   │   ├── importErgast.js     # Uvoz s Ergast API-ja
│   │   └── previewCollections.js  # Generira HTML pregled kolekcija
│   ├── server.js               # Ulazna točka
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/              # React stranice
│   │   ├── components/         # Header, Spinner, PrivateRoute
│   │   ├── features/           # Redux Toolkit slice-ovi
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── index.html
├── seminar/
│   ├── seminar.md              # Tekst seminarskog rada
│   ├── seminar.docx            # Word inačica
│   └── md-to-docx.ps1          # Skripta za regeneraciju .docx-a
└── README.md
```

## MongoDB tehnike koje projekt demonstrira

* **Reference + denormalizacija**: `results` ima i `ObjectId` referencu na `race`
  i denormalizirane stringove `driverId` / `constructorId`. Reference olakšavaju
  populate, denormalizacija olakšava agregacije.
* **Embedded dokumenti**: `circuit` unutar `Race`.
* **Composite unique indeksi**: `season+round`, `season+round+driverId`,
  `user+type+refId`.
* **Aggregation pipeline**: `$match`, `$group`, `$sort`, `$limit`, `$lookup`,
  `$unwind`, `$addToSet`, `$project` (vidi `controllers/analyticsController.js`).

## REST API (sažetak)

### Javne rute
| Metoda | Ruta | Opis |
| --- | --- | --- |
| GET | `/api/health` | Health-check |
| GET | `/api/analytics/summary` | Brojači po kolekciji |
| GET | `/api/analytics/top-winners?limit=10` | Top vozači po pobjedama |
| GET | `/api/analytics/grid-vs-finish` | Prosjek finiša po grid poziciji |
| GET | `/api/analytics/points-by-nationality?season=2024` | Bodovi po naciji |
| GET | `/api/drivers?q=lewis` | Pretraga vozača |
| GET | `/api/drivers/:driverId` | Profil + agregirana statistika |
| GET | `/api/constructors` / `/api/constructors/:id` | Konstruktori |
| GET | `/api/seasons/seasons` | Popis sezona |
| GET | `/api/seasons/:season/races` | Kalendar sezone |
| GET | `/api/seasons/:season/races/:round` | Rezultati utrke |
| GET | `/api/seasons/:season/standings/drivers` | Poredak vozača |
| GET | `/api/seasons/:season/standings/constructors` | Poredak konstruktora |

### Autentifikacija
| Metoda | Ruta | Opis |
| --- | --- | --- |
| POST | `/api/users` | Registracija |
| POST | `/api/users/login` | Prijava (vraća JWT) |
| GET | `/api/users/me` | Dohvat trenutnog korisnika |

### Favoriti (zahtjeva JWT)
| Metoda | Ruta | Opis |
| --- | --- | --- |
| GET | `/api/favorites` | Popis |
| POST | `/api/favorites` | Dodaj `{ type, refId, label }` |
| DELETE | `/api/favorites/:id` | Ukloni |

## Troubleshooting

* **`EADDRINUSE` na portu 5000 ili 5173** — već radi neki drugi proces.
  Ubij ga ili promijeni port (`PORT` u `.env` za backend).
* **Backend visi pri prvom pokretanju** — to je preuzimanje MongoDB binarya
  preko `mongodb-memory-server`. Pričekaj 1-3 minute.
* **Auto-seed je spor** — Ergast API ima rate-limit. Skripta sama radi pauze i
  retry pri 429. Sve sezone traju 30-40 min.
* **`MongoNetworkError`** — ako si postavio vlastiti `MONGODB_URI`, provjeri da
  je MongoDB stvarno pokrenut na toj adresi.

## Licenca

Ovaj projekt je napravljen u edukativne svrhe.
F1 podaci su vlasništvo trećih strana i koriste se preko otvorenog Ergast
API-ja. Ovaj projekt nije povezan s Formula 1 Group, FIA-om ili njihovim
podružnicama.
