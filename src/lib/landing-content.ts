export type LandingLanguage = "pl" | "en" | "de";

export const landingSeo = {
  pl: {
    title: "Fiszki AI do nauki słówek z własnych materiałów | TripleTalk",
    description:
      "Zrób zdjęcie podręcznika albo wklej tekst, a TripleTalk zrobi z niego fiszki z tłumaczeniem, przykładami i wymową. Za darmo na iOS i Androida.",
    shareTitle: "TripleTalk – fiszki AI z Twoich własnych materiałów",
    shareDescription:
      "Zrób zdjęcie podręcznika albo wklej tekst, a TripleTalk zrobi z niego fiszki z tłumaczeniem, przykładami i wymową. Za darmo na iOS i Androida.",
    imageAlt:
      "TripleTalk: zrób zdjęcie i ucz się słówek. Ekrany aplikacji z fiszkami AI.",
    locale: "pl_PL",
  },
  en: {
    title: "AI vocabulary flashcards from your own materials | TripleTalk",
    description:
      "Snap a textbook page or paste any text, and TripleTalk turns it into flashcards with translations, examples and pronunciation. Free on iOS and Android.",
    shareTitle: "TripleTalk – AI flashcards from your own materials",
    shareDescription:
      "Snap a textbook page or paste any text, and TripleTalk turns it into flashcards with translations, examples and pronunciation. Free on iOS and Android.",
    imageAlt:
      "TripleTalk: snap a photo and learn the words. App screens with AI flashcards.",
    locale: "en_US",
  },
  de: {
    title:
      "KI-Karteikarten zum Vokabellernen aus eigenem Material | TripleTalk",
    description:
      "Fotografiere eine Lehrbuchseite, und TripleTalk macht daraus Karteikarten mit Übersetzung, Beispielen und Aussprache. Kostenlos für iOS und Android.",
    shareTitle: "TripleTalk – KI-Karteikarten aus deinem eigenen Material",
    shareDescription:
      "Fotografiere eine Lehrbuchseite, und TripleTalk macht daraus Karteikarten mit Übersetzung, Beispielen und Aussprache. Kostenlos für iOS und Android.",
    imageAlt:
      "TripleTalk: Foto machen und Vokabeln lernen. App-Bildschirme mit KI-Karteikarten.",
    locale: "de_DE",
  },
} as const;

export const landingContent = {
  pl: {
    navigation: {
      label: "Główna nawigacja",
      brandHome: "Strona główna TripleTalk",
      menuOpen: "Otwórz menu",
      features: "O aplikacji",
      how: "Jak to działa",
      teachers: "Dla nauczycieli",
      pricing: "Zacznij za darmo",
      languageLabel: "Język strony",
    },
    hero: {
      eyebrow: "Fiszki AI do nauki języków",
      title: "Ucz się słówek z\u00a0własnych materiałów.",
      description:
        "Zrób zdjęcie podręcznika albo wklej tekst. TripleTalk przygotuje fiszki z tłumaczeniami, przykładami i wymową. Ucz się na ekranie albo słuchaj zestawów w trybie audio, w drodze do pracy czy na spacerze.",
      downloadLabel: "Pobierz aplikację",
      appStoreLabel: "Pobierz w App Store",
      googlePlayLabel: "Pobierz z Google Play",
      appStoreCaption: "Pobierz w",
      googlePlayCaption: "Pobierz z",
      previewLabel: "Podgląd aplikacji TripleTalk",
      image: "/assets/screens/collections-pl-dark.webp",
      imageLight: "/assets/screens/collections-pl-light.webp",
      imageAlt:
        "Ekran Kolekcje w TripleTalk z gotowymi zestawami fiszek według tematu i poziomu",
    },
    useCases: {
      eyebrow: "Twój materiał. Twoja lekcja.",
      title: "Każdy materiał może stać się Twoją lekcją.",
      description:
        "Szykujesz prezentację, wybierasz się w podróż albo uczysz się do egzaminu? Zobacz, jakie fiszki TripleTalk przygotuje z Twoich materiałów.",
      tabsLabel: "Wybierz cel nauki",
      cardEyebrow: "TripleTalk AI przygotowuje fiszki",
      processText: "Twój materiał",
      processFlashcards: "Gotowe fiszki",
      items: [
        {
          id: "presentation",
          label: "Prezentacja",
          title: "Wystąpienie po angielsku bez stresu",
          description:
            "Wklej tekst slajdów albo notatki do wystąpienia. Przećwiczysz słowa, których potrzebujesz, i nie zabraknie Ci ich w połowie zdania.",
          cards: [
            { front: "key message", back: "główna myśl" },
            { front: "conclusion", back: "podsumowanie" },
            { front: "audience", back: "publiczność" },
          ],
        },
        {
          id: "travel",
          label: "Podróże",
          title: "Dogadaj się na wyjeździe",
          description:
            "Lotnisko, hotel, restauracja. Wklej plan podróży albo zrób zdjęcie przewodnika, a przed wyjazdem poznasz słówka, które naprawdę się przydadzą.",
          cards: [
            { front: "reservation", back: "rezerwacja" },
            { front: "boarding pass", back: "karta pokładowa" },
            { front: "check-in", back: "odprawa" },
          ],
        },
        {
          id: "business",
          label: "Spotkanie biznesowe",
          title: "Pewnie na spotkaniu z klientem",
          description:
            "Wklej agendę albo notatki. Wejdziesz na spotkanie z gotowym słownictwem, zamiast szukać słów w trakcie rozmowy.",
          cards: [
            { front: "agenda", back: "plan spotkania" },
            { front: "deadline", back: "termin" },
            { front: "follow-up", back: "dalszy kontakt" },
          ],
        },
        {
          id: "studies",
          label: "Studia",
          title: "Spokojnie przez sesję",
          description:
            "Zrób zdjęcie notatek z wykładu albo wklej fragment podręcznika. Najważniejsze pojęcia będą czekać w fiszkach, gotowe do powtórki przed egzaminem.",
          cards: [
            { front: "lecture", back: "wykład" },
            { front: "research", back: "badania" },
            { front: "exam", back: "egzamin" },
          ],
        },
        {
          id: "interview",
          label: "Rozmowa kwalifikacyjna",
          title: "Zrób dobre wrażenie na rozmowie",
          description:
            "Wklej ogłoszenie o pracę. Nauczysz się słów związanych ze stanowiskiem i opowiesz o swoim doświadczeniu bez zawahania.",
          cards: [
            { front: "experience", back: "doświadczenie" },
            { front: "responsibilities", back: "obowiązki" },
            { front: "strengths", back: "mocne strony" },
          ],
        },
      ],
    },
    benefits: {
      eyebrow: "Dlaczego TripleTalk",
      title: "Wszystko, czego potrzebujesz do nauki słówek.",
      description:
        "Przepisywanie słówek, szukanie tłumaczeń i pilnowanie powtórek zabierają najwięcej czasu. TripleTalk zrobi to za Ciebie, a Ty możesz po prostu się uczyć.",
      items: [
        {
          icon: "camera",
          title: "Zdjęcie zamiast przepisywania",
          description:
            "Masz słówka w podręczniku, w notatkach albo w karcie dań? Zrób zdjęcie i zaznacz te, których chcesz się nauczyć. Resztą zajmie się TripleTalk.",
        },
        {
          icon: "collection",
          title: "Gotowe kolekcje",
          description:
            "Nie masz własnych materiałów? Zacznij od gotowego zestawu fiszek, np. słówek na podróż, czasowników albo słownictwa na spotkanie z IT.",
        },
        {
          icon: "headphones",
          title: "Nauka ze słuchu",
          description:
            "Nie zawsze masz czas, żeby usiąść z telefonem. Włącz zestaw jak podcast i powtarzaj słówka na spacerze, na rowerze albo podczas treningu.",
        },
        {
          icon: "languages",
          title: "Dwa języki nauki",
          description:
            "Chcesz uczyć się dwóch języków naraz? TripleTalk został stworzony właśnie do tego. Powtarzaj oba języki w jednej sesji, zamiast poświęcać czas na każdy osobno.",
        },
        {
          icon: "repeat",
          title: "Powtórki we właściwym momencie",
          description:
            "Nie musisz pamiętać, co i kiedy powtórzyć. Nasz algorytm zadba o to za Ciebie i przypomni Ci każde słowo właśnie wtedy, gdy zaczynasz je zapominać.",
        },
        {
          icon: "voice",
          title: "Wymowa i przykłady",
          description:
            "Każde słowo usłyszysz wypowiedziane naturalnym głosem i zobaczysz w prawdziwym zdaniu. Dzięki temu łatwiej je zapamiętasz i użyjesz w rozmowie.",
        },
      ],
    },
    how: {
      eyebrow: "Jak to działa",
      title: "Od materiału do nauki w trzech prostych krokach.",
      description:
        "Nie musisz niczego przepisywać ani szukać w słowniku. Swoje pierwsze fiszki przygotujesz w kilka minut.",
      steps: [
        {
          number: "01",
          title: "Dodaj swój materiał",
          description:
            "Zrób zdjęcie strony z podręcznika, wklej tekst albo wpisz słowo, którego chcesz się nauczyć.",
        },
        {
          number: "02",
          title: "TripleTalk przygotuje fiszki",
          description:
            "Po chwili każde słowo ma tłumaczenie, przykładowe zdanie i nagranie wymowy.",
        },
        {
          number: "03",
          title: "Ucz się, kiedy chcesz",
          description:
            "Krótka sesja przy kawie albo zestaw w trybie audio na spacerze. TripleTalk podpowie Ci, co warto powtórzyć.",
        },
      ],
    },
    preview: {
      eyebrow: "Podgląd aplikacji",
      title: "Zobacz, jak TripleTalk pomaga Ci w nauce.",
      description:
        "Tak wygląda nauka z TripleTalk. Od zdjęcia dowolnego tekstu do pierwszej powtórki dzieli Cię tylko kilka chwil.",
      listLabel: "Zrzuty ekranu aplikacji TripleTalk",
      items: [
        {
          image: "/assets/screens/word-selection-pl-dark.webp",
          imageLight: "/assets/screens/word-selection-pl-light.webp",
          imageAlt:
            "Ekran wyboru słówek w TripleTalk z liczbą znalezionych słów i listą do zaznaczenia",
          title: "Twoje materiały. Twoje fiszki.",
          description:
            "Zrób zdjęcie notatek, książki lub dowolnego tekstu. TripleTalk\u00a0AI rozpozna słówka, przetłumaczy je i pozwoli Ci wybrać te, których chcesz się nauczyć.",
        },
        {
          image: "/assets/screens/audio-pl-dark.webp",
          imageLight: "/assets/screens/audio-pl-light.webp",
          imageAlt:
            "Tryb audio w TripleTalk ze zdaniem do słuchania, falą dźwięku i przyciskami odtwarzacza",
          title: "Powtarzaj we właściwym momencie",
          description:
            "Włącz lekcję audio i utrwalaj słówka w drodze do pracy, podczas spaceru czy treningu.",
        },
        {
          image: "/assets/screens/dashboard-pl-dark.webp",
          imageLight: "/assets/screens/dashboard-pl-light.webp",
          imageAlt:
            "Dashboard TripleTalk z serią dni nauki, powtórką dnia i postępem w tym tygodniu",
          title: "Zobacz, jak każdego dnia robisz postępy",
          description:
            "Śledź swoje wyniki, buduj nawyk nauki i zapamiętuj coraz więcej.",
        },
      ],
    },
    school: {
      eyebrow: "Dla nauczycieli",
      title: "Przygotuj lekcje dla swoich uczniów.",
      description:
        "Uczysz w szkole, dajesz korepetycje albo prowadzisz kursy językowe? W zakładce Szkoła przygotujesz lekcje dla swoich uczniów, a oni nauczą się z nich na własnych telefonach, kiedy tylko chcą.",
      points: [
        "Twórz klasy i zapraszaj uczniów",
        "Przygotowuj lekcje i udostępniaj je jednym kliknięciem",
        "Planuj naukę i kontroluj postępy swoich klas",
        "Uczniowie dostają gotowe lekcje i mogą od razu zacząć naukę",
      ],
      linkLabel: "Jak działa Szkoła",
      linkHref: "/guide/#pl-10-szkoła-nauka-w-klasie",
      imageAlt:
        "Ilustracja: na ekranie telefonu smok TripleTalk prowadzi lekcję przy tablicy z fiszkami, a małe smoki uczą się na swoich telefonach",
    },
    pricing: {
      eyebrow: "Twoja nauka. Twoje możliwości.",
      title: "Mniej wkuwania. Więcej\u00a0zapamiętywania.",
      description:
        "Zacznij za darmo i przekonaj się, jak TripleTalk pomaga Ci skuteczniej uczyć się języków. Odkryj możliwości TripleTalk\u00a0AI.",
      plans: [
        {
          name: "Darmowe konto",
          price: "0 zł",
          priceNote: "na zawsze",
          badge: "",
          description:
            "Wszystko, by rozpocząć naukę i robić postępy we własnym tempie.",
          features: [
            "Zamieniaj zdjęcia notatek i własne materiały w fiszki dzięki TripleTalk\u00a0AI.*",
            "Rozumiej i zapamiętuj. Poznaj tłumaczenie, kontekst i poprawną wymowę każdego słówka.",
            "Twórz własne zestawy i ucz się dokładnie tego, czego potrzebujesz.",
            "Ucz się w swoim języku. Tłumacz fiszki na wszystkie dostępne języki.",
            "Zapamiętuj na dłużej dzięki inteligentnym powtórkom.",
            "Poznawaj odmiany czasowników i korzystaj z darmowych, gotowych kolekcji.",
            "Nie zapominaj o nauce. Otrzymuj przypomnienia o powtórkach.",
            "Dołączaj do klas i ucz się z materiałów udostępnionych przez nauczyciela.",
          ],
          note: "* Wystarczy pakiet fiszek AI, bez subskrypcji.",
          featured: false,
        },
        {
          name: "Premium",
          price: "Rozwiń swoją naukę",
          priceNote: "",
          badge: "Najwięcej możliwości",
          description: "Więcej możliwości. Więcej nauki.\nWięcej postępów.",
          features: [
            "Wszystko z darmowego konta, a do tego:",
            "Rozwijaj dwa języki jednocześnie, na tych samych fiszkach.",
            "Twórz dużo więcej zestawów i rozwijaj własne kolekcje słówek.",
            "Odkrywaj gotowe kolekcje Premium i zacznij naukę bez przygotowywania materiałów.",
            "Słuchaj całych zestawów i ucz się nawet wtedy, gdy nie patrzysz na ekran.",
            "Twórz własne klasy, udostępniaj lekcje i wspieraj naukę swoich uczniów.",
          ],
          note: "Plan miesięczny, kwartalny lub roczny. Cenę zobaczysz w App Store lub Google Play.",
          featured: true,
        },
      ],
    },
    faq: {
      eyebrow: "Pytania",
      title: "Najczęstsze pytania",
      items: [
        {
          question: "Czy TripleTalk jest darmowy?",
          answer:
            "Tak! Możesz korzystać z TripleTalk bezpłatnie, tworzyć własne zestawy i uczyć się jednego wybranego języka. Masz dostęp do inteligentnych powtórek i darmowych kolekcji. Na start otrzymujesz również pakiet fiszek AI i okres Premium w prezencie.",
        },
        {
          question: "Skąd biorą się tłumaczenia i nagrania?",
          answer:
            "Przygotowuje je TripleTalk AI. Każdą fiszkę możesz edytować, poprawić tłumaczenie i dostosować przykładowe zdania do swoich zainteresowań.",
        },
        {
          question: "Czy mogę korzystać z TripleTalk na kilku urządzeniach?",
          answer:
            "Tak! Zaloguj się na to samo konto, aby korzystać ze swoich zestawów, postępów i ustawień na różnych urządzeniach.",
        },
        {
          question: "Co dzieje się ze zdjęciami, które dodaję?",
          answer:
            "Zdjęcia wykorzystujemy do tworzenia fiszek. Usuwamy je razem z zestawem lub kontem.",
        },
      ],
      moreLabel: "Więcej odpowiedzi znajdziesz w instrukcji",
      contactTitle: "Nie ma tu Twojego pytania?",
      contactText: "Napisz do nas, chętnie pomożemy.",
      contactLabel: "Skontaktuj się z nami",
    },
    download: {
      eyebrow: "Pobierz",
      title: "Ucz się słownictwa, którego naprawdę potrzebujesz.",
      description:
        "Pobierz TripleTalk za darmo i zrób pierwsze fiszki ze swojego materiału jeszcze dziś.",
    },
    footer: {
      navigationLabel: "Nawigacja w stopce",
      privacy: "Polityka prywatności",
      terms: "Regulamin",
      guide: "Instrukcja",
      support: "Kontakt",
    },
  },
  en: {
    navigation: {
      label: "Main navigation",
      brandHome: "TripleTalk home",
      menuOpen: "Open menu",
      features: "About the app",
      how: "How it works",
      teachers: "For teachers",
      pricing: "Start for free",
      languageLabel: "Site language",
    },
    hero: {
      eyebrow: "AI flashcards for language learning",
      title: "Learn vocabulary from your own materials.",
      description:
        "Snap a textbook page or paste text. TripleTalk creates flashcards with translations, examples and pronunciation. Learn on screen or listen to sets in audio mode, on your commute or out for a walk.",
      downloadLabel: "Download the app",
      appStoreLabel: "Download on the App Store",
      googlePlayLabel: "Get it on Google Play",
      appStoreCaption: "Download on the",
      googlePlayCaption: "Get it on",
      previewLabel: "TripleTalk app preview",
      image: "/assets/screens/collections-en-dark.webp",
      imageLight: "/assets/screens/collections-en-light.webp",
      imageAlt:
        "TripleTalk Collections screen with ready-made flashcard sets by topic and level",
    },
    useCases: {
      eyebrow: "Your material. Your lesson.",
      title: "Any material can become your lesson.",
      description:
        "Preparing a presentation, getting ready for a trip or studying for an exam? See which flashcards TripleTalk makes from your materials.",
      tabsLabel: "Choose a learning goal",
      cardEyebrow: "TripleTalk AI creates your flashcards",
      processText: "Your material",
      processFlashcards: "Your flashcards",
      items: [
        {
          id: "presentation",
          label: "Presentation",
          title: "Present with confidence",
          description:
            "Paste your slides or speaking notes. You'll practise the words you need, so they don't slip away mid-sentence.",
          cards: [
            { front: "key message", back: "Kernbotschaft" },
            { front: "conclusion", back: "Fazit" },
            { front: "audience", back: "Publikum" },
          ],
        },
        {
          id: "travel",
          label: "Travel",
          title: "Get by on your trip",
          description:
            "Airport, hotel, restaurant. Paste your itinerary or snap a guidebook page, and before you leave you'll know the words you'll actually use.",
          cards: [
            { front: "reservation", back: "Reservierung" },
            { front: "boarding pass", back: "Bordkarte" },
            { front: "check-in", back: "Check-in" },
          ],
        },
        {
          id: "business",
          label: "Business meeting",
          title: "Walk into the meeting prepared",
          description:
            "Paste the agenda or your notes. You'll go in with the vocabulary ready instead of searching for words mid-conversation.",
          cards: [
            { front: "agenda", back: "Tagesordnung" },
            { front: "deadline", back: "Frist" },
            { front: "follow-up", back: "Nachbereitung" },
          ],
        },
        {
          id: "studies",
          label: "University",
          title: "Get through exam season calmly",
          description:
            "Snap your lecture notes or paste a passage from your textbook. The key terms will be waiting as flashcards, ready to review before the exam.",
          cards: [
            { front: "lecture", back: "Vorlesung" },
            { front: "research", back: "Forschung" },
            { front: "exam", back: "Prüfung" },
          ],
        },
        {
          id: "interview",
          label: "Job interview",
          title: "Make a great impression at your interview",
          description:
            "Paste the job ad. You'll learn the words that come with the role and talk about your experience without hesitating.",
          cards: [
            { front: "experience", back: "Erfahrung" },
            { front: "responsibilities", back: "Aufgaben" },
            { front: "strengths", back: "Stärken" },
          ],
        },
      ],
    },
    benefits: {
      eyebrow: "Why TripleTalk",
      title: "Everything you need to learn vocabulary.",
      description:
        "Copying out words, looking up translations and keeping track of reviews take up most of your time. TripleTalk does all that for you, so you can simply learn.",
      items: [
        {
          icon: "camera",
          title: "A photo instead of copying",
          description:
            "Got words in a textbook, your notes or a restaurant menu? Snap a photo and tick the ones you want to learn. TripleTalk takes care of the rest.",
        },
        {
          icon: "collection",
          title: "Ready-made collections",
          description:
            "No material of your own? Start with a ready-made flashcard set, for example travel words, verbs or vocabulary for IT meetings.",
        },
        {
          icon: "headphones",
          title: "Learn by listening",
          description:
            "You don't always have time to sit down with your phone. Play a set like a podcast and review words on a walk, on your bike or during a workout.",
        },
        {
          icon: "languages",
          title: "Two learning languages",
          description:
            "Want to learn two languages at once? TripleTalk was made for exactly that. Review both languages in one session instead of making time for each separately.",
        },
        {
          icon: "repeat",
          title: "Reviews at the right moment",
          description:
            "You don't have to remember what to review and when. Our algorithm takes care of it and brings each word back just as you're starting to forget it.",
        },
        {
          icon: "voice",
          title: "Pronunciation and examples",
          description:
            "You hear every word in a natural voice and see it in a real sentence. That way you'll remember it more easily and use it in conversation.",
        },
      ],
    },
    how: {
      eyebrow: "How it works",
      title: "From material to learning in three simple steps.",
      description:
        "You don't have to copy anything out or look things up in a dictionary. You can have your first flashcards ready in a few minutes.",
      steps: [
        {
          number: "01",
          title: "Add your material",
          description:
            "Snap a textbook page, paste some text or type a word you want to learn.",
        },
        {
          number: "02",
          title: "TripleTalk makes the flashcards",
          description:
            "A moment later every word has a translation, an example sentence and a pronunciation recording.",
        },
        {
          number: "03",
          title: "Learn whenever you like",
          description:
            "A short session over coffee or a set in audio mode on a walk. TripleTalk shows you what's worth reviewing.",
        },
      ],
    },
    preview: {
      eyebrow: "App preview",
      title: "See how TripleTalk helps you learn.",
      description:
        "This is what learning with TripleTalk looks like. Only a few moments separate a photo of any text from your first review.",
      listLabel: "TripleTalk app screenshots",
      items: [
        {
          image: "/assets/screens/word-selection-en-dark.webp",
          imageLight: "/assets/screens/word-selection-en-light.webp",
          imageAlt:
            "TripleTalk word selection screen with the number of words found and a list to tick",
          title: "Your materials. Your flashcards.",
          description:
            "Take a photo of your notes, a book or any text. TripleTalk\u00a0AI recognizes the words, translates them and lets you pick the ones you want to learn.",
        },
        {
          image: "/assets/screens/audio-en-dark.webp",
          imageLight: "/assets/screens/audio-en-light.webp",
          imageAlt:
            "TripleTalk audio mode with a sentence to listen to, a sound wave and player buttons",
          title: "Review at the right moment",
          description:
            "Play an audio lesson and reinforce your vocabulary on your commute, on a walk or during a workout.",
        },
        {
          image: "/assets/screens/dashboard-en-dark.webp",
          imageLight: "/assets/screens/dashboard-en-light.webp",
          imageAlt:
            "TripleTalk dashboard with a learning streak, the daily review and this week's progress",
          title: "See the progress you make every day",
          description:
            "Track your results, build a learning habit and remember more and more.",
        },
      ],
    },
    school: {
      eyebrow: "For teachers",
      title: "Prepare lessons for your students.",
      description:
        "Do you teach at a school, give private lessons or run language courses? In the School tab you prepare lessons for your students, and they learn from them on their own phones whenever they like.",
      points: [
        "Create classes and invite students",
        "Prepare lessons and share them with one click",
        "Plan the learning and keep track of your classes' progress",
        "Students get ready-made lessons and can start learning right away",
      ],
      linkLabel: "How School works",
      linkHref: "/en/guide/#en-10-school-learning-in-a-class",
      imageAlt:
        "Illustration: on a phone screen the TripleTalk dragon teaches at a board with flashcards while little dragons learn on their own phones",
    },
    pricing: {
      eyebrow: "Your learning. Your possibilities.",
      title: "Less cramming. More\u00a0remembering.",
      description:
        "Start for free and see how TripleTalk helps you learn languages more effectively. Discover what TripleTalk\u00a0AI can do.",
      plans: [
        {
          name: "Free account",
          price: "Free",
          priceNote: "forever",
          badge: "",
          description:
            "Everything you need to start learning and make progress at your own pace.",
          features: [
            "Turn photos of your notes and your own materials into flashcards with TripleTalk\u00a0AI.*",
            "Understand and remember. Get the translation, context and correct pronunciation of every word.",
            "Create your own sets and learn exactly what you need.",
            "Learn in your own language. Translate flashcards into every available language.",
            "Remember for longer with smart reviews.",
            "Explore verb forms and use free, ready-made collections.",
            "Keep up with your learning. Get reminders when it's time to review.",
            "Join classes and learn from materials shared by your teacher.",
          ],
          note: "* Just add an AI flashcard pack, no subscription.",
          featured: false,
        },
        {
          name: "Premium",
          price: "Take your learning further",
          priceNote: "",
          badge: "Get the most",
          description: "More possibilities. More learning.\nMore progress.",
          features: [
            "Everything in Free, plus:",
            "Learn two languages at the same time, on the same flashcards.",
            "Create many more sets and grow your own word collections.",
            "Discover ready-made Premium collections and start learning with no prep.",
            "Listen to whole sets and learn even when you're not looking at the screen.",
            "Create your own classes, share lessons and support your students' learning.",
          ],
          note: "Monthly, quarterly or yearly plan. You'll see the price in the App Store or Google Play.",
          featured: true,
        },
      ],
    },
    faq: {
      eyebrow: "Questions",
      title: "Frequently asked questions",
      items: [
        {
          question: "Is TripleTalk free?",
          answer:
            "Yes! You can use TripleTalk for free, create your own sets and learn one language of your choice. You get access to smart reviews and free collections. You also start with a pack of AI flashcards and a Premium trial as a gift.",
        },
        {
          question: "Where do the translations and recordings come from?",
          answer:
            "TripleTalk AI prepares them. You can edit every flashcard, correct the translation and adapt the example sentences to your interests.",
        },
        {
          question: "Can I use TripleTalk on more than one device?",
          answer:
            "Yes! Sign in to the same account to use your sets, progress and settings on different devices.",
        },
        {
          question: "What happens to the photos I add?",
          answer:
            "We use photos to create flashcards. We delete them together with the set or your account.",
        },
      ],
      moreLabel: "Find more answers in the guide",
      contactTitle: "Can't find your question?",
      contactText: "Write to us, we're happy to help.",
      contactLabel: "Contact us",
    },
    download: {
      eyebrow: "Download",
      title: "Learn the vocabulary you really need.",
      description:
        "Download TripleTalk for free and make your first flashcards from your own material today.",
    },
    footer: {
      navigationLabel: "Footer navigation",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      guide: "Guide",
      support: "Contact",
    },
  },
  de: {
    navigation: {
      label: "Hauptnavigation",
      brandHome: "TripleTalk Startseite",
      menuOpen: "Menü öffnen",
      features: "Über die App",
      how: "So funktioniert's",
      teachers: "Für Lehrkräfte",
      pricing: "Kostenlos starten",
      languageLabel: "Sprache der Website",
    },
    hero: {
      eyebrow: "KI-Karteikarten zum Sprachenlernen",
      title: "Lerne Vokabeln aus deinen eigenen Materialien.",
      description:
        "Fotografiere eine Seite aus deinem Lehrbuch oder deinen Notizen. TripleTalk erstellt daraus Karteikarten mit Übersetzung, Beispielen und Aussprache. Lerne am Bildschirm oder hör dir deine Sets im Audiomodus an, auf dem Weg zur Arbeit oder beim Spaziergang.",
      downloadLabel: "App herunterladen",
      appStoreLabel: "Laden im App Store",
      googlePlayLabel: "Jetzt bei Google Play",
      appStoreCaption: "Laden im",
      googlePlayCaption: "Jetzt bei",
      previewLabel: "Vorschau der TripleTalk App",
      image: "/assets/screens/collections-de-dark.webp",
      imageLight: "/assets/screens/collections-de-light.webp",
      imageAlt:
        "Bildschirm Sammlungen in TripleTalk mit fertigen Karteikarten-Sets nach Thema und Niveau",
    },
    useCases: {
      eyebrow: "Dein Material. Dein Set.",
      title: "Aus jedem Material wird dein Lernset.",
      description:
        "Du bereitest eine Präsentation vor, planst eine Reise oder lernst für eine Prüfung? Sieh dir an, welche Karteikarten TripleTalk aus deinen Materialien macht.",
      tabsLabel: "Lernziel wählen",
      cardEyebrow: "TripleTalk AI erstellt deine Karteikarten",
      processText: "Dein Material",
      processFlashcards: "Fertige Karten",
      items: [
        {
          id: "presentation",
          label: "Präsentation",
          title: "Entspannt auf Englisch präsentieren",
          description:
            "Fotografiere deine Folien oder Stichpunkte. Du übst genau die Wörter, die du brauchst, und sie fehlen dir nicht mitten im Satz.",
          cards: [
            { front: "key message", back: "Kernbotschaft" },
            { front: "conclusion", back: "Fazit" },
            { front: "audience", back: "Publikum" },
          ],
        },
        {
          id: "travel",
          label: "Reisen",
          title: "Unterwegs gut zurechtkommen",
          description:
            "Flughafen, Hotel, Restaurant. Fotografiere eine Seite aus dem Reiseführer und lerne vor der Abfahrt die Wörter, die du wirklich brauchst.",
          cards: [
            { front: "reservation", back: "Reservierung" },
            { front: "boarding pass", back: "Bordkarte" },
            { front: "check-in", back: "Check-in" },
          ],
        },
        {
          id: "business",
          label: "Geschäftstermin",
          title: "Sicher ins Kundengespräch",
          description:
            "Fotografiere die Tagesordnung oder deine Notizen. Du gehst mit dem passenden Wortschatz ins Meeting, statt im Gespräch nach Wörtern zu suchen.",
          cards: [
            { front: "agenda", back: "Tagesordnung" },
            { front: "deadline", back: "Frist" },
            { front: "follow-up", back: "Nachbereitung" },
          ],
        },
        {
          id: "studies",
          label: "Studium",
          title: "Entspannt durch die Prüfungszeit",
          description:
            "Fotografiere deine Vorlesungsnotizen oder eine Seite aus dem Lehrbuch. Die wichtigsten Begriffe warten als Karteikarten auf dich, bereit zur Wiederholung vor der Prüfung.",
          cards: [
            { front: "lecture", back: "Vorlesung" },
            { front: "research", back: "Forschung" },
            { front: "exam", back: "Prüfung" },
          ],
        },
        {
          id: "interview",
          label: "Vorstellungsgespräch",
          title: "Im Vorstellungsgespräch überzeugen",
          description:
            "Fotografiere die Stellenanzeige. Du lernst die Wörter rund um die Stelle und sprichst ohne Zögern über deine Erfahrung.",
          cards: [
            { front: "experience", back: "Erfahrung" },
            { front: "responsibilities", back: "Aufgaben" },
            { front: "strengths", back: "Stärken" },
          ],
        },
      ],
    },
    benefits: {
      eyebrow: "Warum TripleTalk",
      title: "Alles, was du zum Vokabellernen brauchst.",
      description:
        "Wörter abschreiben, Übersetzungen suchen und Wiederholungen im Blick behalten kostet am meisten Zeit. TripleTalk übernimmt das für dich, und du kannst einfach lernen.",
      items: [
        {
          icon: "camera",
          title: "Foto statt Abschreiben",
          description:
            "Deine Vokabeln stehen im Lehrbuch, in den Notizen oder auf der Speisekarte? Mach ein Foto und hak die Wörter an, die du lernen willst. Den Rest erledigt TripleTalk.",
        },
        {
          icon: "collection",
          title: "Fertige Sammlungen",
          description:
            "Kein eigenes Material? Starte mit einem fertigen Set, zum Beispiel Reisewortschatz, Verben oder Vokabeln für Behördengänge.",
        },
        {
          icon: "headphones",
          title: "Lernen durch Zuhören",
          description:
            "Du hast nicht immer Zeit, dich mit dem Handy hinzusetzen. Spiel ein Set wie einen Podcast ab und wiederhole Wörter beim Spazierengehen, auf dem Rad oder beim Training.",
        },
        {
          icon: "languages",
          title: "Zwei Lernsprachen",
          description:
            "Du willst zwei Sprachen gleichzeitig lernen? Genau dafür ist TripleTalk gemacht. Wiederhole beide Sprachen in einer Sitzung, statt für jede extra Zeit einzuplanen.",
        },
        {
          icon: "repeat",
          title: "Wiederholung im richtigen Moment",
          description:
            "Du musst dir nicht merken, was du wann wiederholen sollst. Unser Algorithmus kümmert sich darum und bringt jedes Wort genau dann zurück, wenn du es zu vergessen beginnst.",
        },
        {
          icon: "voice",
          title: "Aussprache und Beispiele",
          description:
            "Du hörst jedes Wort mit natürlicher Stimme und siehst es in einem echten Satz. So merkst du es dir leichter und kannst es im Gespräch benutzen.",
        },
      ],
    },
    how: {
      eyebrow: "So funktioniert's",
      title: "Vom Material zum Lernen in drei einfachen Schritten.",
      description:
        "Du musst nichts abschreiben und nichts im Wörterbuch nachschlagen. Deine ersten Karteikarten sind in wenigen Minuten fertig.",
      steps: [
        {
          number: "01",
          title: "Material hinzufügen",
          description:
            "Fotografiere eine Seite aus dem Lehrbuch oder tippe ein Wort ein, das du lernen willst.",
        },
        {
          number: "02",
          title: "TripleTalk erstellt die Karten",
          description:
            "Kurz darauf hat jedes Wort eine Übersetzung, einen Beispielsatz und eine Aufnahme der Aussprache.",
        },
        {
          number: "03",
          title: "Lerne, wann du willst",
          description:
            "Eine kurze Sitzung beim Kaffee oder ein Hör-Set beim Spaziergang. TripleTalk zeigt dir, was du wiederholen solltest.",
        },
      ],
    },
    preview: {
      eyebrow: "App-Vorschau",
      title: "So hilft dir TripleTalk beim Lernen.",
      description:
        "So sieht Lernen mit TripleTalk aus. Vom Foto eines beliebigen Textes bis zur ersten Wiederholung sind es nur wenige Augenblicke.",
      listLabel: "Screenshots der TripleTalk App",
      items: [
        {
          image: "/assets/screens/word-selection-de-dark.webp",
          imageLight: "/assets/screens/word-selection-de-light.webp",
          imageAlt:
            "Wortauswahl in TripleTalk mit der Zahl der gefundenen Wörter und einer Liste zum Anhaken",
          title: "Dein Material. Deine Karteikarten.",
          description:
            "Fotografiere Notizen, ein Buch oder einen beliebigen Text. TripleTalk\u00a0AI erkennt die Wörter, übersetzt sie und lässt dich die auswählen, die du lernen willst.",
        },
        {
          image: "/assets/screens/audio-de-dark.webp",
          imageLight: "/assets/screens/audio-de-light.webp",
          imageAlt:
            "Audiomodus in TripleTalk mit einem Satz zum Anhören, einer Schallwelle und den Wiedergabetasten",
          title: "Im richtigen Moment wiederholen",
          description:
            "Starte eine Audiolektion und festige deine Vokabeln auf dem Weg zur Arbeit, beim Spaziergang oder beim Training.",
        },
        {
          image: "/assets/screens/dashboard-de-dark.webp",
          imageLight: "/assets/screens/dashboard-de-light.webp",
          imageAlt:
            "TripleTalk Dashboard mit Lernserie, Tagesziel und dem Fortschritt dieser Woche",
          title: "Sieh, wie du jeden Tag Fortschritte machst",
          description:
            "Verfolge deine Ergebnisse, mach Lernen zur Gewohnheit und merk dir immer mehr.",
        },
      ],
    },
    school: {
      eyebrow: "Für Lehrkräfte",
      title: "Bereite Lektionen für deine Schüler vor.",
      description:
        "Du unterrichtest an einer Schule, gibst Nachhilfe oder leitest Sprachkurse? Im Bereich Schule bereitest du Lektionen für deine Schüler vor, und sie lernen damit auf ihrem eigenen Handy, wann immer sie wollen.",
      points: [
        "Erstelle Klassen und lade Schüler ein",
        "Bereite Lektionen vor und teile sie mit einem Klick",
        "Plane das Lernen und behalte die Fortschritte deiner Klassen im Blick",
        "Schüler bekommen fertige Lektionen und können sofort loslegen",
      ],
      linkLabel: "So funktioniert die Schule",
      linkHref: "/de/guide/#de-10-schule-lernen-in-der-klasse",
      imageAlt:
        "Illustration: Auf einem Handydisplay unterrichtet der TripleTalk Drache an einer Tafel mit Karteikarten, und kleine Drachen lernen an ihren eigenen Handys",
    },
    pricing: {
      eyebrow: "Dein Lernen. Deine Möglichkeiten.",
      title: "Weniger pauken. Mehr\u00a0behalten.",
      description:
        "Starte kostenlos und erlebe, wie TripleTalk dir hilft, Sprachen effektiver zu lernen. Entdecke die Möglichkeiten von TripleTalk\u00a0AI.",
      plans: [
        {
          name: "Kostenloses Konto",
          price: "0 €",
          priceNote: "für immer",
          badge: "",
          description:
            "Alles, um mit dem Lernen zu beginnen und in deinem Tempo voranzukommen.",
          features: [
            "Verwandle Fotos deiner Notizen und eigenes Material mit TripleTalk\u00a0AI in Karteikarten.*",
            "Verstehen und behalten. Entdecke Übersetzung, Kontext und richtige Aussprache zu jedem Wort.",
            "Erstelle eigene Sets und lerne genau das, was du brauchst.",
            "Lerne in deiner Sprache. Übersetze Karteikarten in alle verfügbaren Sprachen.",
            "Behalte Wörter länger dank intelligenter Wiederholungen.",
            "Entdecke Verbformen und nutze kostenlose, fertige Sammlungen.",
            "Bleib dran. Lass dich ans Wiederholen erinnern.",
            "Tritt Klassen bei und lerne mit Material, das deine Lehrkraft teilt.",
          ],
          note: "* Ein Paket mit AI-Karteikarten reicht, ohne Abo.",
          featured: false,
        },
        {
          name: "Premium",
          price: "Bring dein Lernen voran",
          priceNote: "",
          badge: "Am meisten drin",
          description: "Mehr Möglichkeiten. Mehr Lernen.\nMehr Fortschritt.",
          features: [
            "Alles aus dem kostenlosen Konto, dazu:",
            "Lerne zwei Sprachen gleichzeitig, auf denselben Karteikarten.",
            "Erstelle viel mehr Sets und baue deine eigenen Wortsammlungen aus.",
            "Entdecke fertige Premium-Sammlungen und lerne ohne Vorbereitung los.",
            "Hör dir ganze Sets an und lerne auch, wenn du nicht auf den Bildschirm schaust.",
            "Erstelle eigene Klassen, teile Lektionen und unterstütze deine Lernenden.",
          ],
          note: "Monats-, Quartals- oder Jahresplan. Den Preis siehst du im App Store oder bei Google Play.",
          featured: true,
        },
      ],
    },
    faq: {
      eyebrow: "Fragen",
      title: "Häufige Fragen",
      items: [
        {
          question: "Ist TripleTalk kostenlos?",
          answer:
            "Ja! Du kannst TripleTalk kostenlos nutzen, eigene Sets erstellen und eine Sprache deiner Wahl lernen. Du hast Zugriff auf intelligente Wiederholungen und kostenlose Sammlungen. Zum Start bekommst du außerdem ein Paket AI-Karteikarten und eine Premium-Testphase geschenkt.",
        },
        {
          question: "Woher kommen die Übersetzungen und Aufnahmen?",
          answer:
            "TripleTalk AI erstellt sie. Du kannst jede Karte bearbeiten, die Übersetzung korrigieren und die Beispielsätze an deine Interessen anpassen.",
        },
        {
          question: "Kann ich TripleTalk auf mehreren Geräten nutzen?",
          answer:
            "Ja! Melde dich mit demselben Konto an, um deine Sets, deinen Fortschritt und deine Einstellungen auf verschiedenen Geräten zu nutzen.",
        },
        {
          question: "Was passiert mit den Fotos, die ich hinzufüge?",
          answer:
            "Wir verwenden Fotos, um Karteikarten zu erstellen. Wir löschen sie zusammen mit dem Set oder deinem Konto.",
        },
      ],
      moreLabel: "Weitere Antworten findest du in der Anleitung",
      contactTitle: "Deine Frage ist nicht dabei?",
      contactText: "Schreib uns, wir helfen gern.",
      contactLabel: "Kontakt aufnehmen",
    },
    download: {
      eyebrow: "Download",
      title: "Lerne den Wortschatz, den du wirklich brauchst.",
      description:
        "Lade TripleTalk kostenlos herunter und erstelle noch heute deine ersten Karteikarten aus deinem eigenen Material.",
    },
    footer: {
      navigationLabel: "Fußzeilennavigation",
      privacy: "Datenschutz",
      terms: "Nutzungsbedingungen",
      guide: "Anleitung",
      support: "Kontakt",
    },
  },
} as const;
