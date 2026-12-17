// Fasal Grid browser logic: location selection, API calls, map and dashboard rendering.

let selected = null;
let map = null;
let marker = null;

const $ = (id) => document.getElementById(id);
// Elements that receive live data stop using their static translation.
["locationName","updatedAt","weatherDescription"].forEach(id => new MutationObserver((_, o) => {
  const el = $(id);
  if (![el.dataset.en, el.dataset.ur].includes(el.textContent)) { el.removeAttribute("data-en"); o.disconnect(); }
}).observe($(id), {childList: true}));
const unavailable = "Unavailable";

function weatherText(code) {
  if (code === null || code === undefined) return "Conditions unavailable";
  if (code === 0) return "Clear sky";
  if ([1,2,3].includes(code)) return "Partly cloudy";
  if ([45,48].includes(code)) return "Fog";
  if ([51,53,55,56,57].includes(code)) return "Drizzle";
  if ([61,63,65,66,67].includes(code)) return "Rain";
  if ([71,73,75,77].includes(code)) return "Snow";
  if ([80,81,82].includes(code)) return "Rain showers";
  if ([85,86].includes(code)) return "Snow showers";
  if ([95,96,99].includes(code)) return "Thunderstorm";
  return "Variable conditions";
}

function fmt(value, unit="", digits=0) {
  return value === null || value === undefined ? unavailable : `${Number(value).toFixed(digits)}${unit}`;
}

function setStatus(message, isError=false) {
  $("statusMessage").textContent = message;
  $("statusMessage").classList.toggle("error", isError);
}


// --------------------------------------------------
// MAP INITIALIZATION
// --------------------------------------------------

function initMap(lat, lon) {

  if (!map) {

    map = L.map("map", {
      scrollWheelZoom: false
    }).setView([lat, lon], 9);

    // NASA satellite imagery
    const satellite = L.tileLayer(
      "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/default/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg",
      {
        tileSize: 256,
        maxZoom: 9,
        attribution: "Imagery: NASA GIBS / VIIRS"
      }
    ).addTo(map);

    // Transparent geographical boundaries and city labels
    const boundaries = L.tileLayer(
      "https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        attribution: "Boundaries and Labels: Esri"
      }
    ).addTo(map);

    // Layer controls
    L.control.layers(
      {
        "Satellite Imagery": satellite
      },
      {
        "Cities & Boundaries": boundaries
      },
      {
        collapsed: true
      }
    ).addTo(map);

  } else {

    map.setView([lat, lon], 9);

  }

  if (marker) marker.remove();

  marker = L.marker([lat, lon]).addTo(map);

  setTimeout(() => map.invalidateSize(), 200);
}


// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

async function loadDashboard() {

  if (!selected) return;

  setStatus("Retrieving live weather and generating crop guidance…");

  $("locationName").textContent = selected.label;

  initMap(selected.lat, selected.lon);

  const params = new URLSearchParams({
    lat: selected.lat,
    lon: selected.lon,
    crop: $("cropSelect").value,
    stage: $("stageSelect").value
  });

  try {

    const response = await fetch(`/api/dashboard?${params}`);

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Unable to load dashboard.");

    renderWeather(data.weather);

    renderRecommendations(data.recommendations, data.weather.days);

    setStatus("Dashboard updated using the latest available API response.");

  } catch (error) {

    setStatus(error.message, true);

    $("weatherDescription").textContent = "Weather data unavailable";

  }
}


// --------------------------------------------------
// WEATHER
// --------------------------------------------------

function renderWeather(weather) {

  const c = weather.current || {};

  $("currentTemp").textContent = fmt(c.temperature, "°C");
  $("weatherDescription").textContent = weatherText(c.code);

  $("weatherIcon").textContent =
    c.code === 0 ? "☀" : ([95,96,99].includes(c.code) ? "⛈" : "☁");

  $("feelsLike").textContent = fmt(c.feels_like, "°C");
  $("humidity").textContent = fmt(c.humidity, "%");
  $("rainfall").textContent = fmt(c.precipitation, " mm", 1);
  $("wind").textContent = fmt(c.wind, ` ${weather.units.wind}`);
  $("gusts").textContent = fmt(c.gust, ` ${weather.units.wind}`);
  $("cloud").textContent = fmt(c.cloud, "%");
  $("soilTemp").textContent = fmt(c.soil_temperature, "°C");
  $("soilMoisture").textContent = fmt(c.soil_moisture, " m³/m³", 3);
  $("solar").textContent = fmt(c.solar, " W/m²");
  $("et0").textContent = fmt(c.et0, " mm", 1);

  $("updatedAt").textContent = c.time
    ? `Updated ${c.time.replace("T", " ")}`
    : "Time unavailable";
}


// --------------------------------------------------
// RECOMMENDATIONS
// --------------------------------------------------

function renderRecommendations(recs, days) {

  const today = recs.today;

  $("todayRecommendation").innerHTML = `
    <div class="panel-heading">
      <div>
        <span class="eyebrow">TODAY · ${today?.date || ""}</span>
        <h3>${escapeHtml(recs.crop)} · ${escapeHtml(recs.stage.replaceAll("-", " "))}</h3>
      </div>
      <span class="advisory-tag">Decision support</span>
    </div>

    <div class="recommendation-list">
      ${(today?.recommendations || []).map(r => recommendationHTML(r)).join("")}
    </div>

    <p class="method-note">${escapeHtml(recs.method_note)}</p>
  `;

  $("forecastGrid").innerHTML = days.map((day, i) => {

    const rec = recs.days[i];

    const date = new Date(`${day.date}T12:00:00`);

    const dayName = i === 0
      ? "Today"
      : date.toLocaleDateString(undefined, {weekday:"short"});

    const items = rec?.recommendations || [];

    return `
      <article class="forecast-card">

        <div class="forecast-date">
          <b>${dayName}</b>
          <span>${date.toLocaleDateString(undefined,{day:"numeric",month:"short"})}</span>
        </div>

        <div class="forecast-weather">
          <span class="forecast-icon">
            ${[95,96,99].includes(day.code) ? "⛈" : ([61,63,65,80,81,82].includes(day.code) ? "🌧" : "☀")}
          </span>
          <b>${fmt(day.tmax,"°")}</b>
          <span class="muted">${fmt(day.tmin,"°")}</span>
        </div>

        <div class="forecast-facts">
          <span>${weatherText(day.code)}</span>
          <span>Rain ${fmt(day.rain," mm",1)}</span>
          <span>Rain chance ${fmt(day.rain_probability,"%")}</span>
        </div>

        <div class="forecast-advice">
          <small>FIELD NOTE</small>
          <b>${escapeHtml(items[0]?.activity || "Routine field scouting")}</b>
          <p>${escapeHtml(items[0]?.explanation || "Review local conditions before acting.")}</p>
        </div>

      </article>
    `;

  }).join("");
}


function recommendationHTML(item) {

  return `
    <div class="recommendation-item">
      <span class="rec-check">✓</span>
      <div>
        <b>${escapeHtml(item.activity)}</b>
        <p>${escapeHtml(item.explanation)}</p>
        <small>${escapeHtml(item.factors.join(" · "))}</small>
      </div>
    </div>
  `;

}


function escapeHtml(value) {

  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));

}


// --------------------------------------------------
// LOCATION SEARCH
// --------------------------------------------------

async function searchLocation() {

  const q = $("locationInput").value.trim();

  if (q.length < 2) return setStatus("Enter at least two characters to search.", true);

  $("searchResults").innerHTML = '<div class="search-result">Searching…</div>';

  try {

    const response = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || "Search failed.");

    if (!data.length) {

      $("searchResults").innerHTML = '<div class="search-result">No matching places found. Try a nearby town or district.</div>';

      return;

    }

    $("searchResults").innerHTML = data.map((place, i) => {

      const label = [place.name, place.admin1, place.country].filter(Boolean).join(", ");

      return `<button class="search-result" data-index="${i}">${escapeHtml(label)}</button>`;

    }).join("");

    $("searchResults").querySelectorAll("button").forEach((button, i) => {

      button.addEventListener("click", () => {

        const place = data[i];

        selected = {
          lat: place.latitude,
          lon: place.longitude,
          label: [place.name, place.admin1, place.country].filter(Boolean).join(", "),
          region: place.admin1
        };

        $("searchResults").innerHTML = "";

        loadDashboard();
        if (!selected) return;
        // Show the Punjab button only when the selected region is Punjab
        const punjabButton = $("punjabButtonContainer");

        showPunjabButton(selected.region, place.country);
      });

    });

  } catch (error) {

    $("searchResults").innerHTML = "";

    setStatus(error.message, true);

  }

}


// --------------------------------------------------
// PUNJAB (PAKISTAN ONLY)
function showPunjabButton(region, country) {
  $("punjabButtonContainer").hidden = !(country === "Pakistan" && region?.toLowerCase() === "punjab");
}

// GPS gives coordinates only, so look up which province they are in.
async function detectProvince(lat, lon) {
  const current = selected;
  try {
    const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
    const place = await response.json();
    // Ignore a late answer if the person has since searched another place.
    if (selected === current) showPunjabButton(place.principalSubdivision, place.countryCode === "PK" ? "Pakistan" : "");
  } catch (error) {
    console.warn("Province lookup failed", error);
  }
}


// --------------------------------------------------
// AUTOMATIC LOCATION
// --------------------------------------------------

function requestLocation() {

  if (!navigator.geolocation) {

    $("locationName").textContent = "Choose a location manually";

    setStatus("Geolocation is not supported by this browser. Search for your location instead.", true);

    return;

  }

  navigator.geolocation.getCurrentPosition(async position => {

    selected = {
      lat: position.coords.latitude,
      lon: position.coords.longitude,
      label: "Your current location"
    };

    detectProvince(position.coords.latitude, position.coords.longitude);

    loadDashboard();

  }, () => {

    $("locationName").textContent = "Choose a location manually";

    setStatus("Location permission was unavailable or declined. Search for your town or district above.");

  }, {
    enableHighAccuracy: true,
    timeout: 12000,
    maximumAge: 300000
  });

}


// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

$("searchLocation").addEventListener("click", searchLocation);

$("locationInput").addEventListener("keydown", e => {
  if (e.key === "Enter") searchLocation();
});

$("changeLocation").addEventListener("click", () => {
  $("locationInput").focus();
  $("locationInput").scrollIntoView({behavior:"smooth", block:"center"});
});

$("updateCrop").addEventListener("click", loadDashboard);

$("cropSelect").addEventListener("change", loadDashboard);

$("stageSelect").addEventListener("change", loadDashboard);


// START
requestLocation();
