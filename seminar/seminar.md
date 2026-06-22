# SVEUČILIŠTE U SPLITU

## PRIRODOSLOVNO-MATEMATIČKI FAKULTET

&nbsp;

&nbsp;

&nbsp;

# SEMINARSKI RAD

## F1 STATS HUB: WEB APLIKACIJA ZA PREGLED PODATAKA FORMULE 1 UZ MONGODB

&nbsp;

&nbsp;

Student:

Ime i prezime studenta

Studij: ...

&nbsp;

&nbsp;

Split, lipanj 2026.

\newpage

# SADRŽAJ

1. UVOD ................................................................................................................. 1
2. RAZVOJNA TEHNOLOGIJA ........................................................................... 2
   2.1. Baza podataka MongoDB ............................................................................ 2
   2.2. Mongoose ODM ............................................................................................ 3
   2.3. Backend: Node.js i Express ......................................................................... 4
   2.4. Frontend: React i Redux Toolkit ................................................................ 4
   2.5. Izvor podataka: Ergast (Jolpica) API ......................................................... 5
3. REALIZACIJA PROJEKTA .............................................................................. 6
   3.1. Nerelacijska baza podataka ......................................................................... 6
       3.1.1. Definiranje kolekcija ......................................................................... 6
       3.1.2. Izrada baze podataka ........................................................................ 9
       3.1.3. Uvoz podataka s Ergast API-ja ........................................................ 9
   3.2. Aplikacija .................................................................................................... 11
       3.2.1. Backend ............................................................................................. 11
       3.2.2. Frontend ............................................................................................ 14
       3.2.3. Agregacijski upiti ............................................................................. 16
   3.3. Opis aplikacije ............................................................................................. 18
4. ZAKLJUČAK ..................................................................................................... 22
5. LITERATURA .................................................................................................... 23

\newpage

# 1. UVOD

Formula 1 je sport s vrlo dugom poviješću natjecanja, što ostavlja iznimno bogat skup podataka o vozačima, momčadima, utrkama i njihovim rezultatima. Prvo prvenstvo održano je 1950. godine na stazi Silverstone, a od tada se broj utrka i sudionika kontinuirano povećavao. Današnji navijači i analitičari često žele brzo pregledati povijesne statistike, usporediti vozače kroz različite ere ili pronaći detalje pojedinačne utrke. Tradicionalni izvori takvih podataka su web stranice fanovskih projekata ili službene stranice FIA-e, ali rijetko nude jedinstveno mjesto za sve takve upite.

Cilj ovog projekta je izrada web aplikacije pod nazivom F1 Stats Hub. Aplikacija korisnicima omogućuje pretraživanje vozača i konstruktora, pregled poretka po sezonama, prikaz rezultata pojedinačnih utrka te jednostavnu analizu prikupljenih podataka. Razvijena je kao primjer korištenja nerelacijske baze podataka MongoDB u modernoj web aplikaciji. Podaci su prikupljeni s javno dostupnog Ergast API-ja, koji obuhvaća cijelu povijest natjecanja od 1950. godine do danas.

U radu su opisane korištene tehnologije, modeliranje kolekcija u MongoDB-u, izrada backenda i frontenda te konkretni primjeri agregacijskih upita koji se koriste u aplikaciji. Posebna pozornost posvećena je objašnjenju razloga odabira nerelacijske baze za ovu vrstu podataka.

\newpage

# 2. RAZVOJNA TEHNOLOGIJA

## 2.1. Baza podataka MongoDB

MongoDB je dokumentno orijentirana baza podataka koja pripada skupini NoSQL sustava. Za razliku od relacijskih baza koje pohranjuju podatke u tablice sa strogo definiranim stupcima, MongoDB pohranjuje dokumente u BSON formatu (engl. *Binary JSON*), binarnoj inačici JSON-a optimiziranoj za pohranu i prijenos. Svaki dokument je samostalna cjelina i može imati različite atribute, čak i unutar iste kolekcije.

Osnovni pojmovi u MongoDB-u prikazani su u nastavku:

* baza podataka sadrži više kolekcija
* kolekcija je analogna tablici u relacijskoj bazi, ali bez stroge sheme
* dokument je analogan retku u tablici i pohranjuje se kao BSON objekt
* polje (engl. *field*) je analogno stupcu

MongoDB nudi nekoliko značajki koje su važne za ovaj projekt. Prva je fleksibilna shema. Dokumenti unutar iste kolekcije ne moraju imati identičan skup polja. To je korisno kod F1 podataka jer se kroz godine mijenjao broj polja u rezultatima utrke. Najbrži krug se primjerice evidentira tek od 1991. godine, a redoslijed na startnoj rešetki ovisi o pravilima sezone. Druga značajka su indeksi. MongoDB podržava jednoznačne i složene indekse, što omogućuje brzo pretraživanje po više polja istovremeno. Treća značajka je agregacijski okvir (engl. *aggregation framework*). Riječ je o lancu operatora poput `$match`, `$group`, `$lookup` i `$project`, koji se izvodi nad kolekcijom i vraća transformirani rezultat. Sve statistike u aplikaciji izračunate su agregacijama umjesto klasičnim upitima. Četvrta značajka je nativna podrška za repliciranje i sharding, što MongoDB čini pogodnim za aplikacije s velikim brojem korisnika.

U projektu se koristi MongoDB Community Edition 7.0.24 koji je pokrenut lokalno na portu 27017. Datoteke baze pohranjene su u mapi `C:\Users\<korisnik>\f1stats-data`.

## 2.2. Mongoose ODM

Za komunikaciju s MongoDB-om iz Node.js okruženja korištena je biblioteka Mongoose, koja pruža ODM sloj (engl. *Object Document Mapping*). Iako MongoDB sam po sebi nema strogu shemu, Mongoose omogućuje definiranje shema u kodu aplikacije i validaciju podataka prije zapisivanja. Svaki model vezan je za jednu kolekciju i nudi metode poput `find`, `create`, `updateOne` i `aggregate`, kao i međuslojeve za predobradu (npr. hashiranje lozinke prije zapisa).

Mongoose podržava i virtualna polja, indekse, prebrojavanja te `populate` operaciju koja je analogna JOIN-u u relacijskim bazama, ali se izvodi na strani aplikacije, a ne na strani baze.

## 2.3. Backend: Node.js i Express

Backend je razvijen u Node.js izvršnoj okolini za JavaScript koja se temelji na V8 motoru. Node.js je odabran jer dijeli isti jezik s frontendom (JavaScript), što olakšava razvoj i razmjenu podataka u JSON formatu. Za web sloj korišten je Express, minimalistički okvir koji nudi rutiranje, parsiranje zahtjeva i lanac međuslojeva.

Backend implementira REST API s rutama za prijavu i registraciju korisnika, dohvat i pretraživanje vozača i konstruktora, prikaz utrka i rezultata te agregacijske endpointe za statistike. Autentifikacija je riješena pomoću JWT tokena (engl. *JSON Web Token*) koji se klijentu vraćaju nakon uspješne prijave i prilažu u zaglavlju `Authorization` za pristup zaštićenim rutama.

Lozinke se prije zapisa u bazu hashiraju koristeći biblioteku `bcrypt` sa solju duljine 10. Time se osigurava da niti administrator baze ne može pročitati lozinke korisnika.

## 2.4. Frontend: React i Redux Toolkit

Frontend dio aplikacije razvijen je u React biblioteci uz Vite alat za razvoj i kompilaciju. Vite je odabran zbog brzog vremena pokretanja i učinkovitog HMR-a (engl. *Hot Module Replacement*) u odnosu na starije rješenje *Create React App*.

Za upravljanje globalnim stanjem aplikacije korišten je Redux Toolkit. Aplikacija ima dva slice-a: jedan za autentifikaciju korisnika i drugi za favorite. Asinkroni pozivi prema backendu izvode se kroz `createAsyncThunk`, čime se elegantno upravlja stanjima `pending`, `fulfilled` i `rejected`. Pohrana korisničkog tokena izvedena je preko `localStorage`, što omogućuje da prijava preživi osvježavanje stranice.

Rutiranje između stranica izvedeno je pomoću React Router biblioteke, dok se za skočne obavijesti koristi `react-toastify`. Vizualni stil aplikacije izveden je u tematici Formule 1 sa žarkim bojama, debelim crnim obrubima i animacijama u stripovskom stilu, što ostavlja dojam živahnog F1 brenda.

## 2.5. Izvor podataka: Ergast (Jolpica) API

Za izvor F1 podataka korišten je Ergast API, otvoreni javni servis koji nudi povijesne podatke o Formuli 1 od 1950. godine. Originalna inačica Ergast servisa najavila je gašenje krajem 2024. godine, no zajednica je pokrenula nasljednika pod nazivom Jolpica F1, koji prati isti format URL-ova i istu strukturu odgovora. Aplikacija se spaja na adresu `https://api.jolpi.ca/ergast/f1/`.

API vraća podatke u JSON formatu. Tipično se dohvaća po sezonama, sa zasebnim krajnjim točkama za vozače, konstruktore, utrke i rezultate.

\newpage

# 3. REALIZACIJA PROJEKTA

## 3.1. Nerelacijska baza podataka

### 3.1.1. Definiranje kolekcija

Baza F1 Stats Huba sastoji se od šest kolekcija. Pet kolekcija sadrži domenske podatke (vozači, konstruktori, utrke, rezultati i favoriti), a jedna sadrži korisničke račune (Tablica 1).

**Tablica 1.** Pregled kolekcija u bazi.

| Kolekcija    | Namjena                                       | Broj dokumenata |
| ------------ | --------------------------------------------- | --------------- |
| users        | korisnički računi                             | ovisi o broju prijavljenih |
| drivers      | povijesni popis vozača                        | 877             |
| constructors | povijesni popis konstruktora                  | 213             |
| races        | sve utrke od 1950. do 2026. godine            | 1 156           |
| results      | rezultati pojedinačnih utrka po vozaču        | 25 938          |
| favorites    | korisnikovi favoriti                          | ovisi o korisniku |

Za svaku kolekciju definirana je Mongoose shema koja propisuje koja su polja obavezna, koja su jedinstvena i koje veze postoje prema drugim kolekcijama.

Shema `users` sadrži ime korisnika, jedinstveni email i hashiranu lozinku te automatski generirane vremenske oznake. Primjer dokumenta prikazan je na Slici 1.

*[Slika 1: Primjer dokumenta u kolekciji users]*

Shema `drivers` koristi vanjski identifikator `driverId` kao prirodni ključ koji dolazi iz Ergast API-ja, te dodatna polja kao što su ime, prezime, datum rođenja, nacionalnost i poveznica na Wikipedia stranicu. Polje `driverId` indeksirano je kao jedinstveno. Primjer dokumenta prikazan je na Slici 2.

*[Slika 2: Primjer dokumenta u kolekciji drivers]*

Shema `constructors` slijedi isti uzorak (`constructorId` kao prirodni ključ).

Shema `races` sadrži broj sezone (`season`), broj kola (`round`), naziv utrke te ugrađeni (engl. *embedded*) podokument `circuit` s podacima o stazi (ime, mjesto, država). Ugrađivanje je odabrano umjesto reference jer je staza čvrsto povezana s utrkom i ne mijenja se zasebno. Definiran je složeni jedinstveni indeks po poljima `season` i `round`, čime se sprječava dupliciranje iste utrke. Primjer dokumenta prikazan je na Slici 3.

*[Slika 3: Primjer dokumenta u kolekciji races]*

Shema `results` je središnja u bazi. Svaki dokument predstavlja jedan rezultat jednog vozača u jednoj utrci. Sadrži referencu (ObjectId) na pripadajuću utrku te denormalizirana polja `season`, `round`, `driverId` i `constructorId`. Denormalizacija je odabrana iz dva razloga: prvi je jednostavnost pisanja agregacijskih upita bez `populate` operacije, a drugi je izbjegavanje skupih `$lookup` operacija za jednostavne statistike. Definiran je složeni jedinstveni indeks na trojku (`season`, `round`, `driverId`). Primjer dokumenta prikazan je na Slici 4.

*[Slika 4: Primjer dokumenta u kolekciji results]*

Shema `favorites` povezuje korisnika i objekt koji je označen kao omiljeni. Objekt može biti vozač ili konstruktor (polje `type`), a polje `refId` pohranjuje vanjski identifikator iz odgovarajuće kolekcije. Sprječavanje duplikata izvedeno je složenim jedinstvenim indeksom (`user`, `type`, `refId`). Kod sheme prikazan je na Slici 5.

*[Slika 5: Mongoose shema kolekcije favorites]*

### 3.1.2. Izrada baze podataka

Baza je pokrenuta lokalno na operacijskom sustavu Windows 11. Korišten je MongoDB Community Edition verzije 7.0.24, pokrenut s argumentom `--dbpath` koji pokazuje na mapu `C:\Users\<korisnik>\f1stats-data`. MongoDB sluša na portu 27017 i veže se za lokalnu adresu `127.0.0.1`.

Sama izrada baze i kolekcija u MongoDB-u ne provodi se eksplicitno. Naredba `CREATE DATABASE` ne postoji, već baza i kolekcija nastaju automatski pri prvom upisu dokumenta. Indeksi se kreiraju iz Mongoose shema pri pokretanju aplikacije, prilikom spajanja na bazu.

### 3.1.3. Uvoz podataka s Ergast API-ja

Uvoz podataka izveden je kroz Node.js skriptu `importErgast.js`. Skripta po sezoni redom dohvaća popis vozača, konstruktora, utrka i rezultata, te ih sprema u MongoDB pomoću operacije `upsert` (kombinacija `update` i `insert`). Time se uvoz može sigurno ponoviti za istu sezonu bez stvaranja duplikata. Dio koda skripte prikazan je na Slici 6.

*[Slika 6: Dio koda skripte importErgast.js]*

Kako bi se izbjeglo opterećenje API-ja, između stranica rezultata postavljen je razmak od 250 milisekundi. U slučaju primanja HTTP statusa 429 (engl. *Too Many Requests*), skripta uvodi povećan razmak i ponovo pokušava. Maksimalan broj pokušaja je pet.

Skripta se može pokrenuti samostalno (`npm run seed`) ili automatski pri pokretanju backenda ako je baza prazna. Ova druga opcija je važna jer se cijeli uvoz mora dogoditi samo jednom; nakon toga podaci ostaju u perzistentnoj bazi.

Za potrebe ovog rada uvezene su sve sezone od 1950. do 2026. godine. Konačni broj dokumenata u svakoj kolekciji prikazan je u Tablici 1.

## 3.2. Aplikacija

### 3.2.1. Backend

Glavna datoteka backenda je `server.js`. Ona učitava varijable iz `.env` datoteke, spaja se na MongoDB, registrira sve rute i pokreće Express server. Struktura mape `backend` slijedi uobičajeni obrazac:

* `config` sadrži postavku spajanja na bazu podataka
* `models` sadrži Mongoose sheme
* `controllers` sadrži funkcije s logikom za pojedinu rutu
* `routes` sadrži definicije Express ruta
* `middleware` sadrži zaštitu (JWT) i obradu pogrešaka
* `scripts` sadrži skriptu za uvoz s Ergast API-ja

Rute koje aplikacija nudi:

* `/api/users` za autentifikaciju (registracija, prijava, dohvat trenutnog korisnika)
* `/api/drivers` za vozače
* `/api/constructors` za konstruktore
* `/api/seasons` za sezone, utrke i poretke
* `/api/favorites` za korisnikove favorite (zaštićeno)
* `/api/analytics` za agregacijske upite

Primjer kontrolera za vozače prikazan je na Slici 7. Kontroler dohvaća popis vozača iz baze uz mogućnost filtriranja po nacionalnosti i tekstualnoj pretrazi imena, prezimena ili koda vozača. Za pretragu se koristi regularni izraz s neosjetljivošću na velika i mala slova.

*[Slika 7: Kontroler za rad s vozačima]*

Autentifikacijski međusloj prikazan je na Slici 8. Provjerava postoji li u zaglavlju `Authorization` važeći Bearer token. Ako je token valjan, iz njega se izvlači korisnikov identifikator, dohvaća korisnik iz baze i pridružuje objektu `req`. Sve zaštićene rute koje se nalaze ispod `/api/favorites` koriste ovaj međusloj.

*[Slika 8: JWT autentifikacijski međusloj]*

Postupak prijave i registracije korisnika koristi `bcrypt` za hashiranje lozinke i `jsonwebtoken` za generiranje tokena. Token se klijentu šalje uz osnovne podatke o korisniku i sprema na strani klijenta u `localStorage`. Token ima trajanje od 30 dana.

### 3.2.2. Frontend

Frontend dio aplikacije organiziran je u sljedećoj strukturi:

* `src/components` za zajedničke komponente (Header, Spinner, PrivateRoute)
* `src/pages` za stranice (Home, Login, Register, Drivers, Constructors, Seasons, Favorites, Analytics i druge)
* `src/features` za Redux slice-ove (auth, favorites)

Glavna datoteka aplikacije je `App.jsx`, u kojoj je definirano rutiranje pomoću React Router-a. Zaglavlje prikazuje navigaciju i različite gumbe ovisno o tome je li korisnik prijavljen. Vizualni dojam dopunjen je animacijom malog automobila koji se vozi preko zaglavlja i ostavlja trag dima.

Autentifikacijski slice (Slika 9) upravlja stanjem prijave. Sadrži `createAsyncThunk` pozive za registraciju, prijavu i odjavu. Nakon uspješne prijave, podaci o korisniku (uključujući token) spremaju se u `localStorage` i koriste pri narednim zahtjevima prema backendu.

*[Slika 9: authSlice za stanje prijave i registracije]*

Pristup zaštićenim stranicama (npr. Favoriti) izveden je preko komponente `PrivateRoute` koja, ako korisnik nije prijavljen, automatski preusmjerava na rutu `/login`.

Za komunikaciju s backendom koristi se biblioteka `axios`. Konfiguriran je jedan zajednički klijent koji automatski u svaki zahtjev dodaje `Authorization` zaglavlje s tokenom iz `localStorage`-a, ako postoji.

### 3.2.3. Agregacijski upiti

Najveća prednost MongoDB-a za ovaj projekt vidi se u agregacijskim upitima. Sve statistike u aplikaciji izračunavaju se na strani baze, što omogućuje rad nad cijelom kolekcijom rezultata (skoro 26 tisuća dokumenata) u nekoliko milisekundi.

Primjer 1 prikazuje upit za pronalazak vozača s najviše pobjeda u cijeloj povijesti. Upit najprije filtrira sve rezultate u kojima je vozač završio prvi (`$match`), zatim grupira po `driverId` i broji pobjede (`$group`), te sortira opadajuće. Kod upita prikazan je na Slici 10.

*[Slika 10: Agregacijski upit za top vozače po pobjedama]*

Primjer 2 prikazuje upit za zbroj bodova po nacionalnosti vozača u određenoj sezoni. Upit kombinira `$match` za filtriranje sezone, `$lookup` za spajanje s kolekcijom vozača, `$unwind` za rastavljanje rezultata spajanja, te `$group` za zbrajanje bodova po nacionalnosti. Kod upita prikazan je na Slici 11.

*[Slika 11: Agregacijski upit za bodove po nacionalnosti]*

Primjer 3 prikazuje upit za poredak vozača u određenoj sezoni. Upit grupira rezultate po `driverId`, zbraja bodove, te koristi uvjetne sume (`$sum` u kombinaciji s `$cond`) za brojanje pobjeda i postolja.

Sve agregacije izvode se brzo zahvaljujući indeksima koji postoje na poljima `driverId`, `constructorId`, `season` i `round`.

## 3.3. Opis aplikacije

Pri otvaranju aplikacije korisnik vidi početnu stranicu (Slika 12) s pregledom svih kolekcija u bazi i brzim pristupom glavnim sekcijama. Brojke se dohvaćaju s agregacijskog endpointa `/api/analytics/summary`. U dnu stranice prikazana su sva 77 sezona kao prečaci.

*[Slika 12: Početna stranica aplikacije]*

Klikom na sekciju **Sezone** otvara se popis svih sezona od 1950. do 2026. godine (Slika 13). Sezone su prikazane kao kartice s pastelnim pozadinama.

*[Slika 13: Popis svih sezona]*

Odabir pojedine sezone vodi na stranicu s tri kartice: kalendar utrka, poredak vozača i poredak konstruktora (Slika 14). Kartica s utrkama prikazuje kolone, naziv staze i datum. Poredak vozača prikazuje pobjede, postolja i ukupne bodove.

*[Slika 14: Detaljna stranica sezone s tri kartice]*

Klikom na utrku otvara se detaljna stranica s rezultatima utrke (Slika 15). Tablica je sortirana po završnoj poziciji. Prva tri mjesta su istaknuta zlatnom, srebrnom i brončanom bojom.

*[Slika 15: Detaljna stranica utrke s rezultatima]*

Sekcija **Vozači** omogućuje pretraživanje vozača po imenu, prezimenu, kodu i nacionalnosti (Slika 16). Klikom na vozača prikazuje se profil s ukupnim brojem startova, pobjeda, postolja i prosječnom završnom pozicijom (Slika 17). Identično vrijedi za sekciju **Konstruktori**.

*[Slika 16: Stranica s popisom vozača i pretragom]*

*[Slika 17: Profil pojedinog vozača s agregiranim statistikama]*

Stranica **Analitika** (Slika 18) prikazuje tri agregirana prikaza. Prvi je popis najboljih vozača po pobjedama svih vremena. Drugi prikaz su bodovi po nacionalnosti za odabranu sezonu. Treći prikaz je tablica koja prikazuje prosječnu završnu poziciju ovisno o startnoj poziciji.

*[Slika 18: Stranica analitika s grafičkim prikazima]*

Korisnik se može registrirati i prijaviti (Slike 19 i 20). Nakon prijave, u zaglavlju se umjesto gumba *Prijava* i *Registracija* pojavljuje ime korisnika i gumb *Odjava*, te dodatna stavka navigacije *Omiljeni*.

*[Slika 19: Stranica prijave]*

*[Slika 20: Stranica registracije]*

Sekcija **Omiljeni** dostupna je samo prijavljenim korisnicima i prikazuje sve vozače i konstruktore koje je korisnik označio zvjezdicom (Slika 21). Zvjezdica se može pritisnuti na popisu vozača, na popisu konstruktora i na detaljnoj stranici vozača. Favoriti se pohranjuju u kolekciju `favorites` uz korisnikov identifikator.

*[Slika 21: Stranica Omiljeni za prijavljenog korisnika]*

\newpage

# 4. ZAKLJUČAK

Cilj ovog projekta bila je izrada cjelovite web aplikacije koja koristi nerelacijsku bazu podataka MongoDB za pregled povijesnih podataka Formule 1. Razvijena aplikacija pokriva cijelu povijest prvenstva od 1950. do 2026. godine i sadrži skoro 26 tisuća dokumenata s rezultatima utrka, što je dovoljno velik skup za smislenu demonstraciju agregacijskih upita.

MongoDB se u praksi pokazao kao prikladan izbor za F1 podatke. Fleksibilna shema omogućila je lako prilagođavanje različitim formatima rezultata kroz godine. Ugrađivanje podatka o stazi unutar dokumenta utrke smanjilo je potrebu za dodatnim upitom. Denormalizacija identifikatora vozača i konstruktora unutar kolekcije rezultata olakšala je pisanje agregacijskih upita bez složenih `$lookup` operacija. Indeksi na ključnim poljima drže odzive niskima čak i za upite koji se izvršavaju nad cijelom kolekcijom rezultata.

Korištenje Mongoose-a kao ODM sloja pokazalo se korisnim za održavanje strukture koda i validaciju podataka pri uvozu. Iako MongoDB nativno ne nameće shemu, definiranje sheme u kodu aplikacije sprječava unose s pogrešnim tipom polja ili nedostajućim obaveznim atributima.

Backend razvijen u Express okviru i frontend u React biblioteci pokazali su se kao dobar par. Razmjena podataka u JSON formatu i jedinstveni jezik (JavaScript) na obje strane skratili su vrijeme razvoja. JWT autentifikacija i `bcrypt` hashiranje lozinki pružaju osnovnu razinu sigurnosti dovoljnu za studentski projekt.

Moguća proširenja aplikacije uključuju prikaz detaljnih podataka po krugovima, dodavanje grafičkog prikaza poretka kroz sezonu, sloj komentara korisnika i tablicu glavnih kandidata po sezoni. Sva ta proširenja jednostavno se uklapaju u postojeću strukturu jer MongoDB ne zahtijeva migracije sheme pri dodavanju novih polja u postojeće dokumente.

\newpage

# 5. LITERATURA

1. MongoDB Inc. *MongoDB Manual*. https://www.mongodb.com/docs/
2. Mongoose. *Elegant MongoDB object modeling for Node.js*. https://mongoosejs.com/
3. Express. *Fast, unopinionated, minimalist web framework for Node.js*. https://expressjs.com/
4. React. *The library for web and native user interfaces*. https://react.dev/
5. Redux Toolkit. *The official, opinionated, batteries-included toolset for efficient Redux development*. https://redux-toolkit.js.org/
6. Vite. *Next Generation Frontend Tooling*. https://vitejs.dev/
7. Jolpica F1. *Ergast API community continuation*. https://api.jolpi.ca/ergast/f1/
8. Aggarwal, S. (2018). Modern Web Development Using ReactJS. *International Journal of Recent Research Aspects*, 5(1), 133-137.
9. Banker, K., Bakkum, P., Verch, S., Garrett, D. i Hawkins, T. (2016). *MongoDB in Action*. Manning Publications.
