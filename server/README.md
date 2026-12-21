# EduHub LMS • etap pilotażowy

Plan kursu i linki do testów działają w Core. Próg 70% jest wewnętrzny. Lokalne dane można zmienić, więc nie służą do certyfikacji. Link obejmuje identyfikator kursu i tytuł testu. Po zmianie tytułu wygeneruj go ponownie. Wspólny profil przeglądarki oznacza wspólne wyniki.

## Etap serwerowy do wdrożenia

access.mjs to testowana funkcja decyzyjna, obecnie bez połączenia z aplikacją. Nie udostępniaj płatnych treści jako publicznych plików Pages.

1. API weryfikuje token Firebase i odczytuje uid. Oddziel bazę uprawnień od zapisywalnego przez klienta profilu. Tylko backend zapisuje licencje i miejsca. Daty w milisekundach UTC, koniec wyłączny.
2. Dla ucznia indywidualnego nadaj personal z teacher-ai. Dla szkoły utwórz school i przydziel miejsca w transakcji z limitem liczby aktywnych miejsc. Przykłady rekordów w core/lms.test.mjs. Nadawanie i cofanie po zweryfikowanych zdarzeniach płatniczych z deduplikacją.
3. Przed każdym żądaniem sprawdź allows. Dla dziennika dodatkowo sprawdź przypisanie nauczyciela do konkretnej klasy. Wynik oblicz na serwerze z prywatnego klucza odpowiedzi. Każde zadanie powinno mieć trwały identyfikator i wersję.
4. Pierwszy nauczyciel AI dla MED.14. Limit pytań i kosztu rezerwuj atomowo przed wywołaniem modelu. Klucz w magazynie sekretów. Używaj zrecenzowanych materiałów z cytowaniami, bez danych pacjentów. Przy braku podstaw odmów odpowiedzi merytorycznej. Przed pilotażem sprawdź odpowiedzi z nauczycielem i ustal zasady prywatności oraz retencji.

Testy z katalogu głównego projektu przez node core/test.mjs oraz node core/lms.test.mjs.
