
/* =========================================================
   FARMDIRECT 2.0 — KISAAN VAANI
   Voice-first multilingual farmer interface
   Languages: Telugu, English, Hindi, Urdu, Tamil, Kannada
   Frontend prototype — no external AI service required
========================================================= */

(() => {
  "use strict";

  const LANGUAGES = {
    te: {
      name: "తెలుగు",
      locale: "te-IN",
      greeting: "నమస్కారం! ఫార్మ్ డైరెక్ట్‌కు స్వాగతం. మీకు ఏ సహాయం కావాలి?",
      listen: "మాట్లాడండి",
      stop: "ఆపండి",
      help: "మీకు ఎలా సహాయం చేయాలి?",
      placeholder: "మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...",
      speak: "వినండి",
      ask: "ప్రశ్న అడగండి",
      listening: "మీ మాట వింటున్నాను...",
      unsupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి ప్రశ్న టైప్ చేయండి.",
      error: "మీ మాట అర్థం కాలేదు. మళ్లీ ప్రయత్నించండి.",
      answers: {
        market: "మార్కెట్ ధరలు తెలుసుకోవడానికి మార్కెట్ విభాగాన్ని తెరవండి. ప్రస్తుతం చూపించే ధరలు నమూనా డేటా మాత్రమే.",
        weather: "వాతావరణ సమాచారం కోసం వాతావరణ విభాగాన్ని తెరవండి. మీ ప్రాంతానికి అనుమతి ఇస్తే అంచనా వివరాలు పొందవచ్చు.",
        booking: "ప్రొక్యూర్‌మెంట్ స్లాట్ బుక్ చేయడానికి స్లాట్ బుకింగ్ విభాగాన్ని తెరవండి. ఇది ప్రస్తుతం డెమో బుకింగ్ మాత్రమే.",
        schemes: "ప్రభుత్వ పథకాల వివరాల కోసం పథకాల విభాగాన్ని తెరవండి. తుది అర్హతను అధికారిక పోర్టల్‌లో నిర్ధారించండి.",
        crop: "పంట సమస్య గురించి తెలుసుకోవడానికి క్రాప్ డాక్టర్ విభాగాన్ని తెరవండి. ప్రస్తుతం నిజమైన AI నిర్ధారణ అందుబాటులో లేదు.",
        help: "మీరు ధరలు, వాతావరణం, పంట సమాచారం, ప్రభుత్వ పథకాలు లేదా బుకింగ్ గురించి అడగవచ్చు."
      }
    },

    en: {
      name: "English",
      locale: "en-IN",
      greeting: "Hello! Welcome to FarmDirect. How can I help you today?",
      listen: "Speak",
      stop: "Stop",
      help: "How can I help you?",
      placeholder: "Type your question here...",
      speak: "Listen",
      ask: "Ask question",
      listening: "Listening to you...",
      unsupported: "Voice recognition is not available in this browser. Please type your question.",
      error: "I could not understand that. Please try again.",
      answers: {
        market: "Open Mandi Intelligence to explore market prices. Prices currently shown are sample data, not live mandi prices.",
        weather: "Open Weather Intelligence to view the forecast. Allow location access if you want local weather information.",
        booking: "Open Slot Booking to create a demonstration procurement booking. This is not an official procurement reservation.",
        schemes: "Open Scheme Navigator to explore government programme information. Always verify eligibility on the official portal.",
        crop: "Open Crop Doctor for image preview and guidance. A real AI diagnosis model is not connected yet.",
        help: "You can ask about market prices, weather, crop support, government schemes or procurement booking."
      }
    },

    hi: {
      name: "हिन्दी",
      locale: "hi-IN",
      greeting: "नमस्ते! फार्मडायरेक्ट में आपका स्वागत है। मैं आपकी कैसे मदद कर सकता हूँ?",
      listen: "बोलें",
      stop: "रोकें",
      help: "मैं आपकी कैसे मदद करूँ?",
      placeholder: "अपना सवाल यहाँ लिखें...",
      speak: "सुनें",
      ask: "सवाल पूछें",
      listening: "आपकी बात सुन रहा हूँ...",
      unsupported: "इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया सवाल लिखें।",
      error: "मैं समझ नहीं पाया। कृपया फिर से कोशिश करें।",
      answers: {
        market: "मंडी की कीमतें देखने के लिए मार्केट सेक्शन खोलें। अभी दिखाई गई कीमतें केवल नमूना डेटा हैं।",
        weather: "मौसम की जानकारी के लिए मौसम सेक्शन खोलें। स्थानीय जानकारी के लिए लोकेशन की अनुमति दें।",
        booking: "डेमो खरीद बुकिंग बनाने के लिए स्लॉट बुकिंग सेक्शन खोलें। यह आधिकारिक बुकिंग नहीं है।",
        schemes: "सरकारी योजनाओं की जानकारी के लिए योजना सेक्शन खोलें। पात्रता आधिकारिक पोर्टल पर जाँचें।",
        crop: "फसल सहायता के लिए क्रॉप डॉक्टर सेक्शन खोलें। अभी वास्तविक AI निदान उपलब्ध नहीं है।",
        help: "आप मंडी कीमत, मौसम, फसल सहायता, सरकारी योजनाओं या बुकिंग के बारे में पूछ सकते हैं।"
      }
    },

    ur: {
      name: "اردو",
      locale: "ur-IN",
      greeting: "السلام علیکم! فارم ڈائریکٹ میں خوش آمدید۔ میں آپ کی کیا مدد کر سکتا ہوں؟",
      listen: "بولیں",
      stop: "روکیں",
      help: "میں آپ کی کیا مدد کر سکتا ہوں؟",
      placeholder: "اپنا سوال یہاں لکھیں...",
      speak: "سنیں",
      ask: "سوال پوچھیں",
      listening: "آپ کی بات سن رہا ہوں...",
      unsupported: "اس براؤزر میں آواز کی شناخت دستیاب نہیں۔ براہ کرم اپنا سوال لکھیں۔",
      error: "میں آپ کی بات سمجھ نہیں سکا۔ دوبارہ کوشش کریں۔",
      answers: {
        market: "منڈی کی قیمتیں دیکھنے کے لیے مارکیٹ سیکشن کھولیں۔ موجودہ قیمتیں صرف نمونہ ڈیٹا ہیں۔",
        weather: "موسم کی معلومات کے لیے موسم کا سیکشن کھولیں۔ مقامی معلومات کے لیے مقام کی اجازت دیں۔",
        booking: "ڈیمو بکنگ کے لیے سلاٹ بکنگ سیکشن کھولیں۔ یہ سرکاری بکنگ نہیں ہے۔",
        schemes: "سرکاری اسکیموں کی معلومات کے لیے اسکیم سیکشن کھولیں۔ اہلیت سرکاری پورٹل پر چیک کریں۔",
        crop: "فصل کی مدد کے لیے کراپ ڈاکٹر سیکشن کھولیں۔ ابھی حقیقی AI تشخیص دستیاب نہیں ہے۔",
        help: "آپ منڈی کی قیمت، موسم، فصل، سرکاری اسکیموں یا بکنگ کے بارے میں پوچھ سکتے ہیں۔"
      }
    },

    ta: {
      name: "தமிழ்",
      locale: "ta-IN",
      greeting: "வணக்கம்! ஃபார்ம் டைரக்டுக்கு வரவேற்கிறோம். நான் உங்களுக்கு எப்படி உதவலாம்?",
      listen: "பேசுங்கள்",
      stop: "நிறுத்து",
      help: "நான் எப்படி உதவலாம்?",
      placeholder: "உங்கள் கேள்வியை இங்கே எழுதுங்கள்...",
      speak: "கேளுங்கள்",
      ask: "கேள்வி கேளுங்கள்",
      listening: "உங்கள் குரலைக் கேட்கிறேன்...",
      unsupported: "இந்த உலாவியில் குரல் அறிதல் இல்லை. உங்கள் கேள்வியைத் தட்டச்சு செய்யுங்கள்.",
      error: "உங்கள் கேள்வியைப் புரிந்துகொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
      answers: {
        market: "சந்தை விலைகளைப் பார்க்க சந்தை பகுதியைத் திறக்கவும். இப்போது காட்டப்படும் விலைகள் மாதிரி தரவு மட்டுமே.",
        weather: "வானிலை தகவலுக்கு வானிலை பகுதியைத் திறக்கவும். உள்ளூர் தகவலுக்கு இருப்பிட அனுமதி வழங்கவும்.",
        booking: "செயல்விளக்க கொள்முதல் முன்பதிவுக்கு முன்பதிவு பகுதியைத் திறக்கவும். இது அதிகாரப்பூர்வ முன்பதிவு அல்ல.",
        schemes: "அரசுத் திட்டங்களைப் பார்க்க திட்டங்கள் பகுதியைத் திறக்கவும். தகுதியை அதிகாரப்பூர்வ இணையதளத்தில் சரிபார்க்கவும்.",
        crop: "பயிர் உதவிக்கு பயிர் மருத்துவர் பகுதியைத் திறக்கவும். உண்மையான AI நோய் கண்டறிதல் இன்னும் இணைக்கப்படவில்லை.",
        help: "சந்தை விலை, வானிலை, பயிர் உதவி, அரசுத் திட்டங்கள் அல்லது முன்பதிவு பற்றி கேட்கலாம்."
      }
    },

    kn: {
      name: "ಕನ್ನಡ",
      locale: "kn-IN",
      greeting: "ನಮಸ್ಕಾರ! ಫಾರ್ಮ್ ಡೈರೆಕ್ಟ್‌ಗೆ ಸ್ವಾಗತ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      listen: "ಮಾತನಾಡಿ",
      stop: "ನಿಲ್ಲಿಸಿ",
      help: "ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?",
      placeholder: "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...",
      speak: "ಕೇಳಿ",
      ask: "ಪ್ರಶ್ನೆ ಕೇಳಿ",
      listening: "ನಿಮ್ಮ ಮಾತನ್ನು ಕೇಳುತ್ತಿದ್ದೇನೆ...",
      unsupported: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ.",
      error: "ನಿಮ್ಮ ಮಾತು ಅರ್ಥವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
      answers: {
        market: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ನೋಡಲು ಮಾರುಕಟ್ಟೆ ವಿಭಾಗ ತೆರೆಯಿರಿ. ಈಗ ತೋರಿಸಿರುವ ಬೆಲೆಗಳು ಮಾದರಿ ಮಾಹಿತಿ ಮಾತ್ರ.",
        weather: "ಹವಾಮಾನ ಮಾಹಿತಿಗಾಗಿ ಹವಾಮಾನ ವಿಭಾಗ ತೆರೆಯಿರಿ. ಸ್ಥಳೀಯ ಮಾಹಿತಿಗೆ ಸ್ಥಳ ಅನುಮತಿ ನೀಡಿ.",
        booking: "ಪ್ರದರ್ಶನ ಖರೀದಿ ಕಾಯ್ದಿರಿಸಲು ಬುಕಿಂಗ್ ವಿಭಾಗ ತೆರೆಯಿರಿ. ಇದು ಅಧಿಕೃತ ಬುಕಿಂಗ್ ಅಲ್ಲ.",
        schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿಗಾಗಿ ಯೋಜನೆ ವಿಭಾಗ ತೆರೆಯಿರಿ. ಅರ್ಹತೆಯನ್ನು ಅಧಿಕೃತ ಜಾಲತಾಣದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.",
        crop: "ಬೆಳೆ ಸಹಾಯಕ್ಕಾಗಿ ಕ್ರಾಪ್ ಡಾಕ್ಟರ್ ವಿಭಾಗ ತೆರೆಯಿರಿ. ನಿಜವಾದ AI ರೋಗ ಪತ್ತೆ ಇನ್ನೂ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ.",
        help: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ, ಹವಾಮಾನ, ಬೆಳೆ ಸಹಾಯ, ಸರ್ಕಾರಿ ಯೋಜನೆ ಅಥವಾ ಬುಕಿಂಗ್ ಬಗ್ಗೆ ಕೇಳಬಹುದು."
      }
    }
  };

  const NAVIGATION = {
    market: "#market",
    weather: "#weather",
    booking: "#procurement",
    schemes: "#schemes",
    crop: "#doctor",
    help: "#assistant"
  };

  const KEYWORDS = {
    market: [
      "price", "market", "mandi", "rate", "ధర", "మార్కెట్",
      "ధరలు", "మండీ", "भाव", "मंडी", "قیمت", "منڈی",
      "விலை", "மார்க்கெட்", "ಬೆಲೆ", "ಮಾರುಕಟ್ಟೆ"
    ],
    weather: [
      "weather", "rain", "temperature", "forecast", "వాతావరణ",
      "వర్షం", "మంచు", "मौसम", "बारिश", "موسم", "بارش",
      "வானிலை", "மழை", "ಹವಾಮಾನ", "ಮಳೆ"
    ],
    booking: [
      "booking", "slot", "token", "procurement", "book",
      "బుకింగ్", "టోకెన్", "స్లాట్", "बुकिंग", "टोकन",
      "بکنگ", "ٹوکن", "முன்பதிவு", "டோக்கன்",
      "ಬುಕಿಂಗ್", "ಟೋಕನ್"
    ],
    schemes: [
      "scheme", "subsidy", "government", "pm kisan",
      "పథకం", "సబ్సిడీ", "ప్రభుత్వ", "योजना", "सब्सिडी",
      "اسکیم", "سبسڈی", "திட்டம்", "மானியம்",
      "ಯೋಜನೆ", "ಸಬ್ಸಿಡಿ"
    ],
    crop: [
      "crop", "leaf", "disease", "plant", "పంట", "ఆకు",
      "తెగులు", "रोग", "फसल", "पत्ता", "فصل", "بیماری",
      "பயிர்", "நோய்", "ಬೆಳೆ", "ರೋಗ"
    ]
  };

  let currentLanguage = "te";
  let recognition = null;
  let isListening = false;

  const speechSupported =
    "SpeechRecognition" in window ||
    "webkitSpeechRecognition" in window;

  const synthesisSupported = "speechSynthesis" in window;

  function getLanguage() {
    return LANGUAGES[currentLanguage] || LANGUAGES.te;
  }

  function addStyles() {
    if (document.getElementById("fd-voice-styles")) return;

    const style = document.createElement("style");
    style.id = "fd-voice-styles";
    style.textContent = `
      .fd-voice-card {
        display: grid;
        grid-template-columns: 1fr auto;
        align-items: center;
        gap: 18px;
        margin: 20px 0;
        padding: 22px;
        border: 1px solid #dce8df;
        border-radius: 18px;
        background: linear-gradient(120deg,#ffffff,#f0f6f0);
        box-shadow: 0 8px 25px rgba(23,59,45,.06);
      }
      .fd-voice-copy { min-width: 0; }
      .fd-voice-eyebrow {
        color: #28734b;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 1.7px;
        margin-bottom: 5px;
      }
      .fd-voice-title {
        color: #173b2d;
        font-size: clamp(19px,3vw,25px);
        font-weight: 800;
        line-height: 1.25;
      }
      .fd-voice-description {
        color: #65766b;
        margin-top: 6px;
        font-size: 13px;
      }
      .fd-voice-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 9px;
        align-items: center;
      }
      .fd-voice-button {
        min-height: 52px;
        min-width: 125px;
        padding: 12px 18px;
        border: 0;
        border-radius: 12px;
        background: #173b2d;
        color: #fff;
        font-weight: 800;
        cursor: pointer;
      }
      .fd-voice-button.secondary {
        background: #e7efe8;
        color: #173b2d;
        border: 1px solid #d6e3d8;
      }
      .fd-voice-button:focus-visible,
      .fd-voice-input:focus-visible {
        outline: 3px solid #d5a84e;
        outline-offset: 3px;
      }
      .fd-voice-workspace {
        margin: 0 0 25px;
        padding: 20px;
        border: 1px solid #e3eae4;
        border-radius: 16px;
        background: #fff;
      }
      .fd-voice-workspace[hidden] { display: none; }
      .fd-voice-input {
        width: 100%;
        min-height: 54px;
        padding: 13px 15px;
        border: 1px solid #dce5de;
        border-radius: 11px;
        color: #1d2b24;
        background: #fff;
        font: inherit;
        resize: vertical;
      }
      .fd-voice-status {
        min-height: 24px;
        margin: 10px 0;
        color: #28734b;
        font-size: 13px;
        font-weight: 700;
      }
      .fd-voice-answer {
        padding: 15px;
        border-radius: 11px;
        background: #f3f7f3;
        color: #263d2e;
        line-height: 1.7;
        white-space: pre-wrap;
      }
      .fd-voice-language {
        min-height: 44px;
        padding: 8px 12px;
        border: 1px solid #dce5de;
        border-radius: 9px;
        background: white;
        color: #173b2d;
      }
      @media(max-width:700px) {
        .fd-voice-card { grid-template-columns: 1fr; padding: 17px; }
        .fd-voice-actions { width: 100%; }
        .fd-voice-button { flex: 1; min-width: 110px; }
        .fd-voice-workspace { padding: 15px; }
      }
    `;

    document.head.appendChild(style);
  }

  function createInterface() {
    if (document.getElementById("fdVoiceCard")) return;

    const host =
      document.querySelector(".notice") ||
      document.querySelector(".content");

    if (!host) return;

    addStyles();

    const card = document.createElement("section");
    card.className = "fd-voice-card";
    card.id = "fdVoiceCard";
    card.setAttribute("aria-label", "Kisaan Vaani voice assistant");

    card.innerHTML = `
      <div class="fd-voice-copy">
        <div class="fd-voice-eyebrow">FARMDIRECT · KISAAN VAANI</div>
        <div class="fd-voice-title" id="fdVoiceGreeting"></div>
        <p class="fd-voice-description" id="fdVoiceHelp"></p>
      </div>
      <div class="fd-voice-actions">
        <select class="fd-voice-language" id="fdVoiceLanguage"
          aria-label="Choose language">
          <option value="te">తెలుగు</option>
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
          <option value="ur">اردو</option>
          <option value="ta">தமிழ்</option>
          <option value="kn">ಕನ್ನಡ</option>
        </select>
        <button class="fd-voice-button" id="fdStartVoice" type="button">
          🎙 <span id="fdListenLabel"></span>
        </button>
      </div>
    `;

    const workspace = document.createElement("section");
    workspace.className = "fd-voice-workspace";
    workspace.id = "fdVoiceWorkspace";
    workspace.hidden = true;

    workspace.innerHTML = `
      <textarea class="fd-voice-input" id="fdVoiceQuestion"
        rows="2" aria-label="Ask your question"></textarea>
      <div class="fd-voice-status" id="fdVoiceStatus" aria-live="polite"></div>
      <div class="fd-voice-actions">
        <button class="fd-voice-button" id="fdAskVoice" type="button"></button>
        <button class="fd-voice-button secondary" id="fdReadVoice"
          type="button"></button>
        <button class="fd-voice-button secondary" id="fdStopVoice"
          type="button"></button>
      </div>
      <div class="fd-voice-answer" id="fdVoiceAnswer" aria-live="polite"></div>
    `;

    host.insertAdjacentElement("afterend", card);
    card.insertAdjacentElement("afterend", workspace);

    document.getElementById("fdVoiceLanguage")
      .addEventListener("change", event => {
        setLanguage(event.target.value, true);
      });

    document.getElementById("fdStartVoice")
      .addEventListener("click", startListening);

    document.getElementById("fdAskVoice")
      .addEventListener("click", answerQuestion);

    document.getElementById("fdReadVoice")
      .addEventListener("click", readAnswer);

    document.getElementById("fdStopVoice")
      .addEventListener("click", stopSpeech);

    document.getElementById("fdVoiceQuestion")
      .addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          answerQuestion();
        }
      });

    setLanguage(currentLanguage, false);
  }

  function setLanguage(language, updateMainSelector) {
    if (!LANGUAGES[language]) return;

    currentLanguage = language;

    const lang = getLanguage();

    document.documentElement.lang = lang.locale;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";

    const selector = document.getElementById("fdVoiceLanguage");
    if (selector) selector.value = language;

    const mainSelector = document.getElementById("language");
    if (mainSelector) {
      const optionExists = [...mainSelector.options]
        .some(option => option.value === language);

      if (optionExists) {
        mainSelector.value = language;
      } else if (updateMainSelector) {
        const option = document.createElement("option");
        option.value = language;
        option.textContent = lang.name;
        mainSelector.appendChild(option);
        mainSelector.value = language;
      }
    }

    const voiceLang = document.getElementById("voiceLang");
    if (voiceLang) {
      const speechLocale = lang.locale;
      const optionExists = [...voiceLang.options]
        .some(option => option.value === speechLocale);

      if (!optionExists) {
        const option = document.createElement("option");
        option.value = speechLocale;
        option.textContent = lang.name;
        voiceLang.appendChild(option);
      }

      voiceLang.value = speechLocale;
    }

    document.getElementById("fdVoiceGreeting").textContent = lang.greeting;
    document.getElementById("fdVoiceHelp").textContent = lang.help;
    document.getElementById("fdListenLabel").textContent = lang.listen;
    document.getElementById("fdVoiceQuestion").placeholder = lang.placeholder;
    document.getElementById("fdAskVoice").textContent = lang.ask;
    document.getElementById("fdReadVoice").textContent = lang.speak;
    document.getElementById("fdStopVoice").textContent = lang.stop;

    if (recognition) {
      recognition.lang = lang.locale;
    }

    const answer = document.getElementById("fdVoiceAnswer");
    if (answer) answer.textContent = lang.greeting;

    const status = document.getElementById("fdVoiceStatus");
    if (status) status.textContent = "";
  }

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    const workspace = document.getElementById("fdVoiceWorkspace");
    const status = document.getElementById("fdVoiceStatus");

    workspace.hidden = false;

    if (!SpeechRecognition) {
      status.textContent = getLanguage().unsupported;
      return;
    }

    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = getLanguage().locale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      status.textContent = getLanguage().listening;
      document.getElementById("fdStartVoice").textContent =
        "■ " + getLanguage().stop;
    };

    recognition.onresult = event => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      document.getElementById("fdVoiceQuestion").value =
        transcript.trim();
    };

    recognition.onerror = () => {
      status.textContent = getLanguage().error;
    };

    recognition.onend = () => {
      isListening = false;
      document.getElementById("fdStartVoice").innerHTML =
        "🎙 <span>" + getLanguage().listen + "</span>";

      const question =
        document.getElementById("fdVoiceQuestion").value.trim();

      if (question) answerQuestion();
    };

    try {
      recognition.start();
    } catch (error) {
      status.textContent = getLanguage().error;
    }
  }

  function findIntent(question) {
    const normalized = question.toLocaleLowerCase();

    for (const [intent, words] of Object.entries(KEYWORDS)) {
      if (words.some(word => normalized.includes(word.toLocaleLowerCase()))) {
        return intent;
      }
    }

    return "help";
  }

  function answerQuestion() {
    const input = document.getElementById("fdVoiceQuestion");
    const answer = document.getElementById("fdVoiceAnswer");
    const status = document.getElementById("fdVoiceStatus");

    const question = input.value.trim();

    if (!question) {
      status.textContent = getLanguage().help;
      input.focus();
      return;
    }

    const intent = findIntent(question);
    const response = getLanguage().answers[intent];

    answer.textContent = response;
    status.textContent = "";

    const target = NAVIGATION[intent];
    if (target) {
      const section = document.querySelector(target);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    }

    if (synthesisSupported) {
      speakText(response);
    }
  }

  function speakText(text) {
    if (!synthesisSupported || !text) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getLanguage().locale;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();

    const matchingVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith(currentLanguage)
    );

    if (matchingVoice) utterance.voice = matchingVoice;

    window.speechSynthesis.speak(utterance);
  }

  function readAnswer() {
    const answer = document.getElementById("fdVoiceAnswer");
    if (answer) speakText(answer.textContent);
  }

  function stopSpeech() {
    if (recognition && isListening) {
      recognition.stop();
    }

    if (synthesisSupported) {
      window.speechSynthesis.cancel();
    }

    const status = document.getElementById("fdVoiceStatus");
    if (status) status.textContent = "";
  }

  function initialize() {
    createInterface();

    const mainSelector = document.getElementById("language");

    if (mainSelector) {
      mainSelector.addEventListener("change", event => {
        if (LANGUAGES[event.target.value]) {
          setLanguage(event.target.value, false);
        }
      });
    }

    // Load the interface in Telugu by default.
    setLanguage("te", false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();

