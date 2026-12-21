// Jedna linia = lekcja. Każda para łączy termin z jego wyróżniającą cechą.
const shared=`#Bezpieczeństwo pracy
Ocena ryzyka|Zagrożenie:źródło możliwej szkody|Ryzyko zawodowe:połączenie prawdopodobieństwa szkody i jej ciężkości|Profilaktyka zawodowa:działania ograniczające ryzyko w pracy|Zdarzenie potencjalnie wypadkowe:sytuacja bez szkody, która mogła skończyć się urazem
Ochrona w pracy|Środek ochrony indywidualnej:wyposażenie noszone przez pracownika dla ochrony przed zagrożeniem|Ochrona zbiorowa:rozwiązanie osłaniające jednocześnie wiele osób|Ergonomia:dostosowanie pracy i stanowiska do możliwości człowieka|Instrukcja stanowiskowa:zbiór zasad bezpiecznej pracy na danym stanowisku
Oznaczenia|Znak zakazu:okrągłe oznaczenie z czerwonym przekreśleniem|Znak ostrzegawczy:żółty trójkąt z czarnym obramowaniem|Znak nakazu:niebieskie koło wskazujące wymaganą czynność
Pomoc w nagłej sytuacji|Numer 112:wspólny europejski numer alarmowy|Lokalizacja zdarzenia:informacja pozwalająca służbom znaleźć miejsce pomocy|Bezpieczeństwo miejsca:ocena, czy podejście do poszkodowanego nie zagraża ratownikowi
#Współpraca i komunikacja
Rozmowa|Parafraza:sprawdzenie sensu wypowiedzi przez powtórzenie jej własnymi słowami|Pytanie otwarte:pytanie zachęcające do swobodnej wypowiedzi|Pytanie zamknięte:pytanie ograniczające wybór odpowiedzi np. do tak lub nie|Empatia:próba zrozumienia uczuć i perspektywy drugiej osoby
Jasny przekaz|Prosty język:komunikat dostosowany do odbiorcy bez zbędnych terminów specjalistycznych|Teach-back:prośba do odbiorcy o opisanie własnymi słowami tego, co zrozumiał|Informacja zwrotna:komentarz o konkretnym zachowaniu i jego skutkach|Asertywność:wyrażanie własnych granic z poszanowaniem praw innych
Organizacja zespołu|Priorytet:pierwszeństwo zadania względem innych|Delegowanie:powierzenie zadania osobie o odpowiednich kompetencjach|Przekazanie zmiany:wymiana informacji o pracy wykonanej i pozostającej do wykonania
Ochrona danych|Poufność:ograniczenie dostępu do informacji do osób uprawnionych|Minimalizacja danych:zbieranie wyłącznie informacji potrzebnych do celu|Pseudonimizacja:zastąpienie danych identyfikujących oznaczeniem wymagającym dodatkowej informacji do identyfikacji`
const dental=`#Budowa narządu żucia
Tkanki zęba|Szkliwo:twarda zewnętrzna warstwa korony anatomicznej|Zębina:tkanka tworząca zasadniczą masę zęba pod szkliwem i cementem|Miazga:tkanka miękka wewnątrz zęba zawierająca naczynia i nerwy
Okolica korzenia|Cement korzeniowy:zmineralizowana tkanka pokrywająca powierzchnię korzenia|Ozębna:tkanka łącząca cement korzeniowy ze ścianą zębodołu|Zębodół:kostne zagłębienie, w którym znajduje się korzeń
Części zęba|Korona anatomiczna:część zęba pokryta szkliwem|Szyjka zęba:okolica granicy korony i korzenia|Wierzchołek korzenia:końcowa część korzenia
Struktury jamy ustnej|Dziąsło:część błony śluzowej otaczająca zęby przy szyjkach|Podniebienie twarde:kostna część sklepienia jamy ustnej|Język:umięśniony narząd uczestniczący w mowie, połykaniu i odbiorze smaku
#Uzębienie i system FDI
Grupy zębów|Siekacze:przednie zęby z brzegiem siecznym|Kły:zęby o pojedynczym wyraźnym guzku pomiędzy siekaczami a zębami bocznymi|Przedtrzonowce:grupa zębów między kłami a trzonowcami nieobecna w uzębieniu mlecznym
Etapy rozwoju|Uzębienie mleczne:pierwszy komplet 20 zębów|Uzębienie mieszane:jednoczesna obecność zębów mlecznych i stałych|Pełne uzębienie stałe:komplet 32 zębów z trzecimi trzonowcami
FDI • szczęka|FDI 11:stały prawy górny siekacz przyśrodkowy|FDI 23:stały lewy górny kieł|FDI 16:stały prawy górny pierwszy trzonowiec
FDI • żuchwa|FDI 31:stały lewy dolny siekacz przyśrodkowy|FDI 44:stały prawy dolny pierwszy przedtrzonowiec|FDI 36:stały lewy dolny pierwszy trzonowiec
#Profilaktyka stomatologiczna
Osady nazębne|Płytka nazębna:przylegający do zęba biofilm drobnoustrojów|Kamień nazębny:zmineralizowany złóg powstający z płytki|Przebarwienie zewnętrzne:zmiana barwy od substancji osadzonych na powierzchni zęba
Szkliwo i kwasy|Demineralizacja:utrata minerałów z twardych tkanek zęba|Remineralizacja:ponowne odkładanie składników mineralnych w częściowo odwapnionej tkance|Erozja zębów:chemiczna utrata tkanek pod wpływem kwasów bez bezpośredniego udziału bakterii
Czynniki ryzyka|Cukry wolne:cukry dodane oraz obecne między innymi w miodzie i sokach|Kserostomia:subiektywne odczucie suchości jamy ustnej|Hiposalivacja:obiektywnie obniżone wydzielanie śliny
Zabiegi profilaktyczne|Lakowanie:uszczelnianie zagłębień i bruzd zębowych|Lakierowanie fluorkowe:aplikacja preparatu fluorkowego w formie lakieru|Skaling:profesjonalne usuwanie kamienia nazębnego
#Gabinet i materiały
Rozpoznawanie instrumentów|Lusterko stomatologiczne:przyrząd umożliwiający pośrednią obserwację pola w odbiciu|Sonda periodontologiczna:wyskalowany przyrząd do oceny głębokości szczeliny lub kieszonki dziąsłowej|Pęseta stomatologiczna:narzędzie z dwoma ramionami do chwytania drobnych przedmiotów
Materiały|Alginat:elastyczny nieodwracalny hydrokoloid wyciskowy|Gips dentystyczny:materiał na modele oparty na siarczanie wapnia|Kompozyt żywiczny:materiał z matrycą żywiczną i cząstkami wypełniacza
Powierzchnie|Powierzchnia mezjalna:strona zęba zwrócona ku linii pośrodkowej wzdłuż łuku|Powierzchnia dystalna:strona zęba zwrócona od linii pośrodkowej wzdłuż łuku|Powierzchnia żująca:powierzchnia z guzkami i bruzdami zębów bocznych uczestnicząca w rozcieraniu
Dokumentacja|Odontogram:graficzny zapis stanu poszczególnych zębów|Periodontogram:karta szczegółowych pomiarów dotyczących przyzębia|Wywiad zdrowotny:informacje uzyskane w rozmowie o stanie zdrowia i historii pacjenta
#Edukacja zdrowotna
Ocena sytuacji|Wiedza zdrowotna:zasób informacji o zdrowiu posiadanych przez odbiorcę|Umiejętność praktyczna:zdolność samodzielnego wykonania zadania|Motywacja:gotowość do podjęcia i podtrzymania działania
Plan edukacji|Grupa docelowa:osoby, dla których projektuje się zajęcia|Cel mierzalny:oczekiwany efekt opisany sprawdzalnym kryterium|Ewaluacja:ocena efektów przeprowadzonej edukacji
Pomoce dydaktyczne|Model szczęk:przestrzenna pomoc do pokazania anatomii uzębienia|Plakat edukacyjny:duża plansza prezentująca zwięzły przekaz wizualny|Dzienniczek nawyków:systematyczny zapis własnych codziennych zachowań
Rozmowa o lekach|Substancja czynna:składnik odpowiedzialny za działanie lecznicze preparatu|Działanie niepożądane:szkodliwa i niezamierzona reakcja na lek|Interakcja lekowa:zmiana działania leku pod wpływem innej substancji
#Angielski w gabinecie
Anatomia po angielsku|Gums:dziąsła|Enamel:szkliwo|Tongue:język
Objawy po angielsku|Toothache:ból zęba|Bleeding gums:krwawienie dziąseł|Dry mouth:suchość w jamie ustnej
Akcesoria po angielsku|Toothbrush:szczoteczka do zębów|Dental floss:nić dentystyczna|Interdental brush:szczoteczka międzyzębowa
Rozmowa po angielsku|Do you need a break?:Czy potrzebuje pani lub pan przerwy?|Do you have any allergies?:Czy ma pani lub pan jakieś alergie?|When did it start?:Kiedy to się zaczęło?`
const sterile=`#Podstawy sterylizacji medycznej
Słownik procesów|Dekontaminacja:ogólne określenie działań zmniejszających zagrożenie związane z zanieczyszczeniem|Mycie:usuwanie zabrudzeń z powierzchni wyrobu|Sterylizacja:zwalidowany proces służący uzyskaniu wyrobu wolnego od zdolnych do życia drobnoustrojów
Pojęcia higieniczne|Dezynfekcja:ograniczanie liczby zdolnych do życia drobnoustrojów do poziomu odpowiedniego dla przewidzianego użycia|Aseptyka:zasady zapobiegania wprowadzeniu zanieczyszczeń mikrobiologicznych|Antyseptyka:działanie przeciwdrobnoustrojowe dotyczące tkanek żywych
Charakterystyka wyrobu|Przewidziane zastosowanie:cel użycia określony przez producenta|Wyrób jednorazowy:wyrób przeznaczony dla jednej osoby podczas jednej procedury|Wyrób wielorazowy:wyrób zaprojektowany przez producenta do powtarzanego użycia
Podmioty i odpowiedzialność|Producent:podmiot wprowadzający wyrób pod własną nazwą jako jego wytwórca|Dystrybutor:podmiot udostępniający wyrób w łańcuchu dostaw inny niż producent lub importer|Użytkownik końcowy:osoba wykorzystująca wyrób zgodnie z przeznaczeniem
#Sprzęt i jego opis
Nazwy narzędzi|Retraktor:narzędzie chirurgiczne określane także jako rozwieracz lub hak odsłaniający pole|Imadło chirurgiczne:narzędzie do trzymania igły chirurgicznej|Kleszczyki hemostatyczne:narzędzie zaciskowe przeznaczone do tamowania krwawienia
Elementy narzędzia|Przegub:połączenie umożliwiające ruch ramion względem siebie|Zapadka:element blokujący narzędzie w ustalonej pozycji|Szczęki narzędzia:części robocze stykające się z chwytanym elementem
Właściwości materiałów|Odporność korozyjna:zdolność materiału do przeciwstawiania się niszczeniu przez otoczenie chemiczne|Sprężystość:zdolność do powrotu do pierwotnego kształtu po ustaniu obciążenia|Kruchość:skłonność do pękania przy niewielkim odkształceniu plastycznym
Materiały i stan|Stal nierdzewna:stop żelaza zawierający chrom zapewniający odporność korozyjną|Elastomer:polimer zdolny do dużych odwracalnych odkształceń|Korozja wżerowa:lokalna degradacja metalu w postaci niewielkich zagłębień
#Oznakowanie i identyfikacja
Identyfikatory|Numer seryjny:oznaczenie indywidualnego egzemplarza nadane przez producenta|Numer partii:oznaczenie grupy produktów pochodzących z określonej serii produkcyjnej|Numer katalogowy:oznaczenie wariantu wyrobu w ofercie producenta
Informacja producenta|Etykieta:informacje umieszczone na wyrobie lub opakowaniu|Instrukcja używania:dokument producenta opisujący przeznaczenie, prawidłowe użycie i środki ostrożności|Karta charakterystyki:dokument opisujący zagrożenia i właściwości substancji lub mieszaniny chemicznej
Terminy i oznaczenia|Data produkcji:czas wytworzenia wyrobu|Termin ważności:oznaczona granica czasu bezpiecznego użycia przy spełnieniu określonych warunków|Data przyjęcia:moment zarejestrowania dostawy w jednostce
Opakowania|System bariery sterylnej:minimalne opakowanie chroniące przed przenikaniem drobnoustrojów i pozwalające na aseptyczne podanie|Opakowanie ochronne:dodatkowa osłona ograniczająca uszkodzenia bariery i jej zawartości|Integralność opakowania:zachowanie ciągłości i szczelności osłony
#Dokumentacja i logistyka
Zapisy procesu|Identyfikowalność:możliwość odtworzenia historii i lokalizacji wyrobu na podstawie zapisów|Identyfikator cyklu:kod pojedynczego przebiegu procesu w urządzeniu|Numer inwentarzowy:wewnętrzny kod składnika majątku placówki
Dokumenty obrotu|Protokół przyjęcia:potwierdzenie odbioru z opisem stanu dostawy|Lista kompletacyjna:wykaz elementów i liczebności przewidzianych dla zestawu|Dokument wydania:potwierdzenie przekazania określonych pozycji odbiorcy
Nadzór nad dokumentami|Wersja dokumentu:oznaczenie konkretnego wydania treści|Archiwizacja:uporządkowane przechowywanie dokumentacji przez wymagany czas|Ślad audytowy:chronologiczny zapis tego, kto i kiedy wykonał operację w systemie
Organizacja zapasów|FIFO:zasada pierwszeństwa pozycji najwcześniej przyjętej|FEFO:zasada pierwszeństwa pozycji z najbliższym terminem ważności|Inwentaryzacja:ustalenie faktycznego stanu zasobów i porównanie go z ewidencją
#System jakości
Ocena zgodności|Wymaganie:ustalona potrzeba lub warunek do spełnienia|Niezgodność:niespełnienie określonego wymagania|Dowód obiektywny:sprawdzalna informacja potwierdzająca fakt
Zapobieganie błędom|Korekcja:usunięcie stwierdzonej niezgodności|Działanie korygujące:usunięcie przyczyny wykrytej niezgodności, aby uniknąć powtórzenia|Analiza przyczyn źródłowych:badanie mechanizmu powstania problemu
Kontrola i pomiar|Walidacja:udokumentowane potwierdzenie przydatności do określonego zastosowania|Wzorcowanie:ustalenie relacji wskazań przyrządu do wartości odniesienia|Monitorowanie:systematyczne śledzenie stanu lub przebiegu w czasie
Zarządzanie jakością|Audyt wewnętrzny:systematyczna ocena zgodności prowadzona na potrzeby własnej organizacji|Wskaźnik jakości:mierzalna cecha pomagająca ocenić działanie systemu|Przegląd zarządzania:okresowa ocena systemu jakości przez kierownictwo
#Angielski w sterylizatorni
Informacje na opakowaniu|Batch number:numer partii produkcyjnej|Serial number:numer seryjny egzemplarza|Use-by date:termin ważności
Opis stanu|Damaged:uszkodzony|Missing:brakujący|Intact:nienaruszony
Organizacja pracy po angielsku|Shift handover:przekazanie zmiany|Delivery note:dokument dostawy|Storage area:strefa magazynowania
Zgłaszanie problemu|The label is unreadable.:Etykieta jest nieczytelna.|An item is missing.:Brakuje jednego elementu.|Please confirm receipt.:Proszę potwierdzić odbiór.`
export function units(type){
 const text=type==='common'?shared:shared+'\n'+(type==='med02'?dental:sterile)
 return text.split('#').filter(Boolean).map(block=>{
 const [name,...lines]=block.trim().split('\n')
 return {name,lessons:lines.map(line=>{
 const [title,...terms]=line.split('|')
 return {title,terms:terms.map(t=>t.split(':'))}
 })}
 })
}
export const cases={
med02:[
['Na karcie widnieje 23. Uczeń wskazuje prawą stronę pacjenta. Co skorygujesz?','W FDI 2 oznacza lewą górną ćwiartkę uzębienia stałego pacjenta, a 3 oznacza kieł.'],
['Porównaj zapis 31 i 36. Co łączy oba zęby?','Oba są stałymi zębami lewej części żuchwy. 31 to siekacz przyśrodkowy, 36 to pierwszy trzonowiec.'],
['Pacjent mówi, że wszystkie osady to kamień. Jak wyjaśnisz różnicę?','Płytka to biofilm. Kamień jest zmineralizowanym złogiem. Sama zmiana koloru może mieć jeszcze inne źródło.'],
['W opisie wizyty jest suchość ust bez pomiarów. Jak odróżnisz odczucie od wyniku badania?','Zapisz zgłaszaną suchość jako objaw. Samo odczucie nie potwierdza obniżonego wydzielania śliny.'],
['Pacjent myli lakowanie z lakierowaniem. Podaj różnicę w jednym zdaniu.','Lakowanie uszczelnia bruzdy, lakierowanie fluorkowe polega na pokryciu powierzchni preparatem z fluorkami.'],
['Uczestnik uznaje miód i sok za produkty bez wolnych cukrów. Jak to omówisz?','Definicja wolnych cukrów obejmuje także cukry obecne w miodzie i sokach. Zapytaj, które napoje najczęściej wybiera.'],
['Na warsztatach są model i plakat. Którą pomoc wybierzesz do pokazania powierzchni zęba i dlaczego?','Model pozwala obejrzeć ząb z różnych stron. Poproś odbiorcę o samodzielne wskazanie powierzchni.'],
['Zmień cel „poznać zęby” w cel mierzalny.','Po spotkaniu uczestnik poprawnie wskaże na modelu siekacz, kieł i trzonowiec. Sprawdź każdy z trzech elementów.'],
['Pacjent anglojęzyczny sygnalizuje zmęczenie. Jak zaproponujesz przerwę?','Do you need a break? Poczekaj na odpowiedź i uszanuj decyzję.'],
['Rozmówca telefoniczny prosi o zdjęcie karty pacjenta. Jak zadbasz o poufność?','Nie przekazuj karty osobie o niezweryfikowanej tożsamości i uprawnieniach. Zastosuj procedurę placówki.']],
med12:[
['Dwa egzemplarze mają identyczny numer katalogowy. Jak je rozróżnić w rejestrze?','Sprawdź numer seryjny lub jednoznaczny identyfikator wewnętrzny. Numer katalogowy wskazuje wariant produktu.'],
['Na liście są cztery pozycje, dostawa zawiera trzy. Jak opiszesz różnicę?','Zapisz brakującą pozycję i liczbę, numer dostawy, datę i osobę zgłaszającą. Przekaż informację odpowiedzialnej osobie.'],
['Na etykiecie brakuje czytelnego kodu. Kolega proponuje przepisać go z podobnego opakowania. Jak odpowiesz?','Nie przypisuj niepotwierdzonego kodu. Zgłoś utratę identyfikowalności zgodnie z procedurą.'],
['W magazynie jedna pozycja przyjęta później ma wcześniejszą datę ważności. Co odróżnia FIFO od FEFO?','FIFO uwzględnia kolejność przyjęcia, FEFO termin ważności. Te dwa porządki mogą się różnić.'],
['W obiegu są dwa wzory dokumentu. Jak ustalisz aktualny?','Porównaj oznaczenia wersji i status zatwierdzenia z nadzorowanym wykazem dokumentów.'],
['Raport brzmi „zawsze robią bałagan”. Zastąp go obserwacją.','Przykład: w trzech kartach z dzisiejszej zmiany brakuje numeru dostawy. Opisz fakty bez przypisywania winy.'],
['W rejestrze poprawiono literówkę, ale błędy wracają. Jak odróżnić dwa rodzaje działań?','Poprawienie wpisu jest korekcją. Działanie korygujące powinno usunąć rozpoznaną przyczynę błędów.'],
['Na 80 kartach znaleziono 4 niekompletne. Oblicz odsetek i nazwij miernik.','4 ÷ 80 × 100% = 5%. To odsetek niekompletnych kart, a nie liczba błędów na kartę.'],
['Co przekazać kolejnej zmianie o nierozstrzygniętej rozbieżności?','Identyfikator sprawy, zaobserwowaną różnicę, wykonane zgłoszenie, odpowiedzialną osobę i termin dalszego sprawdzenia.'],
['Jak po angielsku zgłosisz brak elementu i poprosisz o potwierdzenie odbioru?','An item is missing. Please confirm receipt. Dodaj identyfikator dostawy odpowiednim kanałem.']]
}
export const library=[
['Anatomia i fizjologia','Anatomia opisuje budowę, fizjologia wyjaśnia funkcję. Przykład: język jest narządem mięśniowym i uczestniczy w połykaniu.','Co opisuje fizjologia?','Działanie narządów','Kształt narządów'],
['Język migowy i dostępność','Polski język migowy (PJM) ma własną gramatykę. Zapytaj o preferowaną formę kontaktu. Gdy w rozmowie uczestniczy tłumacz, zwracaj się bezpośrednio do rozmówcy.','Do kogo kierować pytania podczas rozmowy z tłumaczem PJM?','Do osoby korzystającej z tłumacza','Tylko do tłumacza'],
['Angielski zawodowy','Could you repeat that? – Czy można to powtórzyć? Please confirm receipt. – Proszę potwierdzić odbiór.','Jak poprosisz o powtórzenie?','Could you repeat that?','Please confirm receipt.'],
['BHP','Zagrożenie jest źródłem szkody. Ryzyko opisuje, jak prawdopodobna i poważna jest szkoda.','Co opisuje mokra podłoga w przejściu?','Źródło zagrożenia','Skutek wypadku'],
['Pierwsza pomoc','Przed podejściem oceń bezpieczeństwo miejsca. Jeśli trwa zagrożenie życia, wezwij pomoc pod numerem 112. Podaj dokładne miejsce, powiedz, co się stało, i słuchaj dyspozytora.','Co ułatwia służbom znalezienie miejsca zdarzenia?','Adres i cechy charakterystyczne miejsca','Opis planu zajęć'],
['Komunikacja','Parafraza pozwala sprawdzić, czy dobrze rozumiemy rozmówcę. Zamiast przypisywać mu intencje, podsumuj wypowiedź i poproś o potwierdzenie.','Która wypowiedź sprawdza zrozumienie?','Czy dobrze rozumiem, że zależy Pani na przerwie?','Pani zawsze chce przerwy.'],
['Kompetencje społeczne','Asertywna odmowa łączy jasne określenie granicy z szacunkiem dla drugiej osoby. Możesz wskazać, kto ma odpowiednie kompetencje.','Jak odpowiedzieć na prośbę poza zakresem kompetencji?','Wyjaśnić ograniczenie i wskazać właściwą osobę','Obiecać wykonanie mimo braku kwalifikacji']]
