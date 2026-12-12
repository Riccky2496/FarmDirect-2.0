
/* =========================================================
   FARMDIRECT 2.0 — APPLICATION ENGINE
   Frontend demo · Local browser storage
   Languages and voice handled by voice.js
   Market prices are illustrative, not live.
========================================================= */

"use strict";

(() => {
  const $ = id => document.getElementById(id);

  const STORAGE = {
    bookings: "farmdirect_bookings_v1",
    listings: "farmdirect_listings_v1",
    alerts: "farmdirect_alerts_v1",
    queue: "farmdirect_queue_v1"
  };

  const safeRead = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  };

  const safeSave = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      toast("Storage unavailable. Your change may not be saved.");
      return false;
    }
  };

  let bookings = safeRead(STORAGE.bookings, []);
  let listings = safeRead(STORAGE.listings, []);
  let alerts = safeRead(STORAGE.alerts, []);
  let queuePaused = safeRead(STORAGE.queue, false);
  let currentToken = null;
  let weatherCoordinates = null;

  if (!Array.isArray(bookings)) bookings = [];
  if (!Array.isArray(listings)) listings = [];
  if (!Array.isArray(alerts)) alerts = [];
  if (typeof queuePaused !== "boolean") queuePaused = false;

  /* -------------------- UTILITIES -------------------- */

  function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN");
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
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
      Math.random().toString(36).slice(2, 7).toUpperCase();
  }

  function formatDate(date) {
    if (!date) return "—";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "—";

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function todayLocal() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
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
    safeSave(STORAGE.alerts, alerts);
    renderAlerts();
  }

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  /* -------------------- NAVIGATION -------------------- */

  const pageNames = {
    overview: "Farmer Overview",
    market: "Mandi Intelligence",
    weather: "Weather Intelligence",
    trade: "FarmTrade Marketplace",
    doctor: "Crop Doctor",
    schemes: "Government Schemes",
    procurement: "Slot Booking & Queue",
    tracking: "Payment Tracking",
    assistant: "Kisaan Vaani",
    alerts: "Smart Alerts",
    officer: "Officer Desk"
  };

  function updateNavigation() {
    const section = location.hash.replace("#", "") || "overview";

    document.querySelectorAll("#mainNav .nav").forEach(link => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${section}`
      );
    });

    setText("pageTitle", pageNames[section] || "Farmer Overview");
    $("sidebar")?.classList.remove("open");
  }

  window.addEventListener("hashchange", updateNavigation);

  $("menuBtn")?.addEventListener("click", () => {
    $("sidebar")?.classList.toggle("open");
  });

  $("alertsBtn")?.addEventListener("click", () => {
    location.hash = "#alerts";
    alerts = alerts.map(item => ({ ...item, read: true }));
    safeSave(STORAGE.alerts, alerts);
    renderAlerts();
  });

  /* -------------------- MARKET INTELLIGENCE -------------------- */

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
      b.modal - b.transport > a.modal - a.transport ? b : a
    );

    const summary = $("marketSummary");
    if (summary) {
      summary.innerHTML = `
        <div><small>Best indicative net / Qtl</small>
          <b>${money(best.modal - best.transport)}</b></div>
        <div><small>Suggested mandi</small>
          <b>${escapeHTML(best.mandi)}</b></div>
        <div><small>Transport estimate / Qtl</small>
          <b>${money(best.transport)}</b></div>
      `;
    }

    setText("metricPrice", money(best.modal));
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
    const ratio = Math.max(1, window.devicePixelRatio || 1);

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const range = Number($("trendRange")?.value || 7);
    const data = marketData[crop] || marketData.Paddy;
    const base = data[0].modal;

    const points = Array.from({ length: range }, (_, i) => {
      const variation = Math.sin(i * 1.4) * .035 +
        Math.cos(i * .7) * .02;
      return base * (1 + variation);
    });

    const min = Math.min(...points) * .97;
    const max = Math.max(...points) * 1.03;
    const span = Math.max(1, max - min);

    const x = i => 12 + (i / Math.max(1, points.length - 1)) * (width - 24);
    const y = value => height - 12 -
      ((value - min) / span) * (height - 24);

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

    points.forEach((point, i) => {
      ctx.beginPath();
      ctx.arc(x(i), y(point), 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#28734b";
      ctx.fill();
    });

    setText("trendLabel", `Illustrative ${range}-day trend`);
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

  async function loadWeather(latitude, longitude, place = "Selected location") {
    setText("weatherStatus", "Loading forecast...");

    try {
      const url = new URL("https://api.open-meteo.com/v1/forecast");

      url.search = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto",
        forecast_days: "7"
      }).toString();

      const response = await fetch(url);
      if (!response.ok) throw new Error("Weather service unavailable");

      const data = await response.json();
      if (!data.current || !data.daily) throw new Error("Invalid weather response");

      const current = data.current;
      const description = weatherDescription(current.weather_code);
      const rain = data.daily.precipitation_probability_max?.[0] ?? 0;

      setText("temperature", `${Math.round(current.temperature_2m)}°C`);
      setText("weatherGlyph", description[1]);
      setText("weatherDescription", description[0]);
      setText("weatherPlace", place);
      setText("humidity", `${current.relative_humidity_2m}%`);
      setText("rainChance", `${rain}%`);
      setText("windSpeed", `${current.wind_speed_10m} km/h`);

      setText("metricTemp", `${Math.round(current.temperature_2m)}°C`);
      setText("metricWeatherLabel", description[0]);

      const forecast = $("forecastDays");
      if (forecast) {
        forecast.innerHTML = data.daily.time.map((date, i) => {
          const condition = weatherDescription(data.daily.weather_code[i]);
          const day = new Date(`${date}T12:00:00`).toLocaleDateString(
            "en-IN", { weekday: "short" }
          );

          return `
            <div>
              <small>${day}</small>
              <div style="font-size:20px;margin:8px 0">${condition[1]}</div>
              <b>${Math.round(data.daily.temperature_2m_max[i])}°</b>
              <small>${Math.round(data.daily.temperature_2m_min[i])}°</small>
              <small>Rain ${data.daily.precipitation_probability_max[i] ?? 0}%</small>
            </div>
          `;
        }).join("");
      }

      const advice = rain >= 60
        ? "High rain probability in the forecast. Review field drainage and avoid unnecessary spraying. Check official IMD advisories."
        : current.wind_speed_10m >= 30
          ? "Wind conditions are elevated. Secure light farm materials and check official weather advisories before spraying."
          : "Review the forecast before irrigation, spraying and harvesting. This is general planning guidance, not a crop-specific prescription.";

      setText("weatherAdvice", advice);
      setText("weatherStatus", "Forecast Loaded");
      toast("Weather forecast updated.");
    } catch (error) {
      console.error("Weather error:", error);
      setText("weatherStatus", "Forecast unavailable");
      setText(
        "weatherAdvice",
        "Weather data could not be loaded. Check your internet connection and try again."
      );
      toast("Unable to load weather forecast.");
    }
  }

  function requestWeatherLocation() {
    if (!navigator.geolocation) {
      toast("Location services are not supported by this browser.");
      return;
    }

    setText("weatherStatus", "Waiting for permission...");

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
      error => {
        console.warn("Location error:", error);
        setText("weatherStatus", "Location permission unavailable");
        toast("Allow location access or try again.");
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  }

  $("locateWeather")?.addEventListener("click", requestWeatherLocation);

  $("refreshWeather")?.addEventListener("click", () => {
    if (weatherCoordinates) {
      loadWeather(
        weatherCoordinates.latitude,
        weatherCoordinates.longitude,
        "Current device location"
      );
    } else {
      requestWeatherLocation();
    }
  });

  /* -------------------- FARMTRADE MARKETPLACE -------------------- */

  function renderListings() {
    const container = $("listingList");
    if (!container) return;

    setText("listingCount", listings.length);
    setText("officerListings", listings.length);

    if (!listings.length) {
      container.innerHTML =
        '<div class="empty">No local demo listings yet.</div>';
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
        <button class="text-link" type="button"
          data-enquiry="${escapeHTML(item.id)}">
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

    if (!item.crop || !Number.isFinite(item.qty) || item.qty <= 0 ||
        !Number.isFinite(item.price) || item.price <= 0 ||
        !item.location || !item.until) {
      toast("Please enter valid listing details.");
      return;
    }

    if (item.until < todayLocal()) {
      toast("Choose today or a future availability date.");
      return;
    }

    listings.unshift(item);
    safeSave(STORAGE.listings, listings);
    event.target.reset();
    setMinimumDates();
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
      event.target.value = "";
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      toast("Please choose an image smaller than 8 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const preview = $("leafPreview");
      if (preview) {
        preview.src = reader.result;
        preview.hidden = false;
      }

      const diagnosis = $("diagnosis");
      if (diagnosis) {
        diagnosis.textContent =
          "Image preview ready. No disease diagnosis has been made.";
      }
    };

    reader.onerror = () => toast("Unable to read this image.");
    reader.readAsDataURL(file);
  });

  $("analyseBtn")?.addEventListener("click", () => {
    if (!$("leafFile")?.files?.length) {
      toast("Upload a crop image first.");
      return;
    }

    const diagnosis = $("diagnosis");
    if (diagnosis) {
      diagnosis.innerHTML = `
        <b>AI model not connected</b>
        <p>
          Your image is selected, but this prototype has no validated
          crop-disease detection model connected. No disease diagnosis
          or pesticide recommendation can be provided here.
          Consult a local agriculture officer.
        </p>
      `;
    }
  });

  /* -------------------- PROCUREMENT BOOKING -------------------- */

  function generateToken() {
    const year = new Date().getFullYear();
    return `FD-${year}-${createId().slice(-6)}`;
  }

  function renderBookings() {
    const body = $("bookingRows");

    setText("metricBookings", bookings.length);
    setText("bookingCountLabel",
      `${bookings.length} record${bookings.length === 1 ? "" : "s"}`);
    setText("officerTotal", bookings.length);

    if (!body) return;

    if (!bookings.length) {
      body.innerHTML =
        '<tr><td colspan="5" class="empty-cell">No bookings created.</td></tr>';
      setText("officerRows", "");
      if ($("officerRows")) {
        $("officerRows").innerHTML =
          '<tr><td colspan="5" class="empty-cell">No records.</td></tr>';
      }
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

    const officerBody = $("officerRows");
    if (officerBody) {
      officerBody.innerHTML = bookings.map(item => `
        <tr>
          <td><b>${escapeHTML(item.token)}</b></td>
          <td>${escapeHTML(item.name)}</td>
          <td>${escapeHTML(item.crop)}</td>
          <td>${Number(item.qty)} Qtl</td>
          <td>
            <button class="text-link" type="button"
              data-call="${escapeHTML(item.token)}">
              Update status
            </button>
          </td>
        </tr>
      `).join("");
    }

    updateQueueDisplay();
  }

  function updateQueueDisplay() {
    const waiting = bookings.filter(x => x.status === "Waiting");
    const serving = bookings.find(x => x.status === "Called");
    const latest = bookings.find(x => x.token === currentToken);

    setText("latestToken", currentToken || "—");
    setText("latestStatus", latest ? latest.status : "No booking yet");
    setText("nowServing", serving ? serving.token : "—");
    setText("aheadCount", waiting.length);
    setText("waitEstimate", waiting.length ? `${waiting.length * 15} min*` : "—");

    setText("queueState", queuePaused ? "Paused" :
      bookings.length ? "Active" : "Idle");

    setText("advanceQueue", queuePaused
      ? "Queue Paused"
      : "Advance Demo Queue");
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

    if (!booking.name ||
        !/^[0-9]{10}$/.test(booking.mobile) ||
        !Number.isFinite(booking.qty) || booking.qty <= 0 ||
        !booking.centre || !booking.date) {
      toast("Check all required booking details.");
      return;
    }

    if (booking.date < todayLocal()) {
      toast("Choose today or a future date.");
      return;
    }

    bookings.push(booking);
    currentToken = booking.token;
    safeSave(STORAGE.bookings, bookings);

    const result = $("bookingResult");
    if (result) {
      result.innerHTML = `
        <b>Demo token generated successfully</b>
        <p style="margin-top:8px">Token: <strong>${escapeHTML(booking.token)}</strong></p>
        <p>Farmer: ${escapeHTML(booking.name)}</p>
        <p>Crop: ${escapeHTML(booking.crop)} · ${booking.qty} Qtl</p>
        <p>Centre: ${escapeHTML(booking.centre)}</p>
        <p>Status: Waiting</p>
        <p class="micro-note">
          Saved only in this browser. This is not an official mandi booking.
        </p>
      `;
    }

    renderBookings();

    addAlert(
      "Demo slot booking created",
      `Token ${booking.token} is waiting in the local demo queue.`,
      "booking"
    );

    event.target.reset();
    setMinimumDates();
    toast("Your demo token has been generated.");
  });

  function advanceQueue() {
    if (queuePaused) {
      toast("Queue is paused.");
      return;
    }

    const current = bookings.find(x => x.status === "Called");
    if (current) current.status = "Completed";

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

    safeSave(STORAGE.bookings, bookings);
    renderBookings();
  }

  $("advanceQueue")?.addEventListener("click", advanceQueue);
  $("officerCall")?.addEventListener("click", advanceQueue);

  $("toggleQueue")?.addEventListener("click", () => {
    queuePaused = !queuePaused;
    safeSave(STORAGE.queue, queuePaused);

    setText("toggleQueue", queuePaused ? "Resume Queue" : "Pause Queue");
    updateQueueDisplay();
    toast(queuePaused ? "Demo queue paused." : "Demo queue resumed.");
  });

  $("officerRows")?.addEventListener("click", event => {
    const button = event.target.closest("[data-call]");
    if (!button) return;

    const booking = bookings.find(x => x.token === button.dataset.call);
    if (!booking) return;

    if (booking.status !== "Completed") {
      booking.status = "Called";
      currentToken = booking.token;
    }

    safeSave(STORAGE.bookings, bookings);
    renderBookings();

    addAlert(
      "Officer status update",
      `${booking.token} status updated to ${booking.status}.`,
      "queue"
    );

    toast("Demo booking status updated.");
  });

  /* -------------------- PAYMENT / TOKEN TRACKING -------------------- */

  $("trackBtn")?.addEventListener("click", () => {
    const token = $("trackToken")?.value.trim().toUpperCase();

    if (!token) {
      toast("Enter your demo token.");
      return;
    }

    const booking = bookings.find(
      x => String(x.token).toUpperCase() === token
    );

    const output = $("trackingResult");
    if (!output) return;

    if (!booking) {
      output.innerHTML =
        '<div class="empty">Token not found in this browser. Check the token and try again.</div>';
      return;
    }

    const stages = ["Booking Created", "Waiting", "Called", "Completed"];
    const currentStage = booking.status === "Completed" ? 3 :
      booking.status === "Called" ? 2 : 1;

    output.innerHTML = `
      <b>${escapeHTML(booking.token)}</b>
      <p style="margin:8px 0">
        ${escapeHTML(booking.crop)} · ${Number(booking.qty)} Qtl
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

  /* -------------------- SMART ALERTS -------------------- */

  function renderAlerts() {
    const list = $("alertList");
    const unread = alerts.filter(item => !item.read).length;

    setText("alertBadge", unread);
    setText("navAlertCount", unread);
    setText("metricAlerts", unread);

    if (!list) return;

    if (!alerts.length) {
      list.innerHTML = '<div class="empty">No alerts yet.</div>';
      return;
    }

    list.innerHTML = alerts.map(item => `
      <article style="opacity:${item.read ? ".65" : "1"}">
        <div style="display:flex;justify-content:space-between;gap:12px">
          <b>${escapeHTML(item.title)}</b>
          <small>${formatDate(item.date)}</small>
        </div>
        <p style="margin-top:5px;color:#78857c;font-size:11px">
          ${escapeHTML(item.message)}
        </p>
        ${!item.read ? '<span class="tag green" style="margin-top:8px">NEW</span>' : ""}
      </article>
    `).join("");
  }

  $("clearAlerts")?.addEventListener("click", () => {
    alerts = alerts.filter(item => !item.read);
    safeSave(STORAGE.alerts, alerts);
    renderAlerts();
    toast("Read alerts cleared.");
  });

  /* -------------------- LANGUAGE CONTROL -------------------- */

  $("language")?.addEventListener("change", event => {
    const labels = {
      en: "Language set to English.",
      te: "భాష తెలుగుకు మార్చబడింది.",
      hi: "भाषा हिंदी में बदल दी गई है।",
      ta: "மொழி தமிழுக்கு மாற்றப்பட்டது.",
      kn: "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಲಾಗಿದೆ.",
      ml: "ഭാഷ മലയാളത്തിലേക്ക് മാറ്റി."
    };

    toast(labels[event.target.value] || labels.en);
  });

  /* -------------------- INITIALIZATION -------------------- */

  function setMinimumDates() {
    const today = todayLocal();
    if ($("bookingDate")) $("bookingDate").min = today;
    if ($("listUntil")) $("listUntil").min = today;
  }

  function initializeApp() {
    updateNavigation();
    renderMarket();
    renderListings();
    renderBookings();
    renderAlerts();
    setMinimumDates();

    setText(
      "toggleQueue",
      queuePaused ? "Resume Queue" : "Pause Queue"
    );

    console.log("FarmDirect 2.0 application initialized.");
  }

  initializeApp();
})();
