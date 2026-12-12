
/* =========================================================
   FARMDIRECT 2.0 — INTERACTIVE FRONTEND
   Demo data is local to this browser.
   Market prices are illustrative, not live.
========================================================= */

"use strict";

const $ = (id) => document.getElementById(id);

const STORAGE = {
  bookings: "farmdirect_bookings_v1",
  listings: "farmdirect_listings_v1",
  alerts: "farmdirect_alerts_v1",
  queue: "farmdirect_queue_v1"
};

const readStore = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const saveStore = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

let bookings = readStore(STORAGE.bookings, []);
let listings = readStore(STORAGE.listings, []);
let alerts = readStore(STORAGE.alerts, []);
let queuePaused = readStore(STORAGE.queue, false);
let currentToken = null;
let weatherCoordinates = null;

/* -------------------- UTILITIES -------------------- */

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function toast(message) {
  const element = $("toast");
  if (!element) return;

  element.textContent = message;
  element.classList.add("show");

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.classList.remove("show");
  }, 3000);
}

function createId() {
  return Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).slice(2, 6).toUpperCase();
}

function addAlert(title, message, type = "info") {
  alerts.unshift({
    id: createId(),
    title,
    message,
    type,
    date: new Date().toISOString(),
    read: false
  });

  alerts = alerts.slice(0, 50);
  saveStore(STORAGE.alerts, alerts);
  renderAlerts();
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

/* -------------------- NAVIGATION -------------------- */

const pageNames = {
  overview: "Farmer Overview",
  market: "Mandi Intelligence",
  weather: "Weather Intelligence",
  trade: "FarmTrade Marketplace",
  doctor: "AI Crop Doctor",
  schemes: "Government Schemes",
  procurement: "Slot Booking & Queue",
  tracking: "Payment Tracking",
  assistant: "Kisaan Vaani",
  alerts: "Smart Alerts",
  officer: "Officer Desk"
};

function updateNavigation() {
  const links = document.querySelectorAll("#mainNav .nav");

  links.forEach(link => {
    const active = link.getAttribute("href") === location.hash;
    link.classList.toggle("active", active);
  });

  const section = location.hash.replace("#", "") || "overview";

  if ($("pageTitle")) {
    $("pageTitle").textContent = pageNames[section] || "Farmer Overview";
  }

  $("sidebar")?.classList.remove("open");
}

window.addEventListener("hashchange", updateNavigation);

$("menuBtn")?.addEventListener("click", () => {
  $("sidebar")?.classList.toggle("open");
});

$("alertsBtn")?.addEventListener("click", () => {
  location.hash = "#alerts";
  alerts = alerts.map(alert => ({ ...alert, read: true }));
  saveStore(STORAGE.alerts, alerts);
  renderAlerts();
});

/* -------------------- MARKET INTELLIGENCE -------------------- */

/* Clearly labelled illustrative sample records.
   Replace only after connecting a verified market data API. */

const marketData = {
  Paddy: [
    { mandi: "Vijayawada", min: 2150, max: 2380, modal: 2260, transport: 90 },
    { mandi: "Guntur", min: 2100, max: 2350, modal: 2240, transport: 120 },
    { mandi: "Eluru", min: 2180, max: 2400, modal: 2300, transport: 75 },
    { mandi: "Tenali", min: 2120, max: 2370, modal: 2250, transport: 100 }
  ],
  Chilli: [
    { mandi: "Guntur", min: 8500, max: 12500, modal: 10800, transport: 120 },
    { mandi: "Vijayawada", min: 8200, max: 12000, modal: 10500, transport: 90 },
    { mandi: "Khammam", min: 8700, max: 12800, modal: 11200, transport: 180 }
  ],
  Cotton: [
    { mandi: "Guntur", min: 6500, max: 7200, modal: 6900, transport: 120 },
    { mandi: "Eluru", min: 6400, max: 7100, modal: 6800, transport: 75 },
    { mandi: "Warangal", min: 6600, max: 7300, modal: 7000, transport: 190 }
  ],
  Turmeric: [
    { mandi: "Duggirala", min: 9500, max: 11500, modal: 10500, transport: 130 },
    { mandi: "Nizamabad", min: 9800, max: 11800, modal: 11000, transport: 220 },
    { mandi: "Guntur", min: 9300, max: 11200, modal: 10300, transport: 120 }
  ],
  Maize: [
    { mandi: "Vijayawada", min: 1900, max: 2200, modal: 2050, transport: 90 },
    { mandi: "Eluru", min: 1950, max: 2250, modal: 2100, transport: 75 },
    { mandi: "Guntur", min: 1850, max: 2180, modal: 2020, transport: 120 }
  ],
  Tomato: [
    { mandi: "Vijayawada", min: 900, max: 1600, modal: 1250, transport: 90 },
    { mandi: "Guntur", min: 850, max: 1550, modal: 1200, transport: 120 },
    { mandi: "Madanapalle", min: 1000, max: 1750, modal: 1400, transport: 240 }
  ],
  Onion: [
    { mandi: "Vijayawada", min: 1600, max: 2100, modal: 1850, transport: 90 },
    { mandi: "Guntur", min: 1550, max: 2050, modal: 1800, transport: 120 },
    { mandi: "Kurnool", min: 1650, max: 2150, modal: 1900, transport: 200 }
  ]
};

function renderMarket() {
  const crop = $("cropFilter")?.value || "Paddy";
  const rows = marketData[crop] || marketData.Paddy;
  const body = $("marketRows");

  if (!body) return;

  body.innerHTML = rows.map(row => `
    <tr>
      <td><b>${escapeHTML(row.mandi)}</b></td>
      <td>${money(row.min)}</td>
      <td>${money(row.max)}</td>
      <td><b>${money(row.modal)}</b></td>
      <td>${money(row.modal - row.transport)}</td>
    </tr>
  `).join("");

  const best = rows.reduce((a, b) =>
    (b.modal - b.transport) > (a.modal - a.transport) ? b : a
  );

  $("marketSummary").innerHTML = `
    <div>
      <small>Best indicative net</small>
      <b>${money(best.modal - best.transport)} / Qtl</b>
    </div>
    <div>
      <small>Suggested mandi</small>
      <b>${escapeHTML(best.mandi)}</b>
    </div>
    <div>
      <small>Transport estimate</small>
      <b>${money(best.transport)} / Qtl</b>
    </div>
  `;

  $("metricPrice").textContent = money(best.modal);
  drawPriceChart(crop);
}

function drawPriceChart(crop) {
  const canvas = $("priceChart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const rect = canvas.getBoundingClientRect();

  if (!rect.width) return;

  const width = rect.width;
  const height = 115;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = width * ratio;
  canvas.height = height * ratio;

  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);

  const range = Number($("trendRange")?.value || 7);
  const data = marketData[crop] || marketData.Paddy;
  const base = data[0].modal;

  const points = Array.from({ length: range }, (_, i) => {
    const variation = Math.sin(i * 1.4) * 0.035 +
      Math.cos(i * 0.7) * 0.02;
    return base * (1 + variation);
  });

  const min = Math.min(...points) * .97;
  const max = Math.max(...points) * 1.03;

  const x = i => 12 + (i / (points.length - 1)) * (width - 24);
  const y = value => height - 12 -
    ((value - min) / (max - min)) * (height - 24);

  ctx.strokeStyle = "#e7eee7";
  ctx.lineWidth = 1;

  for (let i = 0; i < 4; i++) {
    const lineY = 12 + i * 29;
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(width, lineY);
    ctx.stroke();
  }

  ctx.beginPath();

  points.forEach((point, i) => {
    if (i === 0) ctx.moveTo(x(i), y(point));
    else ctx.lineTo(x(i), y(point));
  });

  ctx.strokeStyle = "#28734b";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.lineTo(x(points.length - 1), height);
  ctx.lineTo(x(0), height);
  ctx.closePath();

  ctx.fillStyle = "rgba(40,115,75,.10)";
  ctx.fill();

  ctx.beginPath();
  points.forEach((point, i) => {
    if (i === 0) ctx.moveTo(x(i), y(point));
    else ctx.lineTo(x(i), y(point));
  });

  ctx.fillStyle = "#28734b";

  points.forEach((point, i) => {
    ctx.beginPath();
    ctx.arc(x(i), y(point), 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  $("trendLabel").textContent = `Illustrative ${range}-day trend`;
}

$("compareBtn")?.addEventListener("click", () => {
  renderMarket();
  toast("Sample mandi comparison updated.");
});

$("cropFilter")?.addEventListener("change", renderMarket);
$("trendRange")?.addEventListener("change", renderMarket);

window.addEventListener("resize", () => {
  drawPriceChart($("cropFilter")?.value || "Paddy");
});

/* -------------------- WEATHER INTELLIGENCE -------------------- */

function weatherDescription(code) {
  if (code === 0) return ["Clear sky", "☀"];
  if ([1, 2, 3].includes(code)) return ["Partly cloudy", "⛅"];
  if ([45, 48].includes(code)) return ["Foggy", "🌫"];
  if ([51, 53, 55, 61, 63, 65].includes(code)) return ["Rain", "🌧"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow / ice", "❄"];
  if ([80, 81, 82].includes(code)) return ["Rain showers", "🌦"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈"];
  return ["Weather conditions", "☁"];
}

async function loadWeather(latitude, longitude, place = "Your selected location") {
  const status = $("weatherStatus");

  if (status) status.textContent = "Loading forecast...";

  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");

    url.search = new URLSearchParams({
      latitude,
      longitude,
      current: "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "7"
    }).toString();

    const response = await fetch(url);

    if (!response.ok) throw new Error("Weather service unavailable");

    const data = await response.json();
    const current = data.current;
    const description = weatherDescription(current.weather_code);

    $("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
    $("weatherGlyph").textContent = description[1];
    $("weatherDescription").textContent = description[0];
    $("weatherPlace").textContent = place;
    $("humidity").textContent = `${current.relative_humidity_2m}%`;
    $("rainChance").textContent = `${data.daily.precipitation_probability_max[0]}%`;
    $("windSpeed").textContent = `${current.wind_speed_10m} km/h`;

    $("metricTemp").textContent = `${Math.round(current.temperature_2m)}°C`;
    $("metricWeatherLabel").textContent = description[0];

    const days = data.daily.time.map((date, i) => {
      const condition = weatherDescription(data.daily.weather_code[i]);

      return `
        <div>
          <small>${new Date(date).toLocaleDateString("en-IN", { weekday: "short" })}</small>
          <div style="font-size:20px;margin:8px 0">${condition[1]}</div>
          <b>${Math.round(data.daily.temperature_2m_max[i])}°</b>
          <small>${Math.round(data.daily.temperature_2m_min[i])}°</small>
          <small>Rain ${data.daily.precipitation_probability_max[i]}%</small>
        </div>
      `;
    }).join("");

    $("forecastDays").innerHTML = days;

    const rain = data.daily.precipitation_probability_max[0];

    $("weatherAdvice").textContent = rain >= 60
      ? "High rain probability in the forecast. Review local field drainage and avoid unnecessary spraying. Check official IMD advisories."
      : current.wind_speed_10m >= 30
        ? "Wind conditions are elevated. Secure light farm materials and check official weather advisories before spraying."
        : "Review the forecast before irrigation, spraying and harvesting. This is general planning guidance, not a crop-specific prescription.";

    if (status) status.textContent = "Forecast Loaded";

    toast("Weather forecast updated.");
  } catch (error) {
    if (status) status.textContent = "Forecast unavailable";
    $("weatherAdvice").textContent =
      "Weather data could not be loaded. Check your internet connection and try again.";
    toast("Unable to load weather forecast.");
  }
}

function requestWeatherLocation() {
  if (!navigator.geolocation) {
    toast("Location services are not supported by this browser.");
    return;
  }

  $("weatherStatus").textContent = "Waiting for permission...";

  navigator.geolocation.getCurrentPosition(
    position => {
      weatherCoordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude
      };

      loadWeather(
        weatherCoordinates.latitude,
        weatherCoordinates.longitude,
        "Current device location"
      );
    },
    () => {
      $("weatherStatus").textContent = "Location permission unavailable";
      toast("Allow location access or try again.");
    },
    { enableHighAccuracy: false, timeout: 12000 }
  );
}

$("locateWeather")?.addEventListener("click", requestWeatherLocation);

$("refreshWeather")?.addEventListener("click", () => {
  if (weatherCoordinates) {
    loadWeather(
      weatherCoordinates.latitude,
      weatherCoordinates.longitude
    );
  } else {
    requestWeatherLocation();
  }
});

/* -------------------- FARMTRADE MARKETPLACE -------------------- */

function renderListings() {
  const container = $("listingList");
  if (!container) return;

  $("listingCount").textContent =
    `${listings.length} listing${listings.length === 1 ? "" : "s"}`;

  $("officerListings").textContent = listings.length;

  if (!listings.length) {
    container.innerHTML =
      '<div class="empty">No listings yet. Create the first demo listing.</div>';
    return;
  }

  container.innerHTML = listings.map(item => `
    <article>
      <div style="display:flex;justify-content:space-between;gap:10px">
        <b>${escapeHTML(item.crop)}</b>
        <span class="tag green">${escapeHTML(item.grade)}</span>
      </div>
      <p style="margin:8px 0;color:#78857c;font-size:11px">
        ${escapeHTML(item.location)}
      </p>
      <div style="display:flex;justify-content:space-between;gap:10px">
        <span>${escapeHTML(item.qty)} Qtl</span>
        <b>${money(item.price)} / Qtl</b>
      </div>
      <p class="micro-note">Available until ${formatDate(item.until)}</p>
      <button class="text-link" data-enquiry="${escapeHTML(item.id)}">
        Register demo enquiry →
      </button>
    </article>
  `).join("");
}

$("listingForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const item = {
    id: createId(),
    crop: $("listCrop").value.trim(),
    qty: Number($("listQty").value),
    price: Number($("listPrice").value),
    grade: $("listGrade").value,
    until: $("listUntil").value,
    location: $("listLocation").value.trim(),
    created: new Date().toISOString()
  };

  if (!item.crop || item.qty <= 0 || item.price <= 0 || !item.location) {
    toast("Please enter valid listing details.");
    return;
  }

  listings.unshift(item);
  saveStore(STORAGE.listings, listings);

  event.target.reset();
  renderListings();

  addAlert(
    "Crop listing created",
    `${item.crop} listing saved on this device.`,
    "marketplace"
  );

  toast("Demo listing published successfully.");
});

$("listingList")?.addEventListener("click", event => {
  const button = event.target.closest("[data-enquiry]");
  if (!button) return;

  const item = listings.find(x => x.id === button.dataset.enquiry);
  if (!item) return;

  addAlert(
    "Demo buyer enquiry",
    `Enquiry recorded locally for ${item.crop}. No buyer was contacted.`,
    "marketplace"
  );

  toast("Demo enquiry recorded locally. No buyer was contacted.");
});

/* -------------------- CROP IMAGE PREVIEW -------------------- */

$("leafFile")?.addEventListener("change", event => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast("Please choose an image file.");
    return;
  }

  if (file.size > 8 * 1024 * 1024) {
    toast("Please choose an image smaller than 8 MB.");
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    $("leafPreview").src = reader.result;
    $("leafPreview").hidden = false;

    $("diagnosis").innerHTML = `
      <b>Image ready for analysis</b>
      <p>Your image preview is available. No disease diagnosis has been made.</p>
    `;
  };

  reader.readAsDataURL(file);
});

$("analyseBtn")?.addEventListener("click", () => {
  if (!$("leafFile")?.files?.length) {
    toast("Upload a crop image first.");
    return;
  }

  $("diagnosis").innerHTML = `
    <b>AI model not connected</b>
    <p>
      Your image is selected, but this prototype has no verified
      crop-disease detection model connected. We will not invent a
      disease name or recommend pesticides without model evidence.
      Consult a local agriculture officer for diagnosis.
    </p>
  `;
});

/* -------------------- PROCUREMENT BOOKING -------------------- */

function generateToken() {
  const year = new Date().getFullYear();
  const serial = String(Date.now()).slice(-6);
  return `FD-${year}-${serial}`;
}

function renderBookings() {
  const body = $("bookingRows");

  $("metricBookings").textContent = bookings.length;
  $("bookingCountLabel").textContent =
    `${bookings.length} record${bookings.length === 1 ? "" : "s"}`;
  $("officerTotal").textContent = bookings.length;

  if (!body) return;

  if (!bookings.length) {
    body.innerHTML =
      '<tr><td colspan="5" class="empty">No bookings created.</td></tr>';
    $("officerRows").innerHTML =
      '<tr><td colspan="5" class="empty">No records.</td></tr>';
    updateQueueDisplay();
    return;
  }

  body.innerHTML = bookings.map(item => `
    <tr>
      <td><b>${escapeHTML(item.token)}</b></td>
      <td>${escapeHTML(item.crop)}</td>
      <td>${escapeHTML(item.centre)}</td>
      <td>${formatDate(item.date)} / ${escapeHTML(item.shift)}</td>
      <td>${escapeHTML(item.status)}</td>
    </tr>
  `).join("");

  $("officerRows").innerHTML = bookings.map(item => `
    <tr>
      <td><b>${escapeHTML(item.token)}</b></td>
      <td>${escapeHTML(item.name)}</td>
      <td>${escapeHTML(item.crop)}</td>
      <td>${item.qty} Qtl</td>
      <td>
        <button class="text-link" data-call="${escapeHTML(item.token)}">
          Update status
        </button>
      </td>
    </tr>
  `).join("");

  updateQueueDisplay();
}

function updateQueueDisplay() {
  const waiting = bookings.filter(x => x.status === "Waiting");
  const serving = bookings.find(x => x.status === "Called");

  $("latestToken").textContent = currentToken || "—";

  const latest = bookings.find(x => x.token === currentToken);

  $("latestStatus").textContent = latest
    ? latest.status
    : "No booking yet";

  $("nowServing").textContent = serving ? serving.token : "—";
  $("aheadCount").textContent = waiting.length;
  $("waitEstimate").textContent =
    waiting.length ? `${waiting.length * 15} min*` : "—";

  $("queueState").textContent = queuePaused ? "Paused" :
    bookings.length ? "Active" : "Idle";

  $("advanceQueue").textContent = queuePaused
    ? "Queue Paused"
    : "Advance Demo Queue";
}

$("bookingForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const booking = {
    token: generateToken(),
    name: $("farmerName").value.trim(),
    mobile: $("farmerMobile").value.trim(),
    crop: $("bookingCrop").value,
    qty: Number($("bookingQty").value),
    vehicle: $("vehicleNo").value.trim(),
    centre: $("centre").value.trim(),
    date: $("bookingDate").value,
    shift: $("bookingShift").value,
    status: "Waiting",
    created: new Date().toISOString()
  };

  if (!booking.name || !/^[0-9]{10}$/.test(booking.mobile) ||
      booking.qty <= 0 || !booking.centre || !booking.date) {
    toast("Check all required booking details.");
    return;
  }

  if (booking.date < new Date().toISOString().slice(0, 10)) {
    toast("Choose today or a future date.");
    return;
  }

  bookings.push(booking);
  currentToken = booking.token;

  saveStore(STORAGE.bookings, bookings);

  $("bookingResult").innerHTML = `
    <b>Demo token generated successfully</b>
    <p style="margin-top:8px">Token: <strong>${escapeHTML(booking.token)}</strong></p>
    <p>Farmer: ${escapeHTML(booking.name)}</p>
    <p>Crop: ${escapeHTML(booking.crop)} · ${booking.qty} Qtl</p>
    <p>Centre: ${escapeHTML(booking.centre)}</p>
    <p>Status: Waiting</p>
    <p class="micro-note">Saved only in this browser. This is not an official mandi booking.</p>
  `;

  renderBookings();

  addAlert(
    "Demo slot booking created",
    `Token ${booking.token} is waiting in the local demo queue.`,
    "booking"
  );

  toast("Your demo token has been generated.");
});

function advanceQueue() {
  if (queuePaused) {
    toast("Queue is paused.");
    return;
  }

  const current = bookings.find(x => x.status === "Called");

  if (current) {
    current.status = "Completed";
  }

  const next = bookings.find(x => x.status === "Waiting");

  if (next) {
    next.status = "Called";
    currentToken = next.token;

    addAlert(
      "Token called",
      `Demo token ${next.token} has been called.`,
      "queue"
    );
  } else {
    addAlert(
      "Queue update",
      "No waiting demo tokens remain.",
      "queue"
    );
  }

  saveStore(STORAGE.bookings, bookings);
  renderBookings();
}

$("advanceQueue")?.addEventListener("click", advanceQueue);
$("officerCall")?.addEventListener("click", advanceQueue);

$("toggleQueue")?.addEventListener("click", () => {
  queuePaused = !queuePaused;
  saveStore(STORAGE.queue, queuePaused);

  $("toggleQueue").textContent = queuePaused
    ? "Resume Queue"
    : "Pause Queue";

  updateQueueDisplay();
  toast(queuePaused ? "Demo queue paused." : "Demo queue resumed.");
});

$("officerRows")?.addEventListener("click", event => {
  const button = event.target.closest("[data-call]");
  if (!button) return;

  const booking = bookings.find(x => x.token === button.dataset.call);
  if (!booking) return;

  booking.status = booking.status === "Completed"
    ? "Completed"
    : "Called";

  currentToken = booking.token;

  saveStore(STORAGE.bookings, bookings);
  renderBookings();

  addAlert(
    "Officer status update",
    `${booking.token} status updated to ${booking.status}.`,
    "queue"
  );

  toast("Demo booking status updated.");
});

/* -------------------- PAYMENT TRACKING -------------------- */

$("trackBtn")?.addEventListener("click", () => {
  const token = $("trackToken").value.trim().toUpperCase();
  const booking = bookings.find(x => x.token.toUpperCase() === token);

  if (!token) {
    toast("Enter your demo token.");
    return;
  }

  if (!booking) {
    $("trackingResult").innerHTML =
      '<div class="empty">Token not found in this browser. Check the token and try again.</div>';
    return;
  }

  const stages = ["Booking Created", "Waiting", "Called", "Completed"];
  const currentStage = booking.status === "Completed" ? 3 :
    booking.status === "Called" ? 2 : 1;

  $("trackingResult").innerHTML = `
    <b>${escapeHTML(booking.token)}</b>
    <p style="margin:8px 0">
      ${escapeHTML(booking.crop)} · ${booking.qty} Qtl
    </p>
    <p>Centre: ${escapeHTML(booking.centre)}</p>
    <p>Current stage: <b>${escapeHTML(booking.status)}</b></p>
    <div style="margin-top:15px">
      ${stages.map((stage, index) => `
        <p style="padding:7px 0;color:${index <= currentStage ? "#28734b" : "#9aa49c"}">
          ${index <= currentStage ? "●" : "○"} ${stage}
        </p>
      `).join("")}
    </div>
    <p class="micro-note">
      Payment settlement is not connected. No payment status or amount is verified.
    </p>
  `;
});

/* -------------------- KISAAN VAANI -------------------- */

const answers = {
  en: {
    greeting: "Hello! I can guide you to market prices, weather, crop listings, booking and government schemes. Choose a section from the menu.",
    market: "Open Mandi Intelligence to compare the illustrative mandi records. These are sample prices, not live market data.",
    weather: "Open Weather Intelligence and allow location access to retrieve a forecast from Open-Meteo.",
    booking: "Open Slot Booking & Queue. Fill in your details and generate a demo token saved in this browser.",
    schemes: "Open Government Schemes to visit the official PM-KISAN, PMFBY and e-NAM portals.",
    payment: "Use Payment Tracking with a demo token. Actual procurement payments are not connected.",
    default: "I can help with market, weather, booking, schemes and payment tracking. Try asking about one of these topics."
  },
  te: {
    greeting: "నమస్కారం! మార్కెట్ ధరలు, వాతావరణం, పంట అమ్మకాలు, బుకింగ్ మరియు ప్రభుత్వ పథకాల గురించి ఈ ప్లాట్‌ఫారమ్‌లో తెలుసుకోవచ్చు.",
    market: "మండి ఇంటెలిజెన్స్ విభాగంలో నమూనా మార్కెట్ ధరలను పోల్చండి. ఇవి ప్రత్యక్ష ధరలు కావు.",
    weather: "వాతావరణ విభాగాన్ని తెరిచి లొకేషన్ అనుమతి ఇస్తే Open-Meteo ద్వారా వాతావరణ సమాచారం పొందవచ్చు.",
    booking: "స్లాట్ బుకింగ్ విభాగంలో వివరాలు నమోదు చేసి ఈ పరికరంలో డెమో టోకెన్ సృష్టించండి.",
    schemes: "ప్రభుత్వ పథకాల విభాగంలో PM-KISAN, PMFBY, e-NAM అధికారిక వెబ్‌సైట్లను చూడండి.",
    payment: "డెమో టోకెన్‌తో పేమెంట్ ట్రాకింగ్ చూడవచ్చు. నిజమైన చెల్లింపుల సమాచారం అనుసంధానం కాలేదు.",
    default: "మార్కెట్ ధరలు, వాతావరణం, బుకింగ్, పథకాలు లేదా చెల్లింపుల గురించి అడగండి."
  },
  hi: {
    greeting: "नमस्ते! आप बाजार भाव, मौसम, फसल लिस्टिंग, बुकिंग और सरकारी योजनाओं के बारे में जानकारी प्राप्त कर सकते हैं।",
    market: "मंडी इंटेलिजेंस में नमूना बाजार भाव की तुलना करें। ये लाइव कीमतें नहीं हैं।",
    weather: "मौसम अनुभाग खोलें और Open-Meteo पूर्वानुमान के लिए स्थान की अनुमति दें।",
    booking: "स्लॉट बुकिंग में विवरण भरें और इस ब्राउज़र में डेमो टोकन बनाएं।",
    schemes: "सरकारी योजनाओं में PM-KISAN, PMFBY और e-NAM के आधिकारिक पोर्टल देखें।",
    payment: "डेमो टोकन से भुगतान ट्रैकिंग देखें। वास्तविक भुगतान प्रणाली जुड़ी नहीं है।",
    default: "बाजार, मौसम, बुकिंग, योजनाओं या भुगतान के बारे में पूछें।"
  }
};

function getAssistantAnswer(question, language) {
  const q = question.toLowerCase();
  const set = answers[language] || answers.en;

  if (!q.trim()) return set.greeting;

  if (/market|price|mandi|ధర|మార్కెట్|मंडी|भाव/.test(q)) return set.market;
  if (/weather|rain|temperature|వాతావరణ|వర్షం|मौसम|बारिश/.test(q)) return set.weather;
  if (/book|slot|token|బుకింగ్|టోకెన్|बुकिंग|टोकन/.test(q)) return set.booking;
  if (/scheme|government|pm-kisan|పథకం|ప్రభుత్వ|योजना|सरकार/.test(q)) return set.schemes;
  if (/payment|money|పేమెంట్|చెల్లింపు|भुगतान|पैसा/.test(q)) return set.payment;

  return set.default;
}

$("askBtn")?.addEventListener("click", () => {
  const question = $("question").value;
  const language = $("voiceLang").value.split("-")[0];

  $("assistantAnswer").textContent =
    getAssistantAnswer(question, language);
});

$("voiceBtn")?.addEventListener("click", () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    toast("Speech recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = $("voiceLang").value;
  recognition.interimResults = false;

  recognition.onstart = () => toast("Listening...");
  recognition.onerror = () => toast("Voice input unavailable. Try typing.");
  recognition.onresult = event => {
    $("question").value = event.results[0][0].transcript;
    $("askBtn").click();
  };

  recognition.start();
});

/* -------------------- SMART ALERTS -------------------- */

function renderAlerts() {
  const list = $("alertList");
  if (!list) return;

  const unread = alerts.filter(alert => !alert.read).length;

  $("alertBadge").textContent = unread;
  $("navAlertCount").textContent = unread;
  $("metricAlerts").textContent = unread;

  if (!alerts.length) {
    list.innerHTML = '<div class="empty">No alerts yet.</div>';
    return;
  }

  list.innerHTML = alerts.map(alert => `
    <article style="opacity:${alert.read ? ".65" : "1"}">
      <div style="display:flex;justify-content:space-between;gap:12px">
        <b>${escapeHTML(alert.title)}</b>
        <small>${formatDate(alert.date)}</small>
      </div>
      <p style="margin-top:5px;color:#78857c;font-size:11px">
        ${escapeHTML(alert.message)}
      </p>
      ${!alert.read ? '<span class="tag green" style="margin-top:8px">NEW</span>' : ""}
    </article>
  `).join("");
}

$("clearAlerts")?.addEventListener("click", () => {
  alerts = alerts.filter(alert => !alert.read);
  saveStore(STORAGE.alerts, alerts);
  renderAlerts();
  toast("Read alerts cleared.");
});

/* -------------------- LANGUAGE CONTROL -------------------- */

$("language")?.addEventListener("change", event => {
  const language = event.target.value;

  const labels = {
    en: "Language set to English.",
    te: "భాష తెలుగుకు మార్చబడింది.",
    hi: "भाषा हिंदी में बदल दी गई है।"
  };

  toast(labels[language] || labels.en);
});

/* -------------------- INITIALIZATION -------------------- */

function initializeApp() {
  updateNavigation();

  renderMarket();
  renderListings();
  renderBookings();
  renderAlerts();

  $("toggleQueue").textContent = queuePaused
    ? "Resume Queue"
    : "Pause Queue";

  const today = new Date().toISOString().slice(0, 10);

  if ($("bookingDate")) {
    $("bookingDate").min = today;
  }

  if ($("listUntil")) {
    $("listUntil").min = today;
  }

  if ($("metricBookings")) {
    $("metricBookings").textContent = bookings.length;
  }

  if ($("officerListings")) {
    $("officerListings").textContent = listings.length;
  }

  console.log("FarmDirect 2.0 initialized successfully.");
}

initializeApp();
