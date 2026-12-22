# Karczma Calionu

[Otwórz portal](https://the-rozu.github.io/Calion/) · [Atlas](https://the-rozu.github.io/Calion/#/swiat) · [Akta postaci](https://the-rozu.github.io/Calion/#/postacie) · [Biblioteka Gildii](https://the-rozu.github.io/Calion/#/biblioteka) · [Gry](https://the-rozu.github.io/Calion/#/gry)

Przy ogniu jest jeszcze miejsce. Jeśli pierwszy raz zaglądasz do Calionu, wpisz w wyszukiwarce **Durnhollow**, odszukaj wioskę na mapie i sprawdź, jak daleko trzeba wędrować na północ od miasta. Jeśli znasz już mieszkańców, spróbuj rozpoznać jednego z nich po pięciu wskazówkach w zagadce tygodnia **„Kto siedzi w karczmie?”**.

## Co znajdziesz w karczmie

| Dział | Od czego zacząć |
| --- | --- |
| Strona główna | Sprawdź wieści z miasta, posłuchaj odgłosów karczmy lub wyszukaj wpis po nazwie. |
| Świat i Kroniki | Powiększ mapę okolic Calionu albo wybierz wydarzenie na osi czasu. Odstępy między wydarzeniami są umowne. |
| Postacie | Przejrzyj akta Gildii. Zwróć uwagę, które informacje trafiły do urzędowych notatek, a które krążą jako plotki. |
| Bestiariusz, Frakcje i Rasy | Poznaj stworzenia, organizacje i ludy świata. |
| Biblioteka Gildii | Otwórz księgę lub zwój, dopasuj wielkość tekstu i włącz tryb nocny. Przeglądarka zapamiętuje miejsce lektury. |
| Gry | Zagraj w [Kalona](https://the-rozu.github.io/Calion/#/gry/kalon), karciankę PvE z labiryntem 7 × 10, albo zajrzyj na Tablicę chwały. Dostępność rankingów zależy od gry. |

## Jak przygotować postać na sesję

1. Zaloguj się i otwórz **Moje postacie**.
2. Uzupełnij dane bohatera, pochodzenie, przynależność i sześć cech.
3. Wybierz **Podgląd i PDF**, żeby wydrukować kartę lub zapisać ją jako PDF w oknie drukowania.

**Szkice są zapisywane lokalnie** w przeglądarce, osobno dla każdego konta. Przed wyczyszczeniem danych witryny lub zmianą urządzenia wybierz **Eksport JSON**, żeby zachować kopię danych postaci.

## Uruchomienie lokalne

W katalogu głównym repozytorium uruchom serwer statyczny, np. za pomocą Pythona 3.

```sh
python -m http.server 8080
```

Otwórz [localhost:8080](http://localhost:8080). Portal pobiera treść przez HTTP, więc bezpośrednie otwarcie pliku `index.html` może uniemożliwić wczytanie opisów. Strona działa bez kompilacji. Logowanie przez Supabase, rankingi i zewnętrzne gry wymagają połączenia z odpowiednimi usługami.

### Testy

Do uruchomienia testów potrzebujesz Node.js i npm. W katalogu głównym wykonaj kolejno

```sh
npm ci
npm test
```

Skrypt z [package.json](package.json) uruchamia pliki `tests/*.test.cjs` za pomocą wbudowanego mechanizmu testów Node.js. Zależność `linkedom` służy do testowania kodu korzystającego z DOM.

## Gdzie wprowadzać zmiany

Prace prowadzimy na `dev-mode`. Gałąź `main` zawiera publiczną wersję portalu. Powyższe linki do strony prowadzą do wersji publicznej, która może różnić się od bieżącej gałęzi.

| Obszar | Pliki |
| --- | --- |
| Układ strony i menu | [index.html](index.html) |
| Wpisy świata | [content.json](assets/content.json) |
| Nawigacja, wyszukiwanie i katalog gier | [app.js](assets/app.js) |
| Akta Gildii i portrety | [character-sheet.js](assets/character-sheet.js), [portraits.js](assets/portraits.js) |
| Prywatne szkice postaci | [creator.js](assets/creator.js) |
| Czytelnia i zapis miejsca lektury | [registry.js](assets/registry.js) |
| Wieści, dzwonnica i zagadka tygodnia | [living.js](assets/living.js) |
| Dźwięk i animacja paleniska | [ambience.js](assets/ambience.js), [hearth.js](assets/hearth.js) |
| Konta, gry i rankingi | [calion-auth.js](assets/calion-auth.js), [game-hub.js](assets/game-hub.js) |

## Archiwum zmian

<details>
<summary>Wersje 0.0.26–0.0.82</summary>

Poniższe wpisy opisują stan projektu w chwili wydania poszczególnych wersji.

## 0.0.26 — Lżejsze pergaminy i tablica

- Usunięto ciężkie drewniano-metalowe obramowania sekcji mapy i kart kronik. Pergaminy spoczywają bezpośrednio na teksturze drewna.
- Mapa ma własne naturalne krawędzie, subtelny cień i dwa małe miedziane mocowania; link do atlasu przeniesiono pod ilustrację, by nie zasłaniał podpisów.
- Luźne kartki informacyjne przypięto pojedynczym gwoździem; lekko zaokrąglone, asymetryczne krawędzie i delikatne zagięcie narożnika zastępują ramki.
- Ralfor i Wargi otrzymali cień pergaminu, pojedynczy metalowy pinezkowy akcent i obrazy bez ram; responsywny układ zachowano.
- Zmiany wyłącznie na `dev-mode`, do zatwierdzenia przed publikacją na `main`.

## 0.0.27 — Nieoprawione pergaminy i mapa bez czarnego tła

- Osobne, nieregularne obrysy papieru wykonane na pseudo-elementach, bez cięcia pinezek i rzucanych cieni.
- Delikatne zagniecenia, różne krawędzie kartek i mniej geometryczne rozmieszczenie kronik.
- Mapa na stronie głównej korzysta z przygotowanej przez GitHub Actions wersji WebP z przezroczystością (`mapa-przypieta.webp`), podczas gdy pełna mapa w atlasie pozostaje bez zmian.
- Wersja dostępna tylko w `dev-mode`, przed publikacją na `main`.

## 0.0.28 — Poprawka pergaminu na telefonach

- Usunięto błąd wyświetlania tła przypiętych kartek w mobilnym Chromium: papier pozostaje na warstwie `z-index:0` ponad deskami, treść na `z-index:2`, zagięcie na `z-index:3`, mocowania na `z-index:4`.
- Poprawiono analogiczny problem w kartach Ralfora i Wargów oraz uproszczono cieniowanie poniżej 670 px szerokości.
- Zmiany tylko na `dev-mode`.

## 0.0.29 — Widoczne kartki na telefonach

- Małe notatki wykorzystują teraz własny element `tavern-note-sheet` z nieprzezroczystym pergaminowym tłem zamiast pseudo-elementu za treścią.
- Pinezki są osobno poza przycinanym papierem; nieregularne krawędzie i zagięte rogi zachowane.
- Zabezpieczenie dla mobilnego Chromium/Samsung Internet: brak ujemnych warstw i filtrów na kontenerze małych kartek.
- Zmiany tylko na `dev-mode`.

## 0.0.30 — Gwoździe i osobne drewniane szyldy

- Zastąpiono ciężkie kwadratowe elementy mocowań w nagłówku małymi okrągłymi miedzianymi nitami.
- Cztery skróty (Atlas krain, Dawne kroniki, Znane postacie, Bestiariusz) są osobnymi drewnianymi szyldami z własnymi krawędziami, odstępami i delikatnymi nitami.
- Zachowano mobilny układ 2×2, poprawiono odstępy, kontrast i dostępność klawiaturową.
- Tylko gałąź `dev-mode`.

## 0.0.31 — Atlas z wycinkami mapy

- Kafelki miejsc mają wycinki istniejącej mapy: Calion, Elderon i Durnhollow. Miejsca wewnątrz miasta współdzielą wycinek Calionu, bez wymyślania dokładnej lokalizacji.
- Drewniane tło i osobne pergaminowe karty dopasowano do strony głównej.
- Miejsca mają własne adresy `#/swiat/<id>`, istniejący pełny opis i mapę poglądową. Szczegółowe plany miejsc zostaną dodane później.
- Zachowano sześć wpisów, wyszukiwanie oraz powiększaną mapę ogólną. Zmiany tylko na `dev-mode`.

## 0.0.32 — Miejsca w mieście i regiony w atlasie

- Wpisy „Pięć stref Calionu”, „Slumsy Calionu” i „Pod Znakiem Miecza” są dostępne w sekcji „Poznaj Calion bliżej” na stronie miasta. Zachowują własne adresy i opisy, z linkiem powrotnym do Calionu.
- Atlas ogólny pokazuje Calion, Elderon, Durnhollow, Bagna Milczenia, Las Orklag i Vellan. Wyszukiwanie i licznik dotyczą miejsc tego poziomu.
- Nowe wycinki WebP oraz krótkie opisy oparto na istniejącej mapie okolic. Dokument „Świat” nie zawiera szczegółowych wpisów o tych trzech regionach.
- Zmiany tylko na `dev-mode`.

## 0.0.33 — Panel redaktora i oddzielne treści

- Wszystkie opisy przeniesiono bez utraty wpisów do `assets/content.json`. Portal pobiera go bez cache, a jego wersja steruje numerem widocznym na stronie.
- Link w stopce prowadzi do prywatnego panelu redaktora, dostosowanego do telefonu. Panel obsługuje nowe wpisy, działy, opisy, mapy i miejsca nadrzędne.
- Panel zapisuje wyłącznie treści w `dev-mode`; publikacja na `main` nadal jest osobną decyzją. Każdy zapis inkrementuje wersję treści.
- Jednorazowa konfiguracja w panelu: utworzenie prywatnej GitHub App i instalacja tylko w repozytorium Calion. Dane dostępowe przechowuje szyfrowany magazyn serwerowy, nie publiczny portal.

## 0.0.36 — Pozioma oś Kronik

- Drewniane tło, miedziana oś i pergamin opisu dopasowane do strony głównej.
- Zamiast kafelków: przewijana poziomo oś z datami i klikalnymi wydarzeniami. Poniżej pełny opis wybranego punktu.
- Dane i daty pochodzą z istniejących wpisów historii w content.json, także nowych dodanych w panelu; wyszukiwanie filtruje oś. Punkty są chronologiczne, z umownymi odstępami.
- Przyciski poprzednie/następne oraz strzałki klawiatury uzupełniają przewijanie dotykowe.
- Tylko dev-mode. Wersje 0.0.34–35 dotyczą oddzielnego panelu redaktora.

## 0.0.37 — Czytelna oś i wspólna oprawa kompendium

- Oś czasu i jej nawigacja spoczywają na jednolitym ciemnym tle, oddzielonym od tekstury drewna.
- Postacie, Bestiariusz, Frakcje i Rasy mają drewniane tło i osobne pergaminowe karty z miedzianymi mocowaniami, większymi nagłówkami i czytelnymi opisami.
- Wspólna responsywna siatka (3/2/1 kolumny), kolory i typografia zgodne ze stroną główną.
- Treści, wyszukiwanie i szczegóły wpisów zachowane; dopracowanie poszczególnych działów pozostaje na kolejny etap. Tylko dev-mode.

## 0.0.38 — Pierwsze siedem postaci

- Dział Postacie zawiera wskazaną listę w kolejności: Daren Velk, Ralfor Żelaznobrody, Leoryk Thalborn, Elmera Valen, Geran Voss, Loran Dask, Lokar.
- Rozwinięto nazwiska Ralfora i Leoryka, zachowując ich identyfikatory i dotychczasowe opisy. Opisy strażników oparto na dokumencie Świat.
- Daren zachowuje potwierdzone miano Czarny Lis; pełne biografie Darena i Lokara pozostają do uzupełnienia. Pozostali bohaterowie mogą zostać przywróceni z historii Git przy rozbudowie listy.
- Bez zmian w pozostałych działach; tylko dev-mode.

## 0.0.39 — Test kafelka Darena

- Wyłącznie Daren Velk otrzymuje dwukolumnowy kafelek: miejsce na portret po lewej, nazwa u góry i krótki opis u dołu prawej części.
- Układ pozostaje poziomy również na telefonie. Portret jest na razie oznaczonym pustym miejscem; zachowano otwieranie kroniki i wyszukiwanie.
- Pozostałe postacie i działy bez zmiany układu. Tylko dev-mode.

## 0.0.40 — Portret Darena Velka

- Wstawiono przesłaną ilustrację Darena do lewego pola próbnego kafelka jako WebP.
- Oryginalny obraz zachowano w całości; kadr na popiersie wybiera CSS w oknie portretu, z uszami u góry i górą tułowia poniżej.
- Zmiana wyłącznie Darena; treści i pozostałe karty zachowane. Tylko dev-mode.

## 0.0.41 — Spójne przewijanie drewnianego tła

- Na PC ustawiono ten sam sposób przewijania tła co na telefonie: background-attachment: scroll dla obu warstw.
- Usunięto zbędny osobny wyjątek mobilny. Tekstura, kolory i układ strony zachowane. Tylko dev-mode.

## 0.0.49 — Formatowanie opisów

- Panel redaktora udostępnia pogrubienie, kursywę, podkreślenie, nagłówki, rozmiary, cztery kolory oraz listy. Krótkie opisy obsługują pogrubienie i kursywę.
- Panel i portal współdzielą bezpieczny renderer oznaczeń w tekście; HTML, linki, skrypty i dowolne style nie są interpretowane. Zwykły tekst i dotychczasowe opisy działają bez migracji.
- Zaznacz tekst w panelu i wybierz przycisk; oznaczenia są widoczne w edycji, a ich efekt w Podglądzie i po zapisie na stronie dev-mode.
- Testy renderera: `npm ci && npm test` (zależność wyłącznie deweloperska). Tylko dev-mode.

## 0.0.51 — Karty postaci w stylu fantasy RPG

- Lista postaci ma teraz osobne portretowe dossier: 2 kolumny na PC, 1 na mniejszych ekranach; Daren i Ralfor wykorzystują istniejące portrety. Każda postać otwiera nową kartę bohatera z portretem lub oznaczeniem braku portretu, danymi i kroniką. Pozostałe działy zachowują dotychczasowe okna.
- Daren Velk ma sześć potwierdzonych cech Calionu (STR 4, DEX 13, CON 4, INT 9, WIS 5, CHA 5), PŻ maksymalne według wzoru z zasad, opisane zdolności, ekwipunek i relacje. Ralfor także ma znane dane oraz portret.
- Nieznane statystyki pozostałych postaci nie są wymyślane. Opisy wciąż pochodzą z `assets/content.json`, w tym formatowanie z panelu redaktora.
- Moduł `assets/character-sheet.js` i styl `assets/character-sheet.css` są odseparowane od pozostałego portalu. Zmiany tylko na `dev-mode`.

## 0.0.52 — Gildyjne akta osobowe zamiast karty RPG

- Postacie otwierają teraz akta Gildii Poszukiwaczy. Usunięto sześć cech, HP, rangi gildyjne, zdolności i ekwipunek z kart czytanych przez odbiorców.
- Układ zawiera wizerunek, informacje ze spisów, znane powiązania, wzmianki z kronik i zapisane opisy fabularne. Nazewnictwo jest pisane z perspektywy świata Calionu.
- Dane zebrano wyłącznie z już ustalonych historii; brakujące informacje nie są uzupełniane fikcyjnymi danymi. Pozostałe działy bez zmian.
- Tylko `dev-mode`.

## 0.0.61 — Urzędowe notatki Gildii i oddzielone plotki

- Wszystkie 11 wpisów postaci mają teraz opisy w formie notatek archiwisty Gildii Poszukiwaczy: tożsamość, zadania, służba i ustalenia oparte na istniejących opisach świata.
- Sekcja `rumors` w `assets/content.json` zawiera wyłącznie niepotwierdzone doniesienia, pokazywane na końcu akt. Dotyczy to obecnie Kaela Dravosa, Thane’a Runeharta, Ralfora oraz Olshii Thornclaw.
- Nie dodano nowych faktów ani plotek spoza wcześniejszych opisów. Pozostałe podstrony i pliki gry bez zmian.
- Zmiany wprowadzone wyłącznie na `dev-mode`.

## 0.0.62 — Grupowanie akt postaci

- Dział `Postacie` pokazuje listę grupowaną w osobnych sekcjach, w kolejności: Poszukiwacze, Straż Miejska, Półświatek, Najemnicy, Rzemieślnicy, Pozostałe akta.
- Filtry przy wyszukiwarce pozwalają przełączyć grupę. W każdej grupie postacie sortowane są alfabetycznie według polskich reguł; wyszukiwarka działa wewnątrz wybranej grupy.
- Każdy wpis postaci ma opcjonalne pole `characterGroup` w `assets/content.json`. Obsługiwane wartości: `poszukiwacze`, `straz`, `polswiatek`, `najemnicy`, `rzemieslnicy`, `pozostali`. Nieznana lub brakująca grupa trafia automatycznie do `Pozostałych akt`.
- Grupowanie ma charakter porządkowy, nie oznacza członkostwa w danej organizacji. Opisy, plotki i portrety pozostały bez zmian.
- Zmiany wyłącznie na `dev-mode`.

## 0.0.63 — Najemnicy i czytelniejsze rozdziały archiwum

- Poszukiwacze nie stanowią już osobnego działu. Thane Runehart i Kael Dravos są sklasyfikowani w dziale **Najemnicy**. Dotychczasowe wpisy z `characterGroup: "poszukiwacze"` są również automatycznie interpretowane jako `najemnicy`, aby przyszłe starsze dane nie ginęły z listy.
- Nagłówki działów mają ciemne, półprzezroczyste drewniane tło oraz tytuły w formie „– Straż Miejska –”, z jasnym tekstem i bez ciężkiego poziomego separatora.
- Wybór działu przypomina pergaminowe zakładki księgi. Mobilne zakładki można przesuwać poziomo; zachowano wyszukiwanie, liczniki i sortowanie alfabetyczne.
- Nie zmieniono opowieści ani opisów postaci, nie przemianowano jeszcze pozostałych odniesień fabularnych do Poszukiwaczy. Zmiany tylko na `dev-mode`.

## 0.0.64 — Zwięzłe tytuły działów Postaci

- W każdej grupie postaci pozostaje wyłącznie niewielki szyld „– Najemnicy –”, „– Straż Miejska –” itd. Usunięto podpis „Księga osób / Dział”, opis kategorii i licznik postaci.
- Usunięto także liczniki z zakładek filtrów i paska wyników w dziale Postacie. Pozostałe działy zachowują dotychczasowe liczniki.
- Ciemne tło jest teraz tylko pod krótkim tytułem, bez pełnoszerokiej tablicy. Dopasowano wielkość szyldów na telefonach.
- Zmiany wyłącznie na `dev-mode`. Biografie, plotki i przypisania grup nie zostały zmienione.

## 0.0.67 — Zakładki postaci w panelu redaktora

- Panel pozwala przypisywać postacie do istniejących grup przez pole „Zakładka”: Najemnicy, Straż Miejska, Półświatek, Rzemieślnicy i Pozostałe akta.
- Zapis zachowuje wybraną grupę (`characterGroup`), dotychczasową etykietę i zapisane plotki; starsze przypisania `poszukiwacze` odpowiadają Najemnikom.
- Treści istniejących postaci pozostają bez zmian. Zapis panelu nadal trafia wyłącznie do `dev-mode`.

## 0.0.74 — Nowe akta postaci i medycy

- Wprowadzono nowy dział `Medycy i zielarze` (identyfikator `medycy`) przeznaczony dla uzdrowicieli, zielarzy i pracowników opieki medycznej. Lusianne Aerinvale została przypisana do tej grupy.
- Uzupełniono urzędowe notatki dotyczące Renara Oreka, Rendala Korra, Matthew Corvena, Vareka Czystego, Doriana Flincha i Lusianne Aerinvale. Podstawą są istniejące opisy w `Postacie.txt`, `Historie i Legendy.txt` i wpisy autora z panelu redaktora. Plotki są oddzielone od oficjalnych informacji.
- Dodano podstawowe dane tych postaci do `assets/character-sheet.js`; nie dodawano statystyk RPG ani niewiadomych faktów.
- Obsługa starszego zapisu Lusianne z kategorią `pozostali` przenosi ją w widoku do `medycy`, aby nowe akta nie znikały przy zapisach z obecnej wersji zewnętrznego panelu redaktora. Aktualizacja listy wyboru w samym panelu redaktora jest osobnym zadaniem.
- Pozostałe postacie, lokalizacje i kroniki bez zmian. Aktualizacja tylko na `dev-mode`.

## 0.0.75 — Szersza kategoria „Mieszkańcy”

- Zastąpiono zakładkę `Medycy i zielarze` bardziej ogólną kategorią **Mieszkańcy** (`characterGroup: "mieszkancy"`).
- Lusianne Aerinvale pozostaje w nowej grupie. Jej profesja zielarki i praca w szpitalu pozostają opisane w aktach, bez zmian biografii i plotek.
- Strona rozpoznaje dawne oznaczenie `medycy` jako `mieszkancy`, a dla Lusianne wspiera również stary zapis `pozostali` pochodzący z panelu redaktora.
- **Zewnętrzny Panel redaktora** nie został zmieniony i może wymagać osobnego dodania tej grupy do listy wyboru.
- Zmiany wyłącznie na `dev-mode`, `main` bez zmian.

## 0.0.76 — Mieszkańcy w panelu redaktora

- Lista zakładek panelu uwzględnia Mieszkańców (`mieszkancy`), zgodnie z istniejącą grupą na stronie i przypisaniem Lusianne Aerinvale. Zapis i podgląd zachowują ten wybór.

## 0.0.77 — Zdjęcia postaci z panelu redaktora

- Dodawanie zdjęcia z urządzenia, podgląd, przybliżenie oraz przesuwanie kadru; eksport do portretu WebP 640×800. Zdjęcie zapisuje się z opisem w jednej zmianie na `dev-mode`.
- Opcjonalne `portrait` wskazuje na `assets/images/portraits/<id>-<hash>.webp`; `null` usuwa zdjęcie z widoku. Brak pola zachowuje dotychczasowe portrety Darena i Ralfora.
- Kafelki i szczegóły wszystkich postaci odczytują portret z treści i pokazują wybrany kadr. Adresy zewnętrzne i aktywne formaty nie są obsługiwane.
- Zapis zachowuje przypisanie do zakładki, plotki i pozostałe wpisy. Dodane testy zapisu, konfliktów i wyświetlania portretów.

## 0.0.78 — Portrety i avatary postaci na komputerach

- Karty postaci na szerszych ekranach wyświetlają portrety w jednolitych proporcjach **4:5**, zamiast powiększania obrazów do 155–190% wysokości ramki; zachowano wybrany w panelu kadr WebP 640×800.
- Puste wizerunki to teraz małe, stylizowane medaliony z inicjałami, zamiast dużych pustych prostokątów. Uszkodzony obraz zastępuje taki sam medalion.
- Zmniejszono kolumnę portretów na PC i ograniczono szerokość portretu w otwartej kartotece. Układ mobilny zachowuje dotychczasowe proporcje i nawigację.
- Wersja zapisana wyłącznie na `dev-mode`, bez ingerencji w historie i panel redaktora.

## 0.0.79 — Biblioteka gier i tablica rankingów

- Kalon v0.5.6 jest dostępny bezpośrednio w witrynie, osadzony z istniejącego hostingu GitHub Pages gry. Rozgrywka uruchamia się w ramce, z trybem pełnoekranowym i przyciskiem otwarcia w nowej karcie.
- W bibliotece poprawiono nazewnictwo (Kalon zamiast zdublowanej Karcianki) i dodano planowane CalioBonk oraz Endless Horde. Nie oznaczono pustych repozytoriów jako grywalnych.
- Dodano Tablicę chwały: ranking ogólny oraz osobne kategorie dla gier, przygotowane do przyszłego podłączenia backendu. Brak fikcyjnych wyników i udawanego logowania.
- Gra bez logowania pozostaje możliwa; logowanie i zapisywanie zweryfikowanych wyników będą wymagały zewnętrznego serwera.
- Plan techniczny znajduje się w docs/games-and-leaderboards.md. Zmiany tylko na dev-mode; main bez zmian.


### v0.0.82 — biblioteka gier

- Dodano grywalne CalioBonk, Endless Horde i Calion Tower Defence, z oficjalnych adresów GitHub Pages. Każda uruchamia się w ramce lub w nowej karcie.
- Usunięto Idle RPG z katalogu i zakładek rankingów. Calion Survivors pozostaje zapowiedzią.
- Rankingi nowych gier oznaczono jako niepodłączone; przekazywanie sesji ograniczono do Kalona.

</details>
