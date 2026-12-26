# Anvilborn

Gra akcji RPG w przeglądarce. Jesteś kowalem: kujesz broń, idziesz na wyprawę, wracasz z łupem. Sam albo w drużynie do 4 osób.

## Co jest w środku

- `public/` – cała gra (strona, kod, modele, dźwięki). Bez budowania.
- `src/worker.js` – mały serwer na Cloudflare: podaje pliki gry i prowadzi pokoje.
- `wrangler.jsonc` – ustawienia Cloudflare.

Serwer niczego nie zapisuje. Postęp gracza siedzi w jego przeglądarce. Na inne urządzenie przenosi się go w menu „Przenieś zapis”: plikiem albo kodem.

## Uruchomienie na swoim komputerze

Potrzebny jest Node.js 22 albo nowszy.

```
npm install
npm run dev
```

Gra otworzy się pod adresem http://localhost:8787

## Wdrożenie na Cloudflare

1. Wejdź na https://dash.cloudflare.com i otwórz **Workers & Pages**.
2. Wybierz **Create application** i połącz konto GitHub, a potem wskaż to repozytorium.
3. Nazwa projektu: `anvilborn` (taka sama jak w `wrangler.jsonc`).
4. Pole **Build command** zostaw puste. **Deploy command**: `npx wrangler deploy`.
5. Kliknij **Save and Deploy**. Po chwili gra działa pod adresem `anvilborn.<twoje-konto>.workers.dev`.

Od tej pory każda zmiana wrzucona na GitHub sama trafia na stronę.

## Gra w drużynie

1. Jedna osoba: menu główne → **Drużyna** → **Załóż pokój**, potem **Kopiuj link do pokoju**.
2. Reszta otwiera link i klika **Dołącz**.
3. Ktoś rusza z bramy grodu, a reszta po 3 sekundach rusza razem z nim na tę samą mapę. Kto wraca później, dołącza klawiszem **J** albo przez bramę.
