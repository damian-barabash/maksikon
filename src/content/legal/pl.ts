import type { Doc, DocKey, LegalCtx } from './types'

export default function pl(c: LegalCtx): Record<DocKey, Doc> {
  const contact = c.email
    ? `e-mailem na adres ${c.email}${c.phone ? `, telefonicznie pod numerem ${c.phone}` : ''} lub listownie na adres ${c.addr}`
    : `listownie na adres ${c.addr} lub przez formularz zgłoszeniowy na stronie (w opisie zaznacz, że to sprawa dotycząca danych osobowych)`
  const controller = `${c.name}, ${c.addr}, NIP ${c.nip}, REGON ${c.regon}`
  return {
    privacy: {
      title: 'Polityka prywatności',
      metaDesc: 'Jak Maksikon przetwarza dane osobowe klientów: administrator, cele, podstawy prawne, odbiorcy (w tym usługa AI do wyceny), okres przechowywania i Twoje prawa (RODO).',
      updated: '8 grudnia 2026 r.',
      lead: 'Szanujemy Twoją prywatność. Poniżej wyjaśniamy prostym językiem, jakie dane zbieramy, po co i jak długo je przechowujemy.',
      sections: [
        { h: '1. Administrator danych', body: [`Administratorem Twoich danych osobowych jest ${controller} (dalej: „Maksikon”, „my”).`, `W sprawach dotyczących danych osobowych możesz skontaktować się z nami ${contact}.`] },
        {
          h: '2. Jakie dane przetwarzamy',
          body: [
            'Przetwarzamy tylko dane, które sam nam przekażesz w formularzach lub podczas rozmowy:',
            { ul: ['numer telefonu (wymagany, żebyśmy mogli oddzwonić),', 'opis usterki i zdjęcia, jeśli je dodasz,', 'adres e-mail i imię (opcjonalnie),', 'adres wykonania usługi, preferowany termin i szczegóły dojazdu (opcjonalnie),', 'dane do faktury, np. NIP firmy (opcjonalnie),', 'informacje techniczne: adres IP (w postaci skrótu/hash do ochrony przed nadużyciami), informacje o aktywności na stronie zgłoszenia (czy formularz jest otwarty).'] },
            'Prosimy, nie wpisuj w opisie usterki danych osobowych (imion, adresów, numerów dokumentów) ani informacji o zdrowiu — opis służy tylko do wyceny pracy.',
          ],
        },
        {
          h: '3. Cele i podstawy prawne',
          body: [
            {
              ul: [
                'Przyjęcie i obsługa zgłoszenia, kontakt telefoniczny, ustalenie ceny i terminu, wykonanie usługi — art. 6 ust. 1 lit. b RODO (działania przed zawarciem umowy i jej wykonanie).',
                'Wysłanie e-maila z numerem zlecenia i prywatnym linkiem oraz udostępnienie strony zlecenia (przebieg, fachowiec, rozliczenie, zdjęcia po wykonaniu, opinia) — art. 6 ust. 1 lit. b RODO.',
                'Automatyczne dopasowanie opisu usterki do pozycji cennika i pokazanie ceny — art. 6 ust. 1 lit. f RODO (nasz prawnie uzasadniony interes: szybka informacja o cenie). Nie jest to decyzja wywołująca skutki prawne — zakres i cenę potwierdza człowiek przez telefon.',
                'Rozpatrywanie reklamacji, ustalenie i dochodzenie roszczeń oraz obrona przed nimi — art. 6 ust. 1 lit. f RODO.',
                'Wystawianie faktur i prowadzenie księgowości — art. 6 ust. 1 lit. c RODO (obowiązki z przepisów podatkowych).',
                'Ochrona strony przed spamem i nadużyciami (limity zgłoszeń z jednego adresu IP) — art. 6 ust. 1 lit. f RODO.',
                'Cookies analityczne i marketingowe — wyłącznie na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO), którą możesz w każdej chwili wycofać w „Ustawieniach cookies”.',
              ],
            },
          ],
        },
        {
          h: '4. Odbiorcy danych',
          body: [
            'Twoje dane mogą otrzymać:',
            {
              ul: [
                'fachowiec, który wykona usługę — w zakresie potrzebnym do przyjazdu i wykonania pracy (imię, telefon, adres, opis, zdjęcia, termin),',
                'Supabase Inc. — hosting bazy danych i plików; dane przechowywane są w centrum danych w Unii Europejskiej (Irlandia),',
                'Anthropic PBC (USA) — usługa sztucznej inteligencji, która na podstawie samego opisu usterki dobiera pozycje z naszego cennika; do Anthropic przekazujemy tylko treść opisu, bez numeru telefonu i innych danych kontaktowych,',
                'Resend Inc. (USA) — wysyłka e-maili (numer zlecenia, link do zlecenia, powiadomienia),',
                'GitHub Inc. (USA) — hosting plików strony; serwery mogą rejestrować adres IP i dane przeglądarki w logach technicznych,',
                'biuro rachunkowe i podmioty świadczące nam usługi IT — w zakresie niezbędnym do ich pracy,',
                'organy publiczne — gdy wymagają tego przepisy prawa.',
              ],
            },
            'Przekazanie danych do USA odbywa się na podstawie decyzji Komisji Europejskiej stwierdzającej odpowiedni stopień ochrony (EU-US Data Privacy Framework) w przypadku certyfikowanych odbiorców lub standardowych klauzul umownych zatwierdzonych przez Komisję Europejską. Kopię zabezpieczeń możesz otrzymać, kontaktując się z nami.',
          ],
        },
        {
          h: '5. Jak długo przechowujemy dane',
          body: [
            {
              ul: [
                'Dane zgłoszenia i wykonanej usługi — przez czas obsługi zgłoszenia, a potem do upływu terminu przedawnienia roszczeń (co do zasady 3 lata, licząc od końca roku, w którym wykonano usługę) lub do zakończenia postępowania reklamacyjnego.',
                'Dokumenty księgowe (np. faktury) — 5 lat od końca roku podatkowego.',
                'Zgłoszenia, które nie doszły do skutku (np. anulowane) — do 12 miesięcy.',
                'Opisy usterek zapisane do przyspieszenia wyceny (bez danych kontaktowych) — do 60 dni; techniczne logi wycen — do 30 dni.',
                'Link do strony zlecenia jest prywatny: zawiera losowy klucz przypisany tylko do tego zlecenia, działa wyłącznie dla niego i nie udostępniamy go nikomu poza Tobą. Nie przekazuj go osobom, które nie powinny widzieć zlecenia.',
                'Dane przetwarzane na podstawie zgody — do jej wycofania.',
              ],
            },
          ],
        },
        {
          h: '6. Twoje prawa',
          body: [
            'Masz prawo do:',
            { ul: ['dostępu do swoich danych i otrzymania ich kopii,', 'sprostowania (poprawienia) danych,', 'usunięcia danych,', 'ograniczenia przetwarzania,', 'przeniesienia danych,', 'wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie,', 'wycofania zgody w dowolnym momencie (nie wpływa to na zgodność z prawem przetwarzania przed jej wycofaniem).'] },
            `Aby skorzystać z praw, skontaktuj się z nami ${contact}.`,
            'Masz też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl).',
          ],
        },
        { h: '7. Czy musisz podać dane', body: ['Podanie numeru telefonu i opisu usterki jest dobrowolne, ale bez nich nie przyjmiemy zgłoszenia. Pozostałe dane są opcjonalne — pomagają lepiej przygotować wizytę.'] },
        { h: '8. Pliki cookies i pamięć przeglądarki', body: [`Zasady używania cookies i pamięci przeglądarki opisuje Polityka cookies: ${c.site}${c.path.cookies}`] },
        { h: '9. Zmiany polityki', body: ['Możemy aktualizować tę politykę, np. gdy zmienią się nasze usługi lub przepisy. Aktualna wersja jest zawsze dostępna na tej stronie.'] },
      ],
    },

    cookies: {
      title: 'Polityka cookies',
      metaDesc: 'Jakich plików cookies i pamięci przeglądarki używa strona Maksikon, po co i jak zmienić ustawienia zgody.',
      updated: '8 grudnia 2026 r.',
      lead: 'Cookies to małe pliki zapisywane w przeglądarce. Podobnie działa pamięć przeglądarki (localStorage i sessionStorage). Poniżej opisujemy, czego i po co używamy.',
      sections: [
        { h: '1. Kto odpowiada za cookies', body: [`Za pliki cookies na stronie ${c.site} odpowiada ${controller}.`] },
        {
          h: '2. Niezbędne (zawsze włączone)',
          body: [
            'Bez nich strona i formularze nie działałyby poprawnie. Nie wymagają zgody.',
            {
              ul: [
                'mk.consent — zapamiętanie Twoich wyborów dotyczących cookies (do 12 miesięcy),',
                'mk.ticket — numer i klucz Twojego zgłoszenia, żebyś mógł dokończyć dodawanie szczegółów po odświeżeniu strony (do 3 dni),',
                'mk.req.* — szkic szczegółów zgłoszenia na Twoim urządzeniu (do 3 dni),',
                'mk.draft, mk.live2, mk.slots.* — tymczasowe dane w pamięci sesji (usuwane po zamknięciu karty).',
              ],
            },
          ],
        },
        { h: '3. Analityczne (za zgodą)', body: ['Pomagają nam zrozumieć, jak używasz strony (np. które podstrony są odwiedzane), w formie zbiorczych statystyk. Obecnie nie używamy narzędzi analitycznych; jeśli je wprowadzimy, zadziałają tylko po wyrażeniu zgody i uzupełnimy tę listę.'] },
        { h: '4. Marketingowe (za zgodą)', body: ['Służą do mierzenia skuteczności reklam i dopasowania ich treści. Obecnie nie używamy narzędzi marketingowych; jeśli je wprowadzimy, zadziałają tylko po wyrażeniu zgody.'] },
        { h: '5. Tryb zgody Google (Consent Mode)', body: ['Domyślnie wszystkie zgody na cele analityczne i reklamowe są ustawione jako „odmowa”. Zmieniają się dopiero po Twojej decyzji w banerze lub w „Ustawieniach cookies”.'] },
        { h: '6. Jak zmienić ustawienia', body: ['W każdej chwili możesz zmienić lub wycofać zgodę — kliknij „Ustawienia cookies” w stopce strony. Możesz też usunąć cookies i dane stron w ustawieniach przeglądarki.'] },
        { h: '7. Więcej informacji', body: [`Szczegóły dotyczące przetwarzania danych osobowych znajdziesz w Polityce prywatności: ${c.site}${c.path.privacy}`] },
      ],
    },

    terms: {
      title: 'Regulamin',
      metaDesc: 'Regulamin serwisu Maksikon: zgłoszenia online, ceny z cennika, potwierdzanie zlecenia przez telefon, anulowanie, reklamacje i prawa konsumenta.',
      updated: '8 grudnia 2026 r.',
      lead: 'Regulamin określa zasady korzystania ze strony i składania zgłoszeń. Usługi wykonywane są na podstawie umowy zawieranej przez telefon, zgodnie z poniższymi zasadami.',
      sections: [
        { h: '§1. Usługodawca', body: [`Serwis ${c.site} prowadzi ${controller} (dalej: „Maksikon”). Kontakt: ${contact}.`] },
        {
          h: '§2. Usługi elektroniczne',
          body: [
            'Na stronie udostępniamy bezpłatnie:',
            { ul: ['formularz zgłoszenia usterki wraz z ceną usługi z cennika,', 'stronę dodawania szczegółów zgłoszenia,', 'stronę zlecenia dostępną przez prywatny link z e-maila,', 'formularz rekrutacyjny dla fachowców.'] },
            'Do korzystania wystarczy urządzenie z aktualną przeglądarką internetową i dostępem do internetu. Zabronione jest podawanie treści bezprawnych oraz cudzych danych bez zgody.',
            'Usługi elektroniczne świadczymy od chwili otwarcia formularza do jego zamknięcia lub wysłania. Możesz z nich zrezygnować w każdej chwili, zamykając stronę.',
          ],
        },
        {
          h: '§3. Zgłoszenie i cena z cennika',
          body: [
            'Po opisaniu usterki strona może pokazać cenę usługi, dopasowaną automatycznie do pozycji naszego cennika. Ma ona charakter informacyjny — nie jest ofertą w rozumieniu Kodeksu cywilnego, a zakres prac potwierdzamy przez telefon.',
            'Wysłanie zgłoszenia nie oznacza zawarcia umowy o wykonanie usługi. Po otrzymaniu zgłoszenia kontaktujemy się telefonicznie.',
          ],
        },
        {
          h: '§4. Ustalenie ceny i zawarcie umowy',
          body: [
            'Cenę, zakres prac i termin potwierdzamy z Tobą przez telefon, zanim fachowiec wyjedzie. Umowa o wykonanie usługi zostaje zawarta, gdy potwierdzisz te ustalenia.',
            `Zasady ceny: ${c.terms}. Dojazd (najwyżej ${c.fee}) doliczamy do ceny usługi. Materiały i części nie są wliczone, jeśli nie ustalono tego wprost.`,
            'Czas pracy liczy się od chwili, gdy fachowiec na miejscu rozpocznie pracę, do jej zakończenia. Rozliczenie (usługa, dojazd, ewentualny wyjazd po materiały i dodatkowy czas) widzisz na stronie zlecenia.',
            'Jeśli na miejscu okaże się, że zakres prac jest inny niż opisany, fachowiec przedstawi nową cenę przed rozpoczęciem pracy. Bez Twojej zgody nie wykonujemy dodatkowych prac.',
            'Płatność następuje po wykonaniu usługi — gotówką lub kartą, chyba że ustalimy inaczej. Na życzenie wystawiamy fakturę.',
          ],
        },
        {
          h: '§5. Anulowanie i odstąpienie od umowy',
          body: [
            `Zgłoszenie możesz bezpłatnie anulować na stronie zlecenia (link z e-maila, ${c.site}${c.path.status}) do czasu wyjazdu fachowca albo informując nas telefonicznie lub listownie.`,
            'Konsument, który zawarł umowę na odległość (przez telefon), może od niej odstąpić w terminie 14 dni bez podania przyczyny. Jeśli prosisz o rozpoczęcie pracy przed upływem tego terminu, zapłacisz za prace wykonane do chwili odstąpienia. Po pełnym wykonaniu usługi na Twoje wyraźne żądanie, gdy przyjąłeś do wiadomości utratę prawa odstąpienia, prawo to wygasa (art. 38 ust. 1 pkt 1 ustawy o prawach konsumenta).',
            'Przy naprawach pilnych, gdy sam wzywasz nas do domu w celu naprawy, prawo odstąpienia nie dotyczy dodatkowych usług, o które nie prosiłeś (art. 38 ust. 1 pkt 8 ustawy o prawach konsumenta).',
          ],
        },
        {
          h: '§6. Reklamacje',
          body: [
            `Reklamację usługi lub działania strony możesz złożyć ${contact}. Opisz problem, podaj numer zgłoszenia i swoje oczekiwania.`,
            'Odpowiemy w ciągu 14 dni. Za wykonaną pracę odpowiadamy na zasadach określonych w przepisach prawa (w tym rękojmia za zgodność usługi z umową wobec konsumentów).',
            'Konsument może skorzystać z pozasądowych sposobów rozpatrywania sporów, np. pomocy miejskiego lub powiatowego rzecznika konsumentów albo Wojewódzkiego Inspektoratu Inspekcji Handlowej.',
          ],
        },
        { h: '§7. Dane osobowe', body: [`Zasady przetwarzania danych opisuje Polityka prywatności: ${c.site}${c.path.privacy}`] },
        { h: '§8. Postanowienia końcowe', body: ['W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego i ustawy o prawach konsumenta. Postanowienia regulaminu nie ograniczają praw konsumenta wynikających z przepisów.', 'Możemy zmienić regulamin z ważnych przyczyn (np. zmiana przepisów lub zakresu usług). Zmiana nie dotyczy zgłoszeń wysłanych wcześniej.'] },
      ],
    },

    candidates: {
      title: 'Klauzula informacyjna dla kandydatów',
      metaDesc: 'Informacja o przetwarzaniu danych osobowych osób, które aplikują do współpracy z Maksikon jako fachowcy (RODO).',
      updated: '7 grudnia 2026 r.',
      sections: [
        { h: '1. Administrator', body: [`Administratorem Twoich danych jest ${controller}. Kontakt: ${contact}.`] },
        { h: '2. Cel i podstawa', body: ['Przetwarzamy dane podane w formularzu rekrutacyjnym (i w załączonych plikach), aby ocenić Twoją kandydaturę i skontaktować się w sprawie współpracy — na podstawie Twojej zgody (art. 6 ust. 1 lit. a RODO) oraz działań przed zawarciem umowy na Twoje żądanie (art. 6 ust. 1 lit. b RODO).', 'Prosimy, nie przesyłaj danych szczególnych kategorii (np. o zdrowiu) ani kopii dokumentów tożsamości na tym etapie.'] },
        { h: '3. Odbiorcy', body: ['Dane przechowujemy w usłudze Supabase (centrum danych w UE, Irlandia). E-maile wysyłamy przez Resend Inc. (USA, na podstawie standardowych klauzul umownych lub EU-US Data Privacy Framework). Dostęp mają tylko osoby prowadzące rekrutację.'] },
        { h: '4. Okres przechowywania', body: ['Dane przechowujemy do zakończenia rekrutacji, nie dłużej niż 12 miesięcy od wysłania formularza, albo do wcześniejszego wycofania zgody. Jeśli nawiążemy współpracę, dane staną się częścią dokumentacji współpracy.'] },
        { h: '5. Twoje prawa', body: ['Masz prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przeniesienia oraz wycofania zgody w dowolnym momencie (bez wpływu na wcześniejsze przetwarzanie). Możesz wnieść skargę do Prezesa UODO (ul. Stawki 2, 00-193 Warszawa).'] },
        { h: '6. Dobrowolność', body: ['Podanie danych jest dobrowolne, ale imię i nazwisko, telefon i e-mail są potrzebne do rozpatrzenia zgłoszenia. Nie podejmujemy decyzji wyłącznie w sposób zautomatyzowany.'] },
      ],
    },
  }
}
