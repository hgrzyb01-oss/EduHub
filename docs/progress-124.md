# NaukaPRO 1.2.4 — etap 1, kandydat (bez wdrożenia)

## Zmiana
MED.14 ma osobne postępy gościa (nowy klucz lokalny) i zalogowanego użytkownika (stan bieżącej, zweryfikowanej sesji + Firestore). Nie przypisujemy starych, wspólnych danych eduhub_* żadnemu kontu ani gościowi: nie znamy ich właściciela; pozostają nienaruszone na urządzeniu. Późniejsze odzyskanie wyłącznie po świadomej decyzji po weryfikacji właściciela. Ulubione/ostatni kierunek są nadal ustawieniami przeglądarki, nie postępami konta. Nie zmieniano osobnych modułów kursów ani lokalnej próby pilotażowej.

Zalogowany MED.14 wymaga odczytu z serwera przed nauką; w razie utraty łączności niezapisany stan pozostaje w pamięci, z możliwością ponowienia i ostrzeżeniem przed wyjściem. Nie utrwalamy go w globalnym localStorage. Nie jest to pełne wsparcie offline; zamknięcie karty, wymuszone wylogowanie lub awaria mogą utracić niezapisane zmiany. Gość ma odrębny zapis lokalny. Aktualizacje konta w transakcji porównują generację; reset zawiera tylko pola MED.14, zastępuje mapy/listy i zwiększa generację. Nowszy klient odrzuca stare postępy po resecie. Nie jest to usuwanie konta, innych kursów, opinii ani audytu. Stary klient bez nowej reguły może przywrócić dane; reguły kandydackie są konieczne przed włączeniem resetu na produkcji.

## Bramka wdrożenia
Nie scalać, nie publikować, nie deployować reguł. Kandydat w tests/progress-124/candidate.rules pochodzi z wcześniej przekazanej kopii reguł, nie z odczytu aktualnej produkcji, i nie zawiera zmian PR #18/#19. Sprawdzić aktualne reguły i połączyć zmiany świadomie. Reguła wymaga znacznika czasu serwera dla zapisów MED.14; stare wersje aplikacji będą miały odrzucone zapisy — przygotować komunikat aktualizacji PWA, kontrolowany rollout i testy aktualizacji, odtwarzania i ewentualnego rollbacku przed publikacją. Reguły nie uniemożliwiają właścicielowi fałszowania własnych wyników; nie są mechanizmem anty-cheat. Przed produkcją ręcznie sprawdzić dwa rzeczywiste konta testowe, dwie karty, offline, stary cache PWA, wylogowanie, cofnięcie resetu i brak zmian w innych kursach. Nie testować resetu na danych właściwych studentów. Polityka prywatności i migracja opinii pozostają poza tym PR.

## Testy
`node --test tests/progress-124/session.test.mjs`: syntetyczne konta, asynchroniczne wyścigi, reset i sanitacja.
`progress-124-checks.yml`: uruchamia jednostkowe, emulator Firebase demo-naukapro i build bez deploy.
