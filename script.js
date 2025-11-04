const apiKey = "20d7237f980dbf6eec51c2703eba0f40";

// Elements
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const errorBox = document.getElementById("error");
const weatherInfo = document.getElementById("weatherInfo");
const forecastContainer = document.getElementById("forecast");

// === EVENT LISTENER ===
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
  else showError("⚠️ Please enter a city name!");
});

// === AUTO-DETECT LOCATION ON LOAD ===
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    showLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeatherByCoords(latitude, longitude);
      },
      (error) => {
        showError("⚠️ Location access denied. Please search manually.");
        showLoading(false);
      }
    );
  } else {
    showError("⚠️ Geolocation not supported by your browser.");
  }
});

// === FETCH WEATHER BY CITY NAME ===
async function getWeather(city) {
  try {
    showLoading(true);
    errorBox.textContent = "";
    weatherInfo.style.display = "none";
    forecastContainer.innerHTML = "";

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) throw new Error("❌ City not found!");
    const data = await response.json();

    displayCurrentWeather(data);
    getForecast(city);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

// === FETCH WEATHER BY LATITUDE & LONGITUDE ===
async function getWeatherByCoords(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );
    if (!response.ok) throw new Error("Unable to fetch location weather!");
    const data = await response.json();

    displayCurrentWeather(data);
    getForecast(data.name);
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

// === DISPLAY CURRENT WEATHER ===
function displayCurrentWeather(data) {
  const cityName = document.getElementById("cityName");
  const date = document.getElementById("date");
  const temperature = document.getElementById("temperature");
  const description = document.getElementById("description");
  const weatherIcon = document.getElementById("weatherIcon");
  const details = document.getElementById("details");

  const today = new Date();
  date.textContent = today.toDateString();

  cityName.textContent = `${data.name}, ${data.sys.country}`;
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  description.textContent = data.weather[0].description;

  // ✅ Weather icon fixed
  const iconCode = data.weather[0].icon;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png?${new Date().getTime()}`;
  weatherIcon.alt = data.weather[0].main;

  details.textContent = `Humidity: ${data.main.humidity}% | Wind: ${data.wind.speed} m/s | Pressure: ${data.main.pressure} hPa`;

  weatherInfo.style.display = "block";
}

// === FETCH 5-DAY FORECAST ===
async function getForecast(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );
    if (!response.ok) throw new Error("Forecast data not available!");
    const data = await response.json();

    const forecastList = data.list.filter((item) =>
      item.dt_txt.includes("12:00:00")
    );

    forecastContainer.innerHTML = "";

    forecastList.forEach((day) => {
      const date = new Date(day.dt_txt);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const icon = day.weather[0].icon;
      const temp = Math.round(day.main.temp);
      const desc = day.weather[0].description;

      const card = document.createElement("div");
      card.classList.add("forecast-day");
      card.innerHTML = `
        <h4>${dayName}</h4>
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${desc}">
        <p>${temp}°C</p>
        <p>${desc}</p>
      `;
      forecastContainer.appendChild(card);
    });
  } catch (err) {
    showError(err.message);
  }
}

// === ERROR HANDLER ===
function showError(message) {
  errorBox.textContent = message;
  weatherInfo.style.display = "none";
  forecastContainer.innerHTML = "";
}

// === LOADING INDICATOR ===
function showLoading(isLoading) {
  if (isLoading) {
    errorBox.textContent = "⏳ Fetching weather data...";
  } else {
    errorBox.textContent = "";
  }
}
