
/* =========================================================
   FARMDIRECT 2.0 — KISAAN VAANI VOICE ENGINE
   Languages: Telugu, English, Hindi, Tamil, Kannada, Malayalam
   Browser speech engine + guided farmer-service responses.
   No external AI API is claimed or required by this file.
========================================================= */
(() => {
  "use strict";

  if (window.__FARMDIRECT_VOICE_READY__) return;
  window.__FARMDIRECT_VOICE_READY__ = true;

  const LANGS = {
    te: { label: "తెలుగు", locale: "te-IN",
      greeting: "నమస్కారం! మీకు ఏ సహాయం కావాలి?",
      placeholder: "మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...",
      listen: "మాట్లాడండి", stop: "ఆపండి", ask: "ప్రశ్న అడగండి",
      listening: "మీ మాట వింటున్నాను…",
      ready: "మాట్లాడటానికి మైక్ బటన్ నొక్కండి.",
      unsupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు లేదు. ప్రశ్న టైప్ చేయండి.",
      empty: "దయచేసి ముందుగా ప్రశ్న అడగండి.",
      error: "మీ మాట స్పష్టంగా వినిపించలేదు. మళ్లీ ప్రయత్నించండి.",
      answers: {
        market: "మార్కెట్ ధరల కోసం మండీ ఇంటెలిజెన్స్ విభాగాన్ని తెరవండి. ప్రస్తుతం చూపించే ధరలు నమూనా సమాచారం మాత్రమే. అమ్మకానికి ముందు అధికారిక మార్కెట్ ధరను నిర్ధారించండి.",
        weather: "వాతావరణ సమాచారం కోసం వెదర్ ఇంటెలిజెన్స్ విభాగాన్ని తెరవండి. మీ ప్రాంతం కోసం లొకేషన్ అనుమతి ఇవ్వండి. అత్యవసర హెచ్చరికలను అధికారిక వాతావరణ శాఖలో నిర్ధారించండి.",
        schemes: "ప్రభుత్వ పథకాల కోసం స్కీమ్ నావిగేటర్ విభాగాన్ని తెరవండి. అర్హత, దరఖాస్తు తేదీలు, సబ్సిడీ వివరాలను అధికారిక ప్రభుత్వ పోర్టల్‌లో నిర్ధారించండి.",
        crop: "పంట సమస్య కోసం క్రాప్ డాక్టర్ విభాగంలో స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి. ఈ నమూనాలో ధృవీకరించిన ఏఐ వ్యాధి నిర్ధారణ లేదు. మందులు వాడే ముందు వ్యవసాయ అధికారిని సంప్రదించండి.",
        booking: "స్లాట్ బుకింగ్ విభాగంలో వివరాలు నమోదు చేయండి. ఇది ప్రస్తుతానికి డెమో బుకింగ్ మాత్రమే; అధికారిక కొనుగోలు రిజర్వేషన్ కాదు.",
        help: "పంట ధరలు, వాతావరణం, ప్రభుత్వ పథకాలు, పంట సమస్యలు లేదా స్లాట్ బుకింగ్ గురించి అడగండి."
      }
    },
    en: { label: "English", locale: "en-IN",
      greeting: "Hello! How can I help you today?",
      placeholder: "Type your question here...",
      listen: "Speak", stop: "Stop", ask: "Ask question",
      listening: "Listening…", ready: "Press the microphone and speak.",
      unsupported: "Speech recognition is unavailable in this browser. Please type your question.",
      empty: "Please enter a question first.",
      error: "I couldn't hear that clearly. Please try again.",
      answers: {
        market: "Open Mandi Intelligence for market information. Prices currently shown are illustrative sample data, not live mandi prices. Verify the latest official market rate before selling.",
        weather: "Open Weather Intelligence and allow location access for local forecasts. Confirm severe weather warnings with the official weather department.",
        schemes: "Open Government Schemes to explore programme information. Verify eligibility, deadlines and subsidy details on the official government portal.",
        crop: "Open Crop Doctor and upload a clear crop photo. A validated AI disease diagnosis model is not connected in this prototype. Consult an agriculture expert before applying pesticides.",
        booking: "Open Slot Booking to enter a demonstration booking. This is not an official procurement reservation.",
        help: "You can ask about market prices, weather, government schemes, crop problems or procurement booking."
      }
    },
    hi: { label: "हिन्दी", locale: "hi-IN",
      greeting: "नमस्ते! मैं आपकी कैसे मदद कर सकता हूँ?",
      placeholder: "अपना सवाल यहाँ लिखें...",
      listen: "बोलें", stop: "रोकें", ask: "सवाल पूछें",
      listening: "आपकी बात सुन रहा हूँ…", ready: "माइक दबाकर बोलें।",
      unsupported: "इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। सवाल लिखें।",
      empty: "कृपया पहले अपना सवाल लिखें।",
      error: "मैं आपकी बात साफ़ नहीं सुन पाया। फिर कोशिश करें।",
      answers: {
        market: "मंडी की जानकारी के लिए मंडी इंटेलिजेंस खोलें। अभी दिखाई गई कीमतें नमूना डेटा हैं, लाइव मंडी भाव नहीं। बेचने से पहले आधिकारिक भाव जाँचें।",
        weather: "स्थानीय मौसम के लिए वेदर इंटेलिजेंस खोलें और लोकेशन की अनुमति दें। गंभीर चेतावनियाँ आधिकारिक मौसम विभाग से जाँचें।",
        schemes: "सरकारी योजनाओं की जानकारी के लिए स्कीम नेविगेटर खोलें। पात्रता और अंतिम तारीख आधिकारिक पोर्टल पर जाँचें।",
        crop: "क्रॉप डॉक्टर में फसल की साफ़ तस्वीर डालें। इस प्रोटोटाइप में सत्यापित AI रोग पहचान उपलब्ध नहीं है। दवा से पहले कृषि विशेषज्ञ से सलाह लें।",
        booking: "स्लॉट बुकिंग में जानकारी भरें। यह केवल डेमो बुकिंग है, आधिकारिक खरीद आरक्षण नहीं।",
        help: "आप मंडी भाव, मौसम, सरकारी योजनाओं, फसल की समस्या या बुकिंग के बारे में पूछ सकते हैं।"
      }
    },
    ta: { label: "தமிழ்", locale: "ta-IN",
      greeting: "வணக்கம்! உங்களுக்கு நான் எப்படி உதவலாம்?",
      placeholder: "உங்கள் கேள்வியை இங்கே எழுதுங்கள்...",
      listen: "பேசுங்கள்", stop: "நிறுத்து", ask: "கேள்வி கேளுங்கள்",
      listening: "உங்கள் குரலைக் கேட்கிறேன்…", ready: "மைக்ரோஃபோனை அழுத்திப் பேசுங்கள்.",
      unsupported: "இந்த உலாவியில் குரல் அறிதல் இல்லை. கேள்வியைத் தட்டச்சு செய்யுங்கள்.",
      empty: "முதலில் உங்கள் கேள்வியை உள்ளிடுங்கள்.",
      error: "தெளிவாகக் கேட்கவில்லை. மீண்டும் முயற்சிக்கவும்.",
      answers: {
        market: "சந்தை விலைகளுக்கு மண்டி இன்டெலிஜென்ஸ் பகுதியைத் திறக்கவும். தற்போது காட்டப்படும் விலைகள் மாதிரி தரவு மட்டுமே; நேரடி விலைகள் அல்ல.",
        weather: "உள்ளூர் வானிலைக்கு வெதர் இன்டெலிஜென்ஸ் பகுதியைத் திறந்து இருப்பிட அனுமதி வழங்கவும். அவசர எச்சரிக்கைகளை அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்.",
        schemes: "அரசுத் திட்டங்களுக்கு ஸ்கீம் நேவிகேட்டரைத் திறக்கவும். தகுதி மற்றும் கடைசி தேதியை அதிகாரப்பூர்வ இணையதளத்தில் சரிபார்க்கவும்.",
        crop: "பயிர் மருத்துவர் பகுதியில் தெளிவான புகைப்படத்தைப் பதிவேற்றவும். இந்த மாதிரியில் சரிபார்க்கப்பட்ட AI நோய் கண்டறிதல் இல்லை. மருந்து பயன்படுத்துவதற்கு முன் வேளாண் நிபுணரை அணுகவும்.",
        booking: "ஸ்லாட் முன்பதிவு பகுதியில் விவரங்களை உள்ளிடவும். இது மாதிரி முன்பதிவு மட்டுமே; அதிகாரப்பூர்வ கொள்முதல் முன்பதிவு அல்ல.",
        help: "சந்தை விலை, வானிலை, அரசுத் திட்டங்கள், பயிர் பிரச்சினைகள் அல்லது முன்பதிவு பற்றி கேட்கலாம்."
      }
    },
    kn: { label: "ಕನ್ನಡ", locale: "kn-IN",
      greeting: "ನಮಸ್ಕಾರ! ನಿಮಗೆ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      placeholder: "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...",
      listen: "ಮಾತನಾಡಿ", stop: "ನಿಲ್ಲಿಸಿ", ask: "ಪ್ರಶ್ನೆ ಕೇಳಿ",
      listening: "ನಿಮ್ಮ ಮಾತನ್ನು ಕೇಳುತ್ತಿದ್ದೇನೆ…", ready: "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ.",
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.",
      empty: "ಮೊದಲು ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ.",
      error: "ನಿಮ್ಮ ಮಾತು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      answers: {
        market: "ಮಾರುಕಟ್ಟೆ ಮಾಹಿತಿಗಾಗಿ ಮಂಡಿ ಇಂಟೆಲಿಜೆನ್ಸ್ ತೆರೆಯಿರಿ. ಈಗ ತೋರಿಸಿರುವ ಬೆಲೆಗಳು ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ; ನೇರ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳಲ್ಲ.",
        weather: "ಸ್ಥಳೀಯ ಹವಾಮಾನಕ್ಕಾಗಿ ವೆದರ್ ಇಂಟೆಲಿಜೆನ್ಸ್ ತೆರೆಯಿರಿ ಮತ್ತು ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ. ತುರ್ತು ಎಚ್ಚರಿಕೆಗಳನ್ನು ಅಧಿಕೃತ ಇಲಾಖೆಯಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
        schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿಗಾಗಿ ಸ್ಕೀಮ್ ನ್ಯಾವಿಗೇಟರ್ ತೆರೆಯಿರಿ. ಅರ್ಹತೆ ಮತ್ತು ಕೊನೆಯ ದಿನಾಂಕವನ್ನು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
        crop: "ಕ್ರಾಪ್ ಡಾಕ್ಟರ್‌ನಲ್ಲಿ ಸ್ಪಷ್ಟವಾದ ಬೆಳೆ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. ಈ ಮಾದರಿಯಲ್ಲಿ ಪರಿಶೀಲಿತ AI ರೋಗ ಪತ್ತೆ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ. ಔಷಧಿ ಬಳಸುವ ಮೊದಲು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        booking: "ಸ್ಲಾಟ್ ಬುಕಿಂಗ್‌ನಲ್ಲಿ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ಇದು ಡೆಮೋ ಬುಕಿಂಗ್ ಮಾತ್ರ; ಅಧಿಕೃತ ಖರೀದಿ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಅಲ್ಲ.",
        help: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ, ಹವಾಮಾನ, ಸರ್ಕಾರಿ ಯೋಜನೆ, ಬೆಳೆ ಸಮಸ್ಯೆ ಅಥವಾ ಬುಕಿಂಗ್ ಬಗ್ಗೆ ಕೇಳಬಹುದು."
      }
    },
    ml: { label: "മലയാളം", locale: "ml-IN",
      greeting: "നമസ്കാരം! ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കണം?",
      placeholder: "നിങ്ങളുടെ ചോദ്യം ഇവിടെ എഴുതുക...",
      listen: "സംസാരിക്കുക", stop: "നിർത്തുക", ask: "ചോദിക്കുക",
      listening: "നിങ്ങളുടെ ശബ്ദം കേൾക്കുന്നു…", ready: "മൈക്രോഫോൺ അമർത്തി സംസാരിക്കുക.",
      unsupported: "ഈ ബ്രൗസറിൽ ശബ്ദ തിരിച്ചറിയൽ ലഭ്യമല്ല. ചോദ്യം ടൈപ്പ് ചെയ്യുക.",
      empty: "ദയവായി ആദ്യം ചോദ്യം നൽകുക.",
      error: "വ്യക്തമായി കേൾക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
      answers: {
        market: "വിപണി വിവരങ്ങൾക്ക് മണ്ടി ഇന്റലിജൻസ് തുറക്കുക. ഇപ്പോൾ കാണിക്കുന്ന വിലകൾ മാതൃകാ ഡാറ്റ മാത്രമാണ്; തത്സമയ വിലകളല്ല.",
        weather: "പ്രാദേശിക കാലാവസ്ഥയ്ക്കായി വെതർ ഇന്റലിജൻസ് തുറന്ന് ലൊക്കേഷൻ അനുമതി നൽകുക. അടിയന്തര മുന്നറിയിപ്പുകൾ ഔദ്യോഗിക വകുപ്പിൽ പരിശോധിക്കുക.",
        schemes: "സർക്കാർ പദ്ധതികൾക്കായി സ്കീം നാവിഗേറ്റർ തുറക്കുക. യോഗ്യതയും അവസാന തീയതിയും ഔദ്യോഗിക പോർട്ടലിൽ പരിശോധിക്കുക.",
        crop: "ക്രോപ്പ് ഡോക്ടറിൽ വ്യക്തമായ വിളയുടെ ചിത്രം അപ്‌ലോഡ് ചെയ്യുക. ഈ മാതൃകയിൽ സ്ഥിരീകരിച്ച AI രോഗനിർണയം ബന്ധിപ്പിച്ചിട്ടില്ല. കീടനാശിനി ഉപയോഗിക്കുന്നതിന് മുമ്പ് കൃഷി വിദഗ്ധനെ സമീപിക്കുക.",
        booking: "സ്ലോട്ട് ബുക്കിംഗിൽ വിവരങ്ങൾ നൽകുക. ഇത് ഡെമോ ബുക്കിംഗ് മാത്രമാണ്; ഔദ്യോഗിക സംഭരണ ബുക്കിംഗ് അല്ല.",
        help: "വിപണി വില, കാലാവസ്ഥ, സർക്കാർ പദ്ധതികൾ, വിള പ്രശ്നങ്ങൾ അല്ലെങ്കിൽ ബുക്കിംഗ് എന്നിവ ചോദിക്കാം."
      }
    }
  };

  const LANG_TO_LOCALE = Object.fromEntries(
    Object.entries(LANGS).map(([key, value]) => [key, value.locale])
  );

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const state = {
    language: "te",
    recognition: null,
    listening: false,
    lastAnswer: "",
    voices: []
  };

  const $ = (id) => document.getElementById(id);

  function languageKey(value) {
    if (LANGS[value]) return value;
    const found = Object.keys(LANG_TO_LOCALE)
      .find(key => LANG_TO_LOCALE[key].toLowerCase() === String(value).toLowerCase());
    return found || "te";
  }

  function currentLanguage() {
    return LANGS[state.language];
  }

  function setStatus(message, type = "normal") {
    const status = $("fdVoiceStatus");
    if (!status) return;
    status.textContent = message;
    status.dataset.state = type;
  }

  function setAnswer(message) {
    const output = $("assistantAnswer");
    if (output) output.textContent = message;
    state.lastAnswer = message;
  }

  function syncLanguage(value) {
    state.language = languageKey(value);
    const lang = currentLanguage();
    const mainSelect = $("language");
    const voiceSelect = $("voiceLang");

    if (mainSelect) mainSelect.value = state.language;
    if (voiceSelect) voiceSelect.value = lang.locale;

    const question = $("question");
    if (question) question.placeholder = lang.placeholder;

    const button = $("voiceBtn");
    if (button) button.textContent = "🎙 " + lang.listen;

    setStatus(lang.ready);
  }

  function installLanguageOptions() {
    const mainSelect = $("language");
    const voiceSelect = $("voiceLang");

    const options = Object.entries(LANGS);
    if (mainSelect) {
      mainSelect.innerHTML = options.map(([key, item]) =>
        `<option value="${key}">${item.label}</option>`
      ).join("");
    }
    if (voiceSelect) {
      voiceSelect.innerHTML = options.map(([key, item]) =>
        `<option value="${item.locale}">${item.label}</option>`
      ).join("");
    }
  }

  function installVoiceStatus() {
    const panel = document.querySelector("#assistant .assistant") ||
      document.querySelector("#assistant .panel");
    if (!panel || $("fdVoiceStatus")) return;

    const status = document.createElement("div");
    status.id = "fdVoiceStatus";
    status.className = "result-box";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.style.margin = "12px 0";
    status.textContent = currentLanguage().ready;

    const answer = $("assistantAnswer");
    if (answer) answer.insertAdjacentElement("beforebegin", status);
    else panel.appendChild(status);

    const actions = document.createElement("div");
    actions.className = "button-row";
    actions.style.marginTop = "10px";
    actions.innerHTML = `
      <button class="btn btn-outline" id="fdSpeakAnswer" type="button">🔊 Read answer aloud</button>
      <button class="btn btn-outline" id="fdStopAnswer" type="button">■ Stop audio</button>
    `;
    const target = $("assistantAnswer");
    if (target) target.insertAdjacentElement("afterend", actions);
    else panel.appendChild(actions);

    $("fdSpeakAnswer").addEventListener("click", speakLastAnswer);
    $("fdStopAnswer").addEventListener("click", stopAudio);
  }

  function detectIntent(text) {
    const value = text.toLocaleLowerCase();

    const groups = {
      market: [
        "price", "market", "mandi", "rate", "ధర", "మార్కెట్", "మండీ",
        "भाव", "मंडी", "விலை", "சந்தை", "ಬೆಲೆ", "ಮಾರುಕಟ್ಟೆ",
        "വില", "വിപണി"
      ],
      weather: [
        "weather", "rain", "temperature", "forecast", "వాతావరణ", "వర్షం",
        "मौसम", "बारिश", "வானிலை", "மழை", "ಹವಾಮಾನ", "ಮಳೆ",
        "കാലാവസ്ഥ", "മഴ"
      ],
      schemes: [
        "scheme", "subsidy", "government", "pm kisan", "పథకం", "సబ్సిడీ",
        "ప్రభుత్వ", "योजना", "सब्सिडी", "திட்டம்", "மானியம்",
        "ಯೋಜನೆ", "ಸಬ್ಸಿಡಿ", "പദ്ധതി", "സബ്സിഡി"
      ],
      crop: [
        "crop", "leaf", "disease", "plant", "పంట", "ఆకు", "తెగులు",
        "फसल", "रोग", "பயிர்", "நோய்", "ಬೆಳೆ", "ರೋಗ",
        "വിള", "രോഗം"
      ],
      booking: [
        "booking", "slot", "token", "procurement", "book", "బుకింగ్",
        "టోకెన్", "స్లాట్", "बुकिंग", "முன்பதிவு", "ಬುಕಿಂಗ್",
        "ಟೋಕನ್", "ബുക്കിംഗ്"
      ]
    };

    for (const [intent, words] of Object.entries(groups)) {
      if (words.some(word => value.includes(word))) return intent;
    }
    return "help";
  }

  function navigateToIntent(intent) {
    const targets = {
      market: "#market",
      weather: "#weather",
      schemes: "#schemes",
      crop: "#doctor",
      booking: "#procurement",
      help: "#assistant"
    };
    const link = document.querySelector(`a[href="${targets[intent]}"]`);
    if (link) link.click();
    else {
      const section = $(targets[intent].slice(1));
      if (section) section.scrollIntoView({ behavior: "smooth" });
    }
  }

  function answerQuestion() {
    const question = $("question");
    const text = question ? question.value.trim() : "";
    const lang = currentLanguage();

    if (!text) {
      setStatus(lang.empty, "error");
      return;
    }

    const intent = detectIntent(text);
    const answer = lang.answers[intent] || lang.answers.help;
    setAnswer(answer);
    setStatus("✓ " + lang.label + " · " + "Response ready", "success");
    navigateToIntent(intent);

    // Speak only after the farmer explicitly asks a question.
    speakText(answer);
  }

  function chooseVoice(locale) {
    const voices = state.voices.length
      ? state.voices
      : window.speechSynthesis.getVoices();

    const prefix = locale.split("-")[0].toLowerCase();
    return voices.find(v => v.lang.toLowerCase() === locale.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(prefix)) ||
      null;
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    state.voices = window.speechSynthesis.getVoices() || [];
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      setStatus("Audio playback is not supported in this browser.", "error");
      return;
    }
    if (!text) return;

    stopAudio();

    const utterance = new SpeechSynthesisUtterance(text);
    const locale = currentLanguage().locale;
    const voice = chooseVoice(locale);

    utterance.lang = locale;
    if (voice) utterance.voice = voice;
    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setStatus("🔊 " + currentLanguage().label + " · Speaking…");
    utterance.onend = () => setStatus("✓ " + currentLanguage().ready, "success");
    utterance.onerror = () => setStatus(
      "Audio voice is unavailable for this language on this device. Try another installed voice or read the text.",
      "error"
    );

    window.speechSynthesis.speak(utterance);
  }

  function speakLastAnswer() {
    const text = state.lastAnswer || ($("assistantAnswer")?.textContent || "").trim();
    if (text) speakText(text);
    else setStatus(currentLanguage().empty, "error");
  }

  function stopAudio() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function stopListening() {
    if (state.recognition && state.listening) {
      try { state.recognition.stop(); } catch (_) {}
    }
    state.listening = false;
    const button = $("voiceBtn");
    if (button) button.textContent = "🎙 " + currentLanguage().listen;
  }

  function startListening() {
    const lang = currentLanguage();

    if (!SpeechRecognition) {
      setStatus(lang.unsupported, "error");
      return;
    }

    stopAudio();
    stopListening();

    try {
      const recognition = new SpeechRecognition();
      state.recognition = recognition;
      recognition.lang = lang.locale;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      let finalText = "";

      recognition.onstart = () => {
        state.listening = true;
        const button = $("voiceBtn");
        if (button) button.textContent = "■ " + lang.stop;
        setStatus(lang.listening);
      };

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalText += transcript;
          else interim += transcript;
        }
        const question = $("question");
        if (question) question.value = (finalText || interim).trim();
      };

      recognition.onerror = (event) => {
        state.listening = false;
        const messages = {
          "not-allowed": "Microphone permission blocked. Allow microphone access in browser site settings.",
          "service-not-allowed": "Browser speech service is unavailable. Check browser permissions and internet.",
          "no-speech": lang.error,
          "audio-capture": "No microphone detected. Connect or enable a microphone.",
          "network": "Speech service network error. Check your internet connection.",
          "language-not-supported": "This browser speech service does not support this language. Try typing."
        };
        setStatus(messages[event.error] || lang.error, "error");
      };

      recognition.onend = () => {
        state.listening = false;
        const button = $("voiceBtn");
        if (button) button.textContent = "🎙 " + currentLanguage().listen;

        const question = $("question");
        const spoken = finalText.trim() || (question ? question.value.trim() : "");
        if (spoken) {
          if (question) question.value = spoken;
          answerQuestion();
        } else {
          setStatus(currentLanguage().error, "error");
        }
      };

      recognition.start();
    } catch (error) {
      state.listening = false;
      setStatus("Could not start microphone. Refresh the page and allow microphone access.", "error");
    }
  }

  function bindControls() {
    const mainLanguage = $("language");
    const voiceLanguage = $("voiceLang");
    const voiceButton = $("voiceBtn");
    const askButton = $("askBtn");

    if (mainLanguage) {
      mainLanguage.addEventListener("change", () => syncLanguage(mainLanguage.value));
    }
    if (voiceLanguage) {
      voiceLanguage.addEventListener("change", () => syncLanguage(voiceLanguage.value));
    }

    // Capture these clicks before the older app.js handlers to avoid duplicate actions.
    if (voiceButton) {
      voiceButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (state.listening) stopListening();
        else startListening();
      }, true);
    }

    if (askButton) {
      askButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        answerQuestion();
      }, true);
    }

    const question = $("question");
    if (question) {
      question.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          answerQuestion();
        }
      });
    }
  }

  function init() {
    installLanguageOptions();
    installVoiceStatus();
    loadVoices();

    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    bindControls();
    syncLanguage("te");

    if (!SpeechRecognition) {
      setStatus(currentLanguage().unsupported, "error");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
