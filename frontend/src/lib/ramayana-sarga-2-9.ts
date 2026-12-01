/**
 * Vālmīki Rāmāyaṇa · Ayodhyākāṇḍa · Sarga 2.9 (ślokas 2.9.1–2.9.7)
 *
 * Includes authentic Daṇḍānvaya-krama (दण्डान्वयक्रम — linear grammatical prose
 * order: Vocative → Kartā → Modifiers → Karma/Karaṇa → Kriyāpada) and basic
 * translations in Gujarati, Hindi, Odia, Punjabi, Tamil, Kannada, and English.
 */

export type SpeakerId = "kaikeyi" | "manthara" | "valmiki";

export type SpeakerTheme = {
    id: SpeakerId;
    nameDeva: string;
    nameLatin: string;
    uvacaDeva: string;
    colorHex: string;
    auraHex: string;
    surfaceTint: string;
    portraitSrc: string;
    portraitAlt: string;
};

export const SPEAKER_THEMES: Record<SpeakerId, SpeakerTheme> = {
    kaikeyi: {
        id: "kaikeyi",
        nameDeva: "कैकेयी",
        nameLatin: "Queen Kaikeyī",
        uvacaDeva: "कैकेयी उवाच",
        colorHex: "#e05d4b",
        auraHex: "#f6a980",
        surfaceTint: "rgb(224 93 75 / 0.14)",
        portraitSrc: "/images/kaikeyi-face.jpg",
        portraitAlt:
            "Crisp 1990s cel-animated portrait of Queen Kaikeyī speaking with fierce resolve",
    },
    manthara: {
        id: "manthara",
        nameDeva: "मन्थरा",
        nameLatin: "Mantharā",
        uvacaDeva: "मन्थरा उवाच",
        colorHex: "#d69b42",
        auraHex: "#f2cc80",
        surfaceTint: "rgb(214 155 66 / 0.14)",
        portraitSrc: "/images/manthara-face.jpg",
        portraitAlt:
            "Crisp 1990s cel-animated portrait of Mantharā speaking by warm oil-lamp light",
    },
    valmiki: {
        id: "valmiki",
        nameDeva: "वाल्मीकि",
        nameLatin: "Maharṣi Vālmīki",
        uvacaDeva: "वाल्मीकि उवाच",
        colorHex: "#6eb38c",
        auraHex: "#a8dfc0",
        surfaceTint: "rgb(110 179 140 / 0.14)",
        portraitSrc: "/images/valmiki-face.jpg",
        portraitAlt:
            "Crisp 1990s cel-animated portrait of Sage Vālmīki narrating the Rāmāyaṇa",
    },
};

export type RamayanaVerse = {
    id: string; // e.g. "vr:2.9.3"
    number: string; // e.g. "2.9.3"
    sarga: string; // "2.9"
    kanda: string;
    kandaDeva: string;
    speakerId: SpeakerId;
    speakerDeva: string;
    speakerLatin: string;
    addresseeLatin: string;
    speakerRoleNote: string;
    sceneSetting: string;
    devanagari: string;
    /** Daṇḍānvaya-krama (दण्डान्वयक्रम — linear Kartā → Karma → Kriyā order in Devanagari) */
    dandanvayaDeva: string;
    iast: string;
    hindi: string;
    gujarati: string;
    odia: string;
    punjabi: string;
    tamil: string;
    kannada: string;
    english: string;
    speechTextDeva: string;
    speechTextHindi: string;
    speechTextEnglish: string;
    linkedCharacterIds: string[];
};

export type SargaCharacterNode = {
    id: string;
    nameDeva: string;
    nameLatin: string;
    epithet: string;
    roleInSarga: string;
    colorHex: string;
    auraHex: string;
    position: [number, number, number];
    vibrationFreq: number;
    vibrationAmp: number;
    radius: number;
    visualNote: string;
};

export type SargaCharacterEdge = {
    id: string;
    from: string;
    to: string;
    label: string;
    labelDeva: string;
    colorHex: string;
    description: string;
};

export const SARGA_2_9_VERSES: RamayanaVerse[] = [
    {
        id: "vr:2.8.37",
        number: "2.8.37",
        sarga: "2.8",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "manthara",
        speakerDeva: "मन्थरा उवाच",
        speakerLatin: "Mantharā",
        addresseeLatin: "Queen Kaikeyī",
        speakerRoleNote:
            "Penultimate śloka of Sarga 2.8: Mantharā warns Kaikeyī that once Rāma inherits the earth, she and Bharata will face humiliation.",
        sceneSetting: "Kaikeyī's chamber · Climax of Mantharā's instigation (end of Sarga 2.8)",
        devanagari:
            "यदा हि रामः पृथिवीमवाप्स्यति प्रभूतरत्नाकरशैलपत्तनाम् ।\nतदा गमिष्यस्यशुभं पराभवं सहैव दीना भरतेन भामिनि ॥ २.८.३७ ॥",
        dandanvayaDeva:
            "भामिनि ! यदा हि रामः प्रभूतरत्नाकरशैलपत्तनां पृथिवीम् अवाप्स्यति, तदा दीना [त्वं] भरतेन सह एव अशुभं पराभवं गमिष्यसि ॥",
        iast: "yadā hi rāmaḥ pṛthivīm avāpsyati prabhūtaratnākaraśailapattanām |\ntadā gamiṣyasy aśubhaṃ parābhavaṃ sahaiva dīnā bharatena bhāmini || 2.8.37 ||",
        hindi: "हे भामिनि! जब राम समुद्रों, पर्वतों और नगरों से समृद्ध इस पृथ्वी को प्राप्त कर लेंगे, तब तुम दीन होकर भरत के साथ ही अशुभ पराभव को प्राप्त करोगी।",
        gujarati:
            "હે માનિની રાણી! જ્યારે રામ સમુદ્રો, પર્વતો અને નગરોથી ભરેલી આ પૃથ્વી પ્રાપ્ત કરી લેશે, ત્યારે તું દીન બનીને ભરત સાથે જ અપમાન અને પરાજય ભોગવીશ.",
        odia: "ହେ ଭାମିନି! ଯେବେ ରାମ ସମୁଦ୍ର, ପର୍ବତ ଓ ନଗରପୂର୍ଣ୍ଣ ଏହି ପୃଥିବୀ ପାଇବେ, ସେବେ ତୁମେ ଦୀନ ହୋଇ ଭରତଙ୍କ ସହିତ ଅଶୁଭ ପରାଭବ ପାଇବ।",
        punjabi:
            "ਹੇ ਮਾਣਮੱਤੀ ਰਾਣੀ! ਜਦੋਂ ਰਾਮ ਸਮੁੰਦਰਾਂ, ਪਹਾੜਾਂ ਤੇ ਨਗਰਾਂ ਵਾਲੀ ਇਸ ਧਰਤੀ ਨੂੰ ਪ੍ਰਾਪਤ ਕਰ ਲਵੇਗਾ, ਤਦ ਤੂੰ ਦੀਨ ਹੋ ਕੇ ਭਰਤ ਸਮੇਤ ਅਪਮਾਨ ਸਹੇਂਗੀ।",
        tamil: "அருமை ராணியே! கடல்கள், மலைகள், நகரங்கள் நிறைந்த இந்தப் பூமியை ராமன் அடையும்போது, நீ பரதனுடன் சேர்ந்து துயரமும் அவமானமும் அடைவாய்.",
        kannada:
            "ಹೇ ಮಾನಿನಿ! ಯಾವಾಗ ರಾಮನು ಸಮುದ್ರ, ಪರ್ವತ, ನಗರಗಳಿಂದ ಕೂಡಿದ ಈ ಭೂಮಿಯನ್ನು ಪಡೆಯುವನೋ, ಆಗ ನೀನು ದೀನಳಾಗಿ ಭರತನೊಡನೆ ಅವಮಾನವನ್ನು ಅನುಭವಿಸುವೆ.",
        english:
            "For when Rāma obtains this earth rich with oceans, mountains, and cities, then, O proud Queen, you shall suffer wretched humiliation together with Bharata.",
        speechTextDeva:
            "यदा हि रामः पृथिवीमवाप्स्यति प्रभूतरत्नाकरशैलपत्तनाम् । तदा गमिष्यस्यशुभं पराभवं सहैव दीना भरतेन भामिनि ॥",
        speechTextHindi:
            "हे भामिनि! जब राम समुद्रों, पर्वतों और नगरों से समृद्ध इस पृथ्वी को प्राप्त कर लेंगे, तब तुम दीन होकर भरत के साथ ही अशुभ पराभव को प्राप्त करोगी।",
        speechTextEnglish:
            "For when Rama obtains this earth rich with oceans, mountains, and cities, then, O proud Queen, you shall suffer wretched humiliation together with Bharata.",
        linkedCharacterIds: ["manthara", "kaikeyi", "rama", "bharata"],
    },
    {
        id: "vr:2.8.38",
        number: "2.8.38",
        sarga: "2.8",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "manthara",
        speakerDeva: "मन्थरा उवाच",
        speakerLatin: "Mantharā",
        addresseeLatin: "Queen Kaikeyī",
        speakerRoleNote:
            "Final śloka of Sarga 2.8, flowing directly into 2.9.1: Mantharā urges Kaikeyī to plan Bharata's kingship and Rāma's exile this very day.",
        sceneSetting: "Kaikeyī's chamber · Final words of Sarga 2.8 before Kaikeyī's resolve",
        devanagari:
            "यदा हि रामः पृथिवीमवाप्स्यति ध्रुवं प्रनष्टो भरतो भविष्यति ।\nअतो हि सञ्चिन्तय राज्यमात्मजे परस्य चैवाद्य विवासकारणम् ॥ २.८.३८ ॥",
        dandanvayaDeva:
            "यदा हि रामः पृथिवीम् अवाप्स्यति, [तदा] भरतः ध्रुवं प्रनष्टः भविष्यति; अतः हि अद्य आत्मजे राज्यं परस्य च एव विवासकारणं सञ्चिन्तय ॥",
        iast: "yadā hi rāmaḥ pṛthivīm avāpsyati dhruvaṃ pranaṣṭo bharato bhaviṣyati |\nato hi sañcintaya rājyam ātmaje parasya caivādya vivāsakāraṇam || 2.8.38 ||",
        hindi: "जब राम पृथ्वी को प्राप्त कर लेंगे, तब भरत का निश्चित रूप से विनाश हो जाएगा; अतः आज ही अपने पुत्र के लिए राज्य और प्रतिद्वन्द्वी (राम) के वनवास का उपाय सोचो।",
        gujarati:
            "જ્યારે રામ પૃથ્વીનું રાજ્ય મેળવી લેશે, ત્યારે ભરતનો ચોક્કસ નાશ થશે; માટે આજે જ તારા પુત્ર માટે રાજ્ય અને રામના વનવાસનો ઉપાય વિચાર.",
        odia: "ଯେବେ ରାମ ପୃଥିବୀ ପାଇବେ, ସେବେ ଭରତ ନିଶ୍ଚୟ ନଷ୍ଟ ହେବେ; ଅତଏବ ଆଜି ହିଁ ପୁତ୍ର ପାଇଁ ରାଜ୍ୟ ଓ ପ୍ରତିଦ୍ୱନ୍ଦ୍ୱୀଙ୍କ ବନବାସର ଉପାୟ ଚିନ୍ତା କର।",
        punjabi:
            "ਜਦੋਂ ਰਾਮ ਧਰਤੀ ਦਾ ਰਾਜ ਪ੍ਰਾਪਤ ਕਰ ਲਵੇਗਾ, ਤਦ ਭਰਤ ਨਿਸ਼ਚੇ ਹੀ ਨਸ਼ਟ ਹੋ ਜਾਵੇਗਾ; ਇਸ ਲਈ ਅੱਜ ਹੀ ਆਪਣੇ ਪੁੱਤਰ ਲਈ ਰਾਜ ਅਤੇ ਰਾਮ ਦੇ ਬਨਵਾਸ ਦਾ ਉਪਾਅ ਸੋਚ।",
        tamil: "ராமன் பூமியை அடையும்போது பரதன் நிச்சயம் அழிந்துவிடுவான்; எனவே இன்றே உன் மகனுக்கு ராஜ்யமும், ராமனுக்கு வனவாசமும் உண்டாகும் உபாயத்தைச் சிந்தி.",
        kannada:
            "ರಾಮನು ಭೂಮಿಯನ್ನು ಪಡೆದಾಗ ಭರತನು ಖಂಡಿತ ನಾಶವಾಗುವನು; ಆದ್ದರಿಂದ ಇಂದೇ ನಿನ್ನ ಮಗನಿಗೆ ರಾಜ್ಯ ಮತ್ತು ರಾಮನಿಗೆ ವನವಾಸದ ಉಪಾಯವನ್ನು ಯೋಚಿಸು.",
        english:
            "When Rāma obtains the earth, Bharata will surely be ruined. Therefore, today itself devise the means for your son to gain the throne and for your rival to be exiled.",
        speechTextDeva:
            "यदा हि रामः पृथिवीमवाप्स्यति ध्रुवं प्रनष्टो भरतो भविष्यति । अतो हि सञ्चिन्तय राज्यमात्मजे परस्य चैवाद्य विवासकारणम् ॥",
        speechTextHindi:
            "जब राम पृथ्वी को प्राप्त कर लेंगे, तब भरत का निश्चित रूप से विनाश हो जाएगा; अतः आज ही अपने पुत्र के लिए राज्य और प्रतिद्वन्द्वी राम के वनवास का उपाय सोचो।",
        speechTextEnglish:
            "When Rama obtains the earth, Bharata will surely be ruined. Therefore, today itself devise the means for your son to gain the throne and for your rival to be exiled.",
        linkedCharacterIds: ["manthara", "kaikeyi", "rama", "bharata"],
    },
    {
        id: "vr:2.9.1",
        number: "2.9.1",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "valmiki",
        speakerDeva: "वाल्मीकि उवाच",
        speakerLatin: "Vālmīki (Narrator)",
        addresseeLatin: "Listener / Reader",
        speakerRoleNote:
            "Establishes the scene: provoked by Mantharā's counsel in Sarga 2.8, Queen Kaikeyī's face blazes with sudden fury as she draws a hot sigh.",
        sceneSetting: "Kaikeyī's private chamber in Ayodhyā · Twilight before the consecration",
        devanagari: "एवमुक्ता तु कैकेयी क्रोधेन ज्वलितानना ।\nदीर्घमुष्णं च निश्वस्य मन्थरामिदमब्रवीत् ॥ २.९.१ ॥",
        dandanvayaDeva:
            "एवम् उक्ता क्रोधेन ज्वलितानना कैकेयी तु दीर्घम् उष्णं च निश्वस्य मन्थराम् इदम् अब्रवीत् ॥",
        iast: "evam uktā tu kaikeyī krodhena jvalitānanā |\ndīrgham uṣṇaṃ ca niśvasya mantharām idam abravīt || 2.9.1 ||",
        hindi: "मन्थरा के इस प्रकार कहने पर क्रोध से प्रज्वलित मुखवाली कैकेयी ने लंबी और गरम साँस खींचकर मन्थरा से ये वचन कहे।",
        gujarati:
            "મન્થરાના આવા વચનો સાંભળીને ક્રોધથી લાલચોળ મુખવાળી કૈકેયીએ લાંબો અને ગરમ નિસાસો નાખીને મન્થરાને આમ કહ્યું.",
        odia: "ମନ୍ଥରାଙ୍କ ଏହି କଥା ଶୁଣି କ୍ରୋଧରେ ଜ୍ୱଳନ୍ତ ମୁଖୀ କୈକେୟୀ ଦୀର୍ଘ ଓ ଉଷ୍ଣ ନିଶ୍ୱାସ ତ୍ୟାଗ କରି ମନ୍ଥରାଙ୍କୁ ଏହା କହିଲେ।",
        punjabi:
            "ਮੰਥਰਾ ਦੀ ਇਹ ਗੱਲ ਸੁਣ ਕੇ ਕ੍ਰੋਧ ਨਾਲ ਭਖਦੇ ਚਿਹਰੇ ਵਾਲੀ ਕੈਕੇਈ ਨੇ ਲੰਮਾ ਅਤੇ ਗਰਮ ਸਾਹ ਭਰ ਕੇ ਮੰਥਰਾ ਨੂੰ ਇਹ ਕਿਹਾ।",
        tamil: "மந்தரையின் இவ்வார்த்தைகளைக் கேட்ட கோபத்தால் சிவந்த முகமுடைய கைகேயி, நீண்ட வெப்பமான பெருமூச்சு விட்டு மந்தரையிடம் இவ்வாறு கூறினாள்.",
        kannada:
            "ಮಂಥರೆಯ ಈ ಮಾತುಗಳನ್ನು ಕೇಳಿ ಕೋಪದಿಂದ ಉರಿಯುವ ಮುಖವುಳ್ಳ ಕೈಕೇಯಿಯು ದೀರ್ಘವಾದ ಬಿಸಿ ನಿಟ್ಟುಸಿರು ಬಿಟ್ಟು ಮಂಥರೆಗೆ ಹೀಗೆ ಹೇಳಿದಳು.",
        english:
            "Thus addressed by Mantharā, Kaikeyī—her face blazing with wrath—drew a long, hot sigh and spoke these words to Mantharā.",
        speechTextDeva:
            "एवमुक्ता तु कैकेयी क्रोधेन ज्वलितानना । दीर्घमुष्णं च निश्वस्य मन्थरामिदमब्रवीत् ॥",
        speechTextHindi:
            "मन्थरा के इस प्रकार कहने पर क्रोध से प्रज्वलित मुखवाली कैकेयी ने लंबी और गरम साँस खींचकर मन्थरा से ये वचन कहे।",
        speechTextEnglish:
            "Thus addressed by Manthara, Kaikeyi, her face blazing with wrath, drew a long hot sigh and spoke these words to Manthara.",
        linkedCharacterIds: ["kaikeyi", "manthara"],
    },
    {
        id: "vr:2.9.2",
        number: "2.9.2",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "kaikeyi",
        speakerDeva: "कैकेयी उवाच",
        speakerLatin: "Queen Kaikeyī",
        addresseeLatin: "Mantharā",
        speakerRoleNote:
            "Immediately precedes 2.9.3: Kaikeyī declares her resolve to banish Rāma to the forest and consecrate Bharata as heir-apparent.",
        sceneSetting: "Kaikeyī's chamber · The fateful vow begins",
        devanagari: "अद्य राममितः क्षिप्रं वनं प्रस्थापयाम्यहम् ।\nयौवराज्ये च भरतं क्षिप्रमेवाभिषेचये ॥ २.९.२ ॥",
        dandanvayaDeva:
            "अहम् अद्य इतः रामं क्षिप्रं वनं प्रस्थापयामि, भरतं च क्षिप्रम् एव यौवराज्ये अभिषेचये ॥",
        iast: "adya rāmam itaḥ kṣipraṃ vanaṃ prasthāpayāmy aham |\nyauvarājye ca bharataṃ kṣipram evābhiṣecaye || 2.9.2 ||",
        hindi: "आज ही मैं शीघ्र राम को यहाँ से वन में भेज दूँगी और शीघ्र ही भरत का युवराज पद पर अभिषेक करवाऊँगी।",
        gujarati:
            "આજે જ હું જલદી રામને અહીંથી વનમાં મોકલી દઈશ અને ભરતનો તરત જ યુવરાજ પદે રાજ્યાભિષેક કરાવીશ.",
        odia: "ଆଜି ହିଁ ମୁଁ ଶୀଘ୍ର ରାମଙ୍କୁ ଏଠାରୁ ବନକୁ ପଠାଇବି ଏବଂ ଶୀଘ୍ର ଭରତଙ୍କୁ ଯୁବରାଜ ପଦରେ ଅଭିଷିକ୍ତ କରାଇବି।",
        punjabi:
            "ਅੱਜ ਹੀ ਮੈਂ ਛੇਤੀ ਰਾਮ ਨੂੰ ਇੱਥੋਂ ਜੰਗਲ ਭੇਜ ਦੇਵਾਂਗੀ ਅਤੇ ਛੇਤੀ ਹੀ ਭਰਤ ਦਾ ਯੁਵਰਾਜ ਵਜੋਂ ਰਾਜ-ਤਿਲਕ ਕਰਵਾਵਾਂਗੀ।",
        tamil: "இன்றே நான் விரைவில் ராமனை இங்கிருந்து காட்டிற்கு அனுப்பி, பரதனுக்கு இளவரசுப் பட்டம் சூட்டுவேன்.",
        kannada:
            "ಇಂದೇ ನಾನು ಬೇಗನೆ ರಾಮನನ್ನು ಇಲ್ಲಿಂದ ಕಾಡಿಗೆ ಕಳುಹಿಸುತ್ತೇನೆ ಮತ್ತು ಭರತನಿಗೆ ಯುವರಾಜ ಪಟ್ಟಾಭಿಷೇಕ ಮಾಡಿಸುತ್ತೇನೆ.",
        english:
            "This very day I shall swiftly dispatch Rāma from here into the forest, and swiftly have Bharata consecrated as crown prince.",
        speechTextDeva:
            "अद्य राममितः क्षिप्रं वनं प्रस्थापयाम्यहम् । यौवराज्ये च भरतं क्षिप्रमेवाभिषेचये ॥",
        speechTextHindi:
            "आज ही मैं शीघ्र राम को यहाँ से वन में भेज दूँगी और शीघ्र ही भरत का युवराज पद पर अभिषेक करवाऊँगी।",
        speechTextEnglish:
            "This very day I shall swiftly dispatch Rama from here into the forest, and swiftly have Bharata consecrated as crown prince.",
        linkedCharacterIds: ["kaikeyi", "rama", "bharata", "manthara"],
    },
    {
        id: "vr:2.9.3",
        number: "2.9.3",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "kaikeyi",
        speakerDeva: "कैकेयी उवाच",
        speakerLatin: "Queen Kaikeyī",
        addresseeLatin: "Mantharā",
        speakerRoleNote:
            "Spoken by Queen Kaikeyī to Mantharā — established directly by śloka 2.9.1 ('kaikeyī... mantharām idam abravīt') and confirmed by 2.9.4 ('evam uktā tu sā devyā mantharā').",
        sceneSetting: "Ayodhyā Palace Chamber · Dusk before Rāma's Consecration",
        devanagari: "इदं त्विदानीं सम्पश्ये केनोपायेन मन्थरे ।\nभरतः प्राप्नुयाद्राज्यं न तु रामः कथञ्चन ॥ २.९.३ ॥",
        dandanvayaDeva:
            "मन्थरे ! इदानीं तु केन उपायेन भरतः राज्यं प्राप्नुयात्, रामः तु कथञ्चन न [प्राप्नुयात्] — इदं सम्पश्ये ॥",
        iast: "idaṃ tvidānīṃ sampaśye kenopāyena manthare |\nbharataḥ prāpnuyādrājyaṃ na tu rāmaḥ kathañcana || 2.9.3 ||",
        hindi: "हे मन्थरे! इस समय मैं यही विचार कर रही हूँ कि किस उपाय से भरत को राज्य प्राप्त हो जाए और किसी भी प्रकार से राम को न मिले।",
        gujarati:
            "હે મન્થરા! અત્યારે હું એ જ વિચારી રહી છું કે કયા ઉપાયથી ભરતને રાજ્ય મળે અને કોઈ પણ રીતે રામને ન મળે.",
        odia: "ହେ ମନ୍ଥରେ! ବର୍ତ୍ତମାନ ମୁଁ ଏହା ହିଁ ଭାବୁଛି ଯେ କେଉଁ ଉପାୟରେ ଭରତ ରାଜ୍ୟ ପାଇବେ ଏବଂ କୌଣସି ପ୍ରକାରେ ରାମ ନ ପାଇବେ।",
        punjabi:
            "ਹੇ ਮੰਥਰਾ! ਇਸ ਵੇਲੇ ਮੈਂ ਇਹੀ ਸੋਚ ਰਹੀ ਹਾਂ ਕਿ ਕਿਸ ਉਪਾਅ ਨਾਲ ਭਰਤ ਨੂੰ ਰਾਜ ਮਿਲੇ ਅਤੇ ਕਿਸੇ ਵੀ ਤਰ੍ਹਾਂ ਰਾਮ ਨੂੰ ਨਾ ਮਿਲੇ।",
        tamil: "மந்தரையே! இப்போது எந்த உபாயத்தால் பரதன் ராஜ்யத்தைப் பெறுவான், எந்த வகையிலும் ராமனுக்குக் கிடைக்காது என்பதையே நான் சிந்திக்கிறேன்.",
        kannada:
            "ಹೇ ಮಂಥರೆಯೇ! ಈಗ ಯಾವ ಉಪಾಯದಿಂದ ಭರತನಿಗೆ ರಾಜ್ಯ ದೊರೆಯಬಹುದು ಮತ್ತು ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ರಾಮನಿಗೆ ಸಿಗದಿರಲಿ ಎಂದು ನಾನು ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ.",
        english:
            "Now I am pondering, O Mantharā, by what means Bharata may obtain the kingdom—and not Rāma, under any circumstances.",
        speechTextDeva:
            "इदं त्विदानीं सम्पश्ये केनोपायेन मन्थरे । भरतः प्राप्नुयाद्राज्यं न तु रामः कथञ्चन ॥",
        speechTextHindi:
            "हे मन्थरे! इस समय मैं यही विचार कर रही हूँ कि किस उपाय से भरत को राज्य प्राप्त हो जाए और किसी भी प्रकार से राम को न मिले।",
        speechTextEnglish:
            "Now I am pondering, O Manthara, by what means Bharata may obtain the kingdom, and not Rama under any circumstances.",
        linkedCharacterIds: ["kaikeyi", "manthara", "bharata", "rama", "dasharatha"],
    },
    {
        id: "vr:2.9.4",
        number: "2.9.4",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "valmiki",
        speakerDeva: "वाल्मीकि उवाच",
        speakerLatin: "Vālmīki (Narrator)",
        addresseeLatin: "Listener / Reader",
        speakerRoleNote:
            "Confirms Kaikeyī was the speaker of 2.9.3 ('evam uktā tu sā devyā' — thus addressed by the Queen) and introduces Mantharā's scheme of the two boons.",
        sceneSetting: "Kaikeyī's chamber · Mantharā turns to the two ancient boons",
        devanagari: "एवमुक्ता तु सा देव्या मन्थरा पापदर्शिनी ।\nरामार्थमुपहिंसन्ती कैकेयीमिदमब्रवीत् ॥ २.९.४ ॥",
        dandanvayaDeva:
            "देव्या एवम् उक्ता सा पापदर्शिनी मन्थरा तु रामार्थम् उपहिंसन्ती कैकेयीम् इदम् अब्रवीत् ॥",
        iast: "evam uktā tu sā devyā mantharā pāpadarśinī |\nrāmārtham upahiṃsantī kaikeyīm idam abravīt || 2.9.4 ||",
        hindi: "रानी कैकेयी के इस प्रकार कहने पर पापदर्शिनी मन्थरा, राम के हित का नाश करने की इच्छा से, कैकेयी से बोली।",
        gujarati:
            "રાણી કૈકેયીએ આમ કહેતાં પાપી બુદ્ધિવાળી મન્થરા, રામનું અહિત કરવાની ઈચ્છાથી, કૈકેયીને આમ બોલી.",
        odia: "ରାଣୀ କୈକେୟୀଙ୍କ ଏହି କଥା ଶୁଣି ପାପଦର୍ଶିନୀ ମନ୍ଥରା, ରାମଙ୍କ ହିତ ନାଶ କରିବା ଇଚ୍ଛାରେ, କୈକେୟୀଙ୍କୁ ଏହା କହିଲେ।",
        punjabi:
            "ਰਾਣੀ ਕੈਕੇਈ ਦੇ ਇਸ ਤਰ੍ਹਾਂ ਕਹਿਣ ਤੇ ਪਾਪ-ਬੁੱਧੀ ਮੰਥਰਾ ਨੇ ਰਾਮ ਦਾ ਬੁਰਾ ਕਰਨ ਦੀ ਇੱਛਾ ਨਾਲ ਕੈਕੇਈ ਨੂੰ ਇਹ ਕਿਹਾ।",
        tamil: "ராணி கைகேயி இவ்வாறு கூறியதும், தீய எண்ணம் கொண்ட மந்தரை ராமனின் நலனைக் கெடுக்க விரும்பி கைகேயியிடம் இவ்வாறு பேசினாள்.",
        kannada:
            "ರಾಣಿ ಕೈಕೇಯಿಯು ಹೀಗೆ ಹೇಳಿದಾಗ ಪಾಪಬುದ್ಧಿಯ ಮಂಥರೆಯು ರಾಮನ ಹಿತವನ್ನು ಕೆಡಿಸುವ ಉದ್ದೇಶದಿಂದ ಕೈಕೇಯಿಗೆ ಹೀಗೆ ಹೇಳಿದಳು.",
        english:
            "Thus addressed by the Queen, that wicked-minded Mantharā, intent on destroying Rāma's welfare, spoke these words to Kaikeyī.",
        speechTextDeva:
            "एवमुक्ता तु सा देव्या मन्थरा पापदर्शिनी । रामार्थमुपहिंसन्ती कैकेयीमिदमब्रवीत् ॥",
        speechTextHindi:
            "रानी कैकेयी के इस प्रकार कहने पर पापदर्शिनी मन्थरा, राम के हित का नाश करने की इच्छा से, कैकेयी से बोली।",
        speechTextEnglish:
            "Thus addressed by the Queen, that wicked-minded Manthara, intent on destroying Rama's welfare, spoke these words to Kaikeyi.",
        linkedCharacterIds: ["manthara", "kaikeyi", "rama"],
    },
    {
        id: "vr:2.9.5",
        number: "2.9.5",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "manthara",
        speakerDeva: "मन्थरा उवाच",
        speakerLatin: "Mantharā",
        addresseeLatin: "Queen Kaikeyī",
        speakerRoleNote:
            "Mantharā reminds Kaikeyī of the two boons granted by King Daśaratha during the Devasura war — setting the pivotal turn of the Ayodhyākāṇḍa.",
        sceneSetting: "Kaikeyī's chamber · The stratagem of the Krodhāgāra",
        devanagari: "हन्त ते कथयिष्यामि शृणु मे भामिनि प्रियम् ।\nयथा ते भरतो राज्यं पुत्रः प्राप्स्यति केवलम् ॥ २.९.५ ॥",
        dandanvayaDeva:
            "भामिनि ! हन्त, ते पुत्रः भरतः यथा केवलं राज्यं प्राप्स्यति, तत् प्रियं ते कथयिष्यामि, मे शृणु ॥",
        iast: "hanta te kathayiṣyāmi śṛṇu me bhāmini priyam |\nyathā te bharato rājyaṃ putraḥ prāpsyati kevalam || 2.9.5 ||",
        hindi: "हे भामिनि! सुनिए, मैं आपको वह प्रिय उपाय बताती हूँ जिससे आपका पुत्र भरत ही केवल इस राज्य को प्राप्त करेगा।",
        gujarati:
            "હે માનિની રાણી! સાંભળો, હું તમને એવો પ્રિય ઉપાય કહું છું કે જેનાથી તમારા પુત્ર ભરતને જ આખું રાજ્ય મળશે.",
        odia: "ହେ ଭାମିନି! ଶୁଣନ୍ତୁ, ମୁଁ ଆପଣଙ୍କୁ ସେହି ପ୍ରିୟ ଉପାୟ କହୁଛି, ଯାହାଦ୍ୱାରା ଆପଣଙ୍କ ପୁତ୍ର ଭରତ ହିଁ କେବଳ ରାଜ୍ୟ ପାଇବେ।",
        punjabi:
            "ਹੇ ਮਾਣਮੱਤੀ ਰਾਣੀ! ਸੁਣੋ, ਮੈਂ ਤੁਹਾਨੂੰ ਉਹ ਪਿਆਰਾ ਉਪਾਅ ਦੱਸਦੀ ਹਾਂ ਜਿਸ ਨਾਲ ਤੁਹਾਡਾ ਪੁੱਤਰ ਭਰਤ ਹੀ ਇਕੱਲਾ ਇਹ ਰਾਜ ਪ੍ਰਾਪਤ ਕਰੇਗਾ।",
        tamil: "அருமை ராணியே! கேளுங்கள், உங்கள் மகன் பரதன் மட்டுமே இந்த ராஜ்யத்தைப் பெறும் இனிய உபாயத்தை உங்களுக்குச் சொல்கிறேன்.",
        kannada:
            "ಹೇ ಮಾನಿನಿ ರಾಣಿಯೇ! ಕೇಳು, ನಿನ್ನ ಮಗನಾದ ಭರತನೊಬ್ಬನಿಗೇ ಈ ರಾಜ್ಯವು ದೊರೆಯುವಂತಹ ಪ್ರಿಯವಾದ ಉಪಾಯವನ್ನು ನಿನಗೆ ಹೇಳುತ್ತೇನೆ.",
        english:
            "Listen well, O proud Queen! I shall tell you the welcome stratagem by which your son Bharata alone shall obtain the kingdom.",
        speechTextDeva:
            "हन्त ते कथयिष्यामि शृणु मे भामिनि प्रियम् । यथा ते भरतो राज्यं पुत्रः प्राप्स्यति केवलम् ॥",
        speechTextHindi:
            "हे भामिनि! सुनिए, मैं आपको वह प्रिय उपाय बताती हूँ जिससे आपका पुत्र भरत ही केवल इस राज्य को प्राप्त करेगा।",
        speechTextEnglish:
            "Listen well, O proud Queen! I shall tell you the welcome stratagem by which your son Bharata alone shall obtain the kingdom.",
        linkedCharacterIds: ["manthara", "kaikeyi", "bharata", "dasharatha"],
    },
    {
        id: "vr:2.9.6",
        number: "2.9.6",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "manthara",
        speakerDeva: "मन्थरा उवाच",
        speakerLatin: "Mantharā",
        addresseeLatin: "Queen Kaikeyī",
        speakerRoleNote:
            "Mantharā probes Kaikeyī's memory of the two boons pledged by King Daśaratha on the battlefield against Śambara.",
        sceneSetting: "Kaikeyī's chamber · Awakening the memory of the two boons",
        devanagari: "किं न स्मरसि कैकेयि स्मरन्ती वा निगूहसे ।\nयदुच्यमानमात्मार्थं मत्तस्त्वं श्रोतुमिच्छसि ॥ २.९.६ ॥",
        dandanvayaDeva:
            "कैकेयि ! यत् आत्मार्थं मत्तः उच्यमानं त्वं श्रोतुम् इच्छसि, तत् किं न स्मरसि, स्मरन्ती वा निगूहसे ?",
        iast: "kiṃ na smarasi kaikeyi smarantī vā nigūhase |\nyad ucyamānam ātmārthaṃ mattas tvaṃ śrotum icchasi || 2.9.6 ||",
        hindi: "हे कैकेयि! क्या तुम्हें स्मरण नहीं है, अथवा स्मरण होते हुए भी तुम छिपा रही हो, जो अपने हित की बात मेरे मुख से सुनना चाहती हो?",
        gujarati:
            "હે કૈકેયી! શું તને યાદ નથી, કે પછી યાદ હોવા છતાં તું છુપાવે છે, જે પોતાના હિતની વાત તું મારા મુખેથી સાંભળવા ઈચ્છે છે?",
        odia: "ହେ କୈକେୟୀ! ତୁମର କି ମନେ ନାହିଁ, ନା ମନେ ଥାଇ ମଧ୍ୟ ଲୁଚାଉଛ, ଯେ ନିଜ ହିତର କଥା ମୋ ମୁଖରୁ ଶୁଣିବାକୁ ଚାହୁଁଛ?",
        punjabi:
            "ਹੇ ਕੈਕੇਈ! ਕੀ ਤੈਨੂੰ ਯਾਦ ਨਹੀਂ, ਜਾਂ ਯਾਦ ਹੁੰਦਿਆਂ ਵੀ ਤੂੰ ਲੁਕਾ ਰਹੀ ਹੈਂ, ਜੋ ਆਪਣੇ ਭਲੇ ਦੀ ਗੱਲ ਮੇਰੇ ਕੋਲੋਂ ਸੁਣਨਾ ਚਾਹੁੰਦੀ ਹੈਂ?",
        tamil: "கைகேயி! உனக்கு நினைவில்லையா, அல்லது நினைவிருந்தும் மறைக்கிறாயா? உன் நன்மைக்கான விஷயத்தை என்னிடமிருந்து கேட்க விரும்புகிறாய்!",
        kannada:
            "ಹೇ ಕೈಕೇಯಿ! ನಿನಗೆ ನೆನಪಿಲ್ಲವೇ, ಅಥವಾ ನೆನಪಿದ್ದರೂ ಮರೆಮಾಚುತ್ತಿದ್ದೀಯಾ? ನಿನ್ನ ಹಿತದ ಮಾತನ್ನು ನನ್ನಿಂದ ಕೇಳಲು ಬಯಸುತ್ತಿದ್ದೀಯೆ!",
        english:
            "Do you not remember, O Kaikeyī—or remembering, do you conceal it—that which serves your own interest and which you wish to hear from me?",
        speechTextDeva:
            "किं न स्मरसि कैकेयि स्मरन्ती वा निगूहसे । यदुच्यमानमात्मार्थं मत्तस्त्वं श्रोतुमिच्छसि ॥",
        speechTextHindi:
            "हे कैकेयि! क्या तुम्हें स्मरण नहीं है, अथवा स्मरण होते हुए भी तुम छिपा रही हो, जो अपने हित की बात मेरे मुख से सुनना चाहती हो?",
        speechTextEnglish:
            "Do you not remember, O Kaikeyi, or remembering do you conceal it, that which serves your own interest and which you wish to hear from me?",
        linkedCharacterIds: ["manthara", "kaikeyi", "dasharatha"],
    },
    {
        id: "vr:2.9.7",
        number: "2.9.7",
        sarga: "2.9",
        kanda: "Ayodhyākāṇḍa",
        kandaDeva: "अयोध्याकाण्ड",
        speakerId: "manthara",
        speakerDeva: "मन्थरा उवाच",
        speakerLatin: "Mantharā",
        addresseeLatin: "Queen Kaikeyī",
        speakerRoleNote:
            "Mantharā prepares to recount the Dandaka-Devasura war episode and Daśaratha's two unredeemed boons.",
        sceneSetting: "Kaikeyī's chamber · Prelude to the boon narrative",
        devanagari: "मयोच्यमानं यदि ते श्रोतुं छन्दो विलासिनि ।\nश्रूयतामभिधास्यामि श्रुत्वा चापि विमृश्यताम् ॥ २.९.७ ॥",
        dandanvayaDeva:
            "विलासिनि ! यदि मया उच्यमानं श्रोतुं ते छन्दः [अस्ति], [तर्हि] श्रूयताम्, अभिधास्यामि; श्रुत्वा च अपि विमृश्यताम् ॥",
        iast: "mayocyamānaṃ yadi te śrotuṃ chando vilāsini |\nśrūyatām abhidhāsyāmi śrutvā cāpi vimṛśyatām || 2.9.7 ||",
        hindi: "हे विलासिनि! यदि मेरे द्वारा कही जाने वाली बात सुनने की तुम्हारी इच्छा हो, तो सुनो, मैं कहती हूँ; और सुनकर उस पर भली-भाँति विचार करो।",
        gujarati:
            "હે સુંદર રાણી! જો મારા દ્વારા કહેવાતી વાત સાંભળવાની તારી ઈચ્છા હોય, તો સાંભળ — હું કહું છું; અને સાંભળીને તેના પર સારી રીતે વિચાર કર.",
        odia: "ହେ ବିଳାସିନି! ଯଦି ମୋ ଦ୍ୱାରା କୁହାଯାଉଥିବା କଥା ଶୁଣିବାକୁ ତୁମର ଇଚ୍ଛା ଅଛି, ତେବେ ଶୁଣ — ମୁଁ କହୁଛି; ଏବଂ ଶୁଣି ଭଲଭାବେ ବିଚାର କର।",
        punjabi:
            "ਹੇ ਸੁੰਦਰ ਰਾਣੀ! ਜੇ ਮੇਰੇ ਵੱਲੋਂ ਕਹੀ ਜਾਣ ਵਾਲੀ ਗੱਲ ਸੁਣਨ ਦੀ ਤੇਰੀ ਇੱਛਾ ਹੈ, ਤਾਂ ਸੁਣ — ਮੈਂ ਦੱਸਦੀ ਹਾਂ; ਅਤੇ ਸੁਣ ਕੇ ਉਸ ਤੇ ਚੰਗੀ ਤਰ੍ਹਾਂ ਵਿਚਾਰ ਕਰ।",
        tamil: "அழகிய ராணியே! நான் சொல்லும் விஷயத்தைக் கேட்க உனக்கு விருப்பமிருந்தால், கேள் — சொல்கிறேன்; கேட்ட பிறகு நன்றாகச் சிந்தித்துப் பார்.",
        kannada:
            "ಹೇ ಸುಂದರ ರಾಣಿಯೇ! ನಾನು ಹೇಳುವ ಮಾತನ್ನು ಕೇಳಲು ನಿನಗೆ ಇಚ್ಛೆಯಿದ್ದರೆ ಕೇಳು — ಹೇಳುತ್ತೇನೆ; ಕೇಳಿದ ಮೇಲೆ ಚೆನ್ನಾಗಿ ಆಲೋಚಿಸು.",
        english:
            "O graceful Queen, if you desire to hear it spoken by me, then listen—I shall tell you, and having heard it, reflect well upon it.",
        speechTextDeva:
            "मयोच्यमानं यदि ते श्रोतुं छन्दो विलासिनि । श्रूयतामभिधास्यामि श्रुत्वा चापि विमृश्यताम् ॥",
        speechTextHindi:
            "हे विलासिनि! यदि मेरे द्वारा कही जाने वाली बात सुनने की तुम्हारी इच्छा हो, तो सुनो, मैं कहती हूँ; और सुनकर उस पर भली-भाँति विचार करो।",
        speechTextEnglish:
            "O graceful Queen, if you desire to hear it spoken by me, then listen, I shall tell you, and having heard it, reflect well upon it.",
        linkedCharacterIds: ["manthara", "kaikeyi", "dasharatha"],
    },
];

export const SARGA_2_9_CHARACTERS: SargaCharacterNode[] = [
    {
        id: "rama",
        nameDeva: "श्रीराम",
        nameLatin: "Rāma",
        epithet: "मेघश्याम · Megha-śyāma",
        roleInSarga:
            "The serene crown prince awaiting consecration in Ayodhyā—unaware of the chamber conspiracy aimed at sending him into fourteen years of exile.",
        colorHex: "#5f82c4",
        auraHex: "#8fb3f2",
        position: [-2.35, 0.55, 0.4],
        vibrationFreq: 1.35,
        vibrationAmp: 0.08,
        radius: 0.52,
        visualNote:
            "Megha-śyāma complexion: rain-filled monsoon cloud with a deep bluish hue and dusky serene radiance.",
    },
    {
        id: "kaikeyi",
        nameDeva: "कैकेयी",
        nameLatin: "Kaikeyī",
        epithet: "वक्त्री · Speaker of 2.9.3",
        roleInSarga:
            "Queen of Ayodhyā and speaker of śloka 2.9.3; her affection for Rāma is momentarily eclipsed by fear and ambition as she asks Mantharā for a stratagem.",
        colorHex: "#e05d4b",
        auraHex: "#f6a980",
        position: [0.15, 0.85, 0.65],
        vibrationFreq: 2.35,
        vibrationAmp: 0.11,
        radius: 0.46,
        visualNote: "Blazing crimson-gold resonance — the active speaker of śloka 2.9.3.",
    },
    {
        id: "manthara",
        nameDeva: "मन्थरा",
        nameLatin: "Mantharā",
        epithet: "पापदर्शिनी · Catalyst",
        roleInSarga:
            "Kaikeyī's lifelong attendant; addressed directly in 2.9.3 ('manthare') and recalls Daśaratha's two ancient boons from the battle against Śambara.",
        colorHex: "#d69b42",
        auraHex: "#f2cc80",
        position: [2.25, 0.3, -0.35],
        vibrationFreq: 3.1,
        vibrationAmp: 0.12,
        radius: 0.38,
        visualNote: "High-frequency amber-ochre flicker mirroring the chamber oil lamp.",
    },
    {
        id: "bharata",
        nameDeva: "भरत",
        nameLatin: "Bharata",
        epithet: "कैकेयीसुतः · Absent Heir",
        roleInSarga:
            "Named in 2.9.3 ('bharataḥ prāpnuyādrājyaṃ') as the intended recipient of the throne, though he is away in Kekaya and completely innocent of the plot.",
        colorHex: "#d4b26e",
        auraHex: "#f2dc9f",
        position: [-0.85, -1.25, -0.5],
        vibrationFreq: 1.6,
        vibrationAmp: 0.07,
        radius: 0.42,
        visualNote: "Warm antique gold — steadfast dharma invoked without his consent.",
    },
    {
        id: "dasharatha",
        nameDeva: "दशरथ",
        nameLatin: "Daśaratha",
        epithet: "सत्यप्रतिज्ञ · Boon-Bound King",
        roleInSarga:
            "King of Kośala, whose two past boons to Kaikeyī become the lever by which the entire Ayodhyākāṇḍa turns.",
        colorHex: "#9b896a",
        auraHex: "#cbb998",
        position: [1.35, -1.2, 0.45],
        vibrationFreq: 1.15,
        vibrationAmp: 0.06,
        radius: 0.4,
        visualNote: "Deep bronze-ivory — bound by solemn royal promise.",
    },
];

export const SARGA_2_9_EDGES: SargaCharacterEdge[] = [
    {
        id: "kaikeyi-manthara",
        from: "kaikeyi",
        to: "manthara",
        label: "addresses in 2.9.3",
        labelDeva: "सम्बोधनम्",
        colorHex: "#e8a86b",
        description: "Kaikeyī directly asks Mantharā ('kenopāyena manthare') for a plan.",
    },
    {
        id: "kaikeyi-bharata",
        from: "kaikeyi",
        to: "bharata",
        label: "seeks crown for",
        labelDeva: "राज्याभिलाषा",
        colorHex: "#dec48a",
        description: "Kaikeyī desires that Bharata alone obtain the kingdom of Ayodhyā.",
    },
    {
        id: "kaikeyi-rama",
        from: "kaikeyi",
        to: "rama",
        label: "bars from throne",
        labelDeva: "वनवाससंकल्पः",
        colorHex: "#7fa4e8",
        description: "'na tu rāmaḥ kathañcana' — resolves that Rāma must not be consecrated.",
    },
    {
        id: "manthara-dasharatha",
        from: "manthara",
        to: "dasharatha",
        label: "recalls two boons",
        labelDeva: "वरद्वयस्मरणम्",
        colorHex: "#d69b42",
        description: "Mantharā reminds Kaikeyī of Daśaratha's two unredeemed boons.",
    },
    {
        id: "rama-bharata",
        from: "rama",
        to: "bharata",
        label: "brotherly dharma",
        labelDeva: "भ्रातृस्नेहः",
        colorHex: "#8fb3f2",
        description: "Deep mutual devotion between Rāma and Bharata, untouched by palace intrigue.",
    },
    {
        id: "dasharatha-rama",
        from: "dasharatha",
        to: "rama",
        label: "prepared consecration",
        labelDeva: "यौवराज्याभिषेकः",
        colorHex: "#bfa77a",
        description: "Daśaratha has readied Ayodhyā to crown Rāma at dawn.",
    },
];

export const NANO_BANANA_SCENE_PROMPT = `Hand-painted 1992–1993 Indo-Japanese theatrical cel-animation still in the classic style of Yugo Sako's "Ramayana: The Legend of Prince Rama", warm hand-painted gouache backgrounds, crisp traditional ink linework, dramatic twilight chiaroscuro lighting, rich carved sandstone architecture of ancient Ayodhya, faithful to Valmiki Ramayana Ayodhyakanda Sarga 2.9 (shlokas 1–5):

In a split-depth palace composition at dusk before the consecration: on the right in warm flickering brass dipa (oil-lamp) shadows, Queen Kaikeyi in deep crimson and gold silk leans with fierce, blazing resolve toward the hunched, sharp-eyed maidservant Manthara as she asks by what stratagem Bharata may gain the throne and not Rama ("idam tvidanim sampashye kenopayena manthare"). Visible through an ornate carved sandstone archway on the left, bathed in soft twilight mist and festive golden consecration lamps of Ayodhya, Prince Rama stands in tranquil royal grace—his skin tone unmistakably megha-shyama, like a deep rain-filled monsoon cloud with a luminous bluish hue and dusky ethereal fragrance/aura, dressed in classical royal yellow silk dhoti and subtle gold ornaments, calm and compassionate, unaware of the turning of fate within. 16:9 cinematic frame, authentic late-1990s anime film grain, no text.`;
