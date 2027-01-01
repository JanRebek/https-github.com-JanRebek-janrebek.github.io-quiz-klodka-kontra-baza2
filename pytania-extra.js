// Pytania z innymi sposobami odpowiadania. Pierwsza litera to typ:
// p~zdanie|1 prawda, 0 fałsz|wyjaśnienie
// s~pytanie|wynik|min|max|krok|jednostka|błąd dający 0 punktów|wyjaśnienie
// o~polecenie|cztery elementy we właściwej kolejności|wyjaśnienie
// m~pytanie|+pasuje|-nie pasuje (sześć pozycji)|wyjaśnienie
// t~pytanie|odpowiedź;inne uznawane zapisy|wyjaśnienie
// Kolejność bloków: cyberbezpieczeństwo, data, polityka, geografia, sport, muzyka, historia
window.KKB_EXTRA=[
`p~Nagłówki CORS chronią API przed wywołaniem z programu curl.|0|CORS egzekwuje przeglądarka. Curl i skrypty po prostu go ignorują.
p~Aplikacja z kodami TOTP działa bez dostępu do internetu.|1|Kod wynika ze wspólnego sekretu i aktualnego czasu.
p~Zwykły SHA-256 z solą to dobry sposób przechowywania haseł.|0|Jest zbyt szybki, więc łatwo go łamać na GPU. Do haseł służą Argon2id, scrypt albo bcrypt.
s~W którym roku ujawniono podatność Heartbleed?|2014|2000|2024|1||6|Błąd w OpenSSL pozwalał czytać fragmenty pamięci serwera.
s~W którym roku internet sparaliżował robak Morrisa?|1988|1975|2005|1||8|Po tym incydencie powstał pierwszy zespół CERT.
s~Od ilu punktów CVSS v3 podatność jest krytyczna?|9|1|10|0.1| pkt|2|Zakres krytyczny to 9,0–10,0, a wysoki 7,0–8,9.
o~Ułóż etapy Cyber Kill Chain od najwcześniejszego|Rekonesans|Uzbrojenie|Dostarczenie|Eksploitacja|Dalej są instalacja, command and control oraz działania na celu.
o~Ułóż usługi według domyślnego portu, rosnąco|SSH|DNS|HTTPS|RDP|Porty to kolejno 22, 53, 443 i 3389.
m~Które algorytmy używają pary kluczy?|+RSA|+ECDSA|+Ed25519|-AES|-ChaCha20|-HMAC|AES i ChaCha20 to szyfry symetryczne, a HMAC używa jednego wspólnego sekretu.
m~Co jest osobną kategorią w OWASP Top 10 z 2021 roku?|+Broken Access Control|+Injection|+SSRF|-Kerberoasting|-Buffer Overflow|-ARP Spoofing|Broken Access Control zajęło wtedy pierwsze miejsce.
t~Jak nazywa się framework do exploitów z konsolą msfconsole?|Metasploit;metasploit framework|Stworzył go H.D. Moore w 2003 roku.
t~Dokończ rozwinięcie skrótu XSS: cross-site…|scripting;cross-site scripting|Litera X zastąpiła C, żeby nie mylić skrótu z CSS.`,
`p~W PostgreSQL polecenie TRUNCATE można wycofać w transakcji.|1|W MySQL i Oracle TRUNCATE zatwierdza transakcję niejawnie.
p~UNION w SQL zachowuje zduplikowane wiersze.|0|Duplikaty zachowuje UNION ALL, dlatego jest też szybsze.
p~DataFrame w Sparku można zmienić w miejscu.|0|Jest niezmienny. Każda transformacja zwraca nowy DataFrame.
s~W którym roku ukazała się praca Google o MapReduce?|2004|1995|2015|1||5|Dwa lata później wystartował Apache Hadoop.
s~Ile partycji po shuffle ustawia domyślnie Spark SQL?|200|50|1000|10||150|To parametr spark.sql.shuffle.partitions. AQE może je potem scalić.
o~Ułóż klauzule w kolejności logicznego wykonania|FROM|WHERE|GROUP BY|HAVING|SELECT i ORDER BY są dopiero dalej, dlatego WHERE nie widzi aliasów z SELECT.
o~Ułóż projekty według pierwszego publicznego wydania, od najstarszego|Hadoop|Kafka|Kubernetes|Delta Lake|Otwarte wydania: 2006, 2011, 2014 i 2019.
m~Które bazy przechowują dane kolumnowo?|+ClickHouse|+Amazon Redshift|+Apache Druid|-PostgreSQL|-MongoDB|-Redis|Układ kolumnowy przyspiesza agregacje na wielu wierszach.
m~Które usługi należą do AWS?|+Kinesis|+Glue|+Athena|+EMR|-Pub/Sub|-Synapse|Pub/Sub to Google Cloud, a Synapse to Azure.
t~Jaka klauzula filtruje wyniki funkcji okna w Snowflake i BigQuery?|QUALIFY|Działa dla funkcji okna tak, jak HAVING dla agregacji.
t~Jakie angielskie słowo kryje się pod literą D w ACID?|Durability|Zatwierdzona transakcja przetrwa awarię.`,
`p~Ta sama osoba może być prezydentem Polski przez trzy kadencje.|0|Konstytucja pozwala na jedną ponowną kadencję.
p~Szwajcaria należy do ONZ.|1|Dołączyła dopiero w 2002 roku, po referendum.
p~Norwegia jest członkiem Unii Europejskiej.|0|Norwegowie dwa razy odrzucili członkostwo w referendum, ale kraj należy do EOG.
s~Ile państw członkowskich ma ONZ?|193|150|220|1||20|Ostatni dołączył Sudan Południowy w 2011 roku.
s~Ile lat trzeba mieć, żeby zostać prezydentem Polski?|35|18|50|1| lat|10|Do Senatu wystarczy 30 lat, a do Sejmu 21.
o~Ułóż państwa według daty wejścia do NATO, od najwcześniejszej|Turcja|Hiszpania|Polska|Chorwacja|To kolejno lata 1952, 1982, 1999 i 2009.
o~Ułóż izby od najmniejszej liczby miejsc|Senat USA|Parlament Finlandii|Izba Reprezentantów USA|Sejm RP|Miejsc jest kolejno 100, 200, 435 i 460.
m~Które państwa należą do G7?|+Kanada|+Włochy|+Japonia|-Chiny|-Hiszpania|-Australia|Pozostałe to Francja, Niemcy, USA i Wielka Brytania.
m~Które państwa są monarchiami?|+Hiszpania|+Dania|-Finlandia|-Portugalia|-Austria|-Włochy|Włosi znieśli monarchię w referendum w 1946 roku.
t~W jakim mieście ma siedzibę Międzynarodowy Trybunał Sprawiedliwości?|Haga;w Hadze;The Hague;Den Haag|Obraduje w Pałacu Pokoju.
t~Jak nazywa się parlament Izraela?|Kneset;Knesset|Liczy 120 posłów.`,
`p~Stambuł leży na dwóch kontynentach.|1|Europę i Azję rozdziela w nim cieśnina Bosfor.
p~Na Islandii działa publiczna sieć kolejowa.|0|Islandia nie ma kolei pasażerskiej. Podróżuje się drogami i samolotem.
p~Alaska ma z Rosją granicę lądową.|0|Rozdziela je Cieśnina Beringa, w najwęższym miejscu około 85 km.
s~Ile metrów wysokości mają Rysy po polskiej stronie?|2499|1500|3500|1| m|400|Wyższy wierzchołek leży już na Słowacji.
s~Jaką część powierzchni Ziemi pokrywa woda?|71|40|95|1|%|15|Zdecydowana większość tej wody jest słona.
o~Ułóż miasta z zachodu na wschód|Lizbona|Paryż|Warszawa|Moskwa|Lizbona leży około 9° na zachód od Greenwich, a Moskwa prawie 38° na wschód.
o~Ułóż państwa od największej powierzchni w Europie|Francja|Hiszpania|Szwecja|Polska|Polska ma około 313 tysięcy km², a Szwecja około 450 tysięcy.
m~Z którymi państwami graniczy Polska?|+Litwa|+Rosja|+Słowacja|+Ukraina|-Łotwa|-Węgry|Z Rosją graniczymy przez obwód królewiecki.
m~Które stolice leżą nad Bałtykiem?|+Helsinki|+Tallinn|+Sztokholm|-Wilno|-Oslo|-Warszawa|Oslo leży nad fiordem uchodzącym do Skagerraku.
t~Jak nazywa się stolica Kanady?|Ottawa;Otawa|Wybrała ją królowa Wiktoria w 1857 roku.
t~Jak nazywa się najdłuższa rzeka Europy?|Wołga;Volga;Wolga|Ma około 3530 km i wpada do Morza Kaspijskiego.`,
`p~Kobiety na turniejach wielkoszlemowych grają w singlu do trzech wygranych setów.|0|Grają do dwóch wygranych setów, a mężczyźni do trzech.
p~Kwarta w NBA trwa 12 minut.|1|W rozgrywkach FIBA kwarta ma 10 minut.
p~Polska organizowała Euro 2012 razem z Ukrainą.|1|Finał w Kijowie wygrała Hiszpania.
s~Ile kilometrów ma maraton, w zaokrągleniu do 0,1?|42.2|30|50|0.1| km|4|Dokładnie 42,195 km.
s~W którym roku Adam Małysz zdobył pierwszą Kryształową Kulę?|2001|1990|2012|1||5|Zdobył ich łącznie cztery.
o~Ułóż letnie igrzyska od najwcześniejszych|Meksyk|Monachium|Montreal|Moskwa|To kolejno lata 1968, 1972, 1976 i 1980.
o~Ułóż sporty według liczby zawodników drużyny na boisku, rosnąco|Koszykówka|Siatkówka|Piłka ręczna|Piłka nożna|Zawodników jest kolejno 5, 6, 7 i 11.
m~Które turnieje należą do Wielkiego Szlema?|+Wimbledon|+US Open|+Australian Open|-Indian Wells|-Miami Open|-Madrid Open|Czwarty to Roland Garros.
m~Kto grał w FC Barcelonie?|+Robert Lewandowski|+Thierry Henry|+Ronaldinho|-Zinedine Zidane|-Steven Gerrard|-Francesco Totti|Zidane w Hiszpanii grał dla Realu Madryt.
t~W jakim mieście grają Bulls z NBA?|Chicago|Z Michaelem Jordanem zdobyli sześć tytułów.
t~Jak nazywał się Polak, który jako drugi człowiek zdobył wszystkie ośmiotysięczniki?|Jerzy Kukuczka;Kukuczka|Skończył w 1987 roku, niecały rok po Reinholdzie Messnerze.`,
`p~Standardowy fortepian ma 88 klawiszy.|1|52 białe i 36 czarnych.
p~Freddie Mercury urodził się w Londynie.|0|Urodził się na Zanzibarze jako Farrokh Bulsara.
p~Klasyczne skrzypce mają pięć strun.|0|Mają cztery: G, D, A i E.
s~W którym roku odbył się pierwszy festiwal Woodstock?|1969|1955|1985|1||6|Przyszło ponad 400 tysięcy osób.
s~Ile lat miał Mozart, gdy zmarł?|35|20|70|1| lat|10|Zmarł w 1791 roku, zostawiając niedokończone Requiem.
o~Ułóż albumy Pink Floyd od najstarszego|The Dark Side of the Moon|Wish You Were Here|Animals|The Wall|To kolejno lata 1973, 1975, 1977 i 1979.
o~Ułóż nuty od najdłuższej|Cała nuta|Półnuta|Ćwierćnuta|Ósemka|Każda następna trwa połowę poprzedniej.
m~Które instrumenty zalicza się do dętych drewnianych?|+Flet|+Obój|+Saksofon|-Trąbka|-Puzon|-Waltornia|Saksofon jest z metalu, ale liczy się stroik, a nie materiał.
m~Kto należy do „Klubu 27”?|+Jimi Hendrix|+Amy Winehouse|+Kurt Cobain|-Freddie Mercury|-Elvis Presley|-John Lennon|Tak nazywa się muzyków, którzy zmarli w wieku 27 lat.
t~Jak nazywa się zespół, którego wokalistą jest Bono?|U2|Powstał w Dublinie w 1976 roku.
t~Kto skomponował balet „Jezioro łabędzie”?|Piotr Czajkowski;Czajkowski;Tchaikovsky|Premiera odbyła się w Moskwie w 1877 roku.`,
`p~Wojna stuletnia trwała równo sto lat.|0|Z przerwami toczyła się od 1337 do 1453 roku, czyli 116 lat.
p~Kleopatra żyła bliżej lądowania na Księżycu niż budowy piramidy Cheopsa.|1|Od budowy piramidy dzieliło ją około 2500 lat, a od lotu Apollo 11 około 2000.
p~Maria Skłodowska-Curie dostała Nagrody Nobla w dwóch różnych dziedzinach.|1|Z fizyki w 1903 i z chemii w 1911 roku.
s~W którym roku była bitwa pod Grunwaldem?|1410|1300|1500|1||20|Odbyła się 15 lipca.
s~W którym roku zatonął Titanic?|1912|1890|1930|1||6|Statek zatonął podczas dziewiczego rejsu, w nocy z 14 na 15 kwietnia.
o~Ułóż wydarzenia od najwcześniejszego|Wybuch rewolucji francuskiej|Bitwa pod Waterloo|Powstanie styczniowe|Wybuch I wojny światowej|To kolejno lata 1789, 1815, 1863 i 1914.
o~Ułóż władców Polski od najwcześniejszego|Kazimierz Wielki|Władysław Jagiełło|Stefan Batory|Jan III Sobieski|Panowali kolejno od 1333, 1386, 1576 i 1674 roku.
m~Które państwa brały udział w rozbiorach Polski?|+Rosja|+Prusy|+Austria|-Szwecja|-Turcja|-Francja|W drugim rozbiorze Austria nie uczestniczyła.
m~Kto był prezydentem USA przed 1900 rokiem?|+Abraham Lincoln|+Thomas Jefferson|+Ulysses Grant|-Theodore Roosevelt|-Woodrow Wilson|-Benjamin Franklin|Franklin nigdy nie był prezydentem.
t~Jak nazywał się flagowy statek pierwszej wyprawy Kolumba?|Santa Maria|Towarzyszyły mu Niña i Pinta.
t~Kto był pierwszym człowiekiem w kosmosie?|Jurij Gagarin;Gagarin;Yuri Gagarin|Jego lot 12 kwietnia 1961 roku trwał 108 minut.`];
