# EduHub Core

Uruchom w katalogu głównym repozytorium `python -m http.server 8000`. Wejdź na http://localhost:8000/core/ i uruchom `node core/test.mjs` w drugim terminalu. Otwieranie pliku z dysku bez serwera nie wystarczy do pobierania JSON.

## Dodawanie kierunku

1. Dodaj do catalog.json obiekt z unikalnym id (małe litery ASCII i cyfry albo myślnik), title, code i original (adres HTTPS starszej aplikacji).
2. Dodaj content/<id>.json według przykładu med01.json. Zostaw version 1. Pole source oznacza SHA pliku źródłowego podczas importu. Materiały są kopią, zmiany z innych repozytoriów nie synchronizują się automatycznie.
3. sections zawiera działy z tytułem title oraz items w formacie [nagłówek, tekst, opcjonalny kod]. Opcjonalne table zawiera wiersze z nagłówkiem na początku. links i sources zawierają pary [opis, adres HTTPS].
4. cards to pary [pytanie, odpowiedź]. tests zawiera zestawy z title i questions. Każde pytanie ma format [treść, opcje, indeks poprawnej odpowiedzi od zera, wyjaśnienie]. scenarios zawiera title, desc i options z trójkami [tekst, poprawność, komentarz]. Puste options oznacza omówienie przypadku. checklist jest opcjonalną listą tekstów.
5. Uruchom testy. Nowy kurs pojawi się w katalogu Core. Odnośnik bezpośredni to ./core/?kurs=<id>. Dla oddzielnego przycisku na starej stronie przypisz identyfikator w index.html.

Postępy przechowuje lokalna przeglądarka, osobno dla kursów. Nie są powiązane z kontem Firebase. Identyfikatorami fiszek i sytuacji są obecnie treści pytań i tytuły. Zmiana tekstu może wymagać migracji. Historia obejmuje ostatnich 30 podejść. Nie usuwaj istniejących aplikacji podczas testów.
