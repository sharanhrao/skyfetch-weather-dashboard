function WeatherApp() {
    this.apiKey = "d4f114df407ad407649d2d500c04a968";
    this.baseUrl = "https://api.openweathermap.org/data/2.5/";

    this.searchBtn = document.getElementById("searchBtn");
    this.cityInput = document.getElementById("cityInput");
    this.weatherContainer = document.getElementById("weatherContainer");
    this.forecastContainer = document.getElementById("forecastContainer");

    this.recentContainer = document.getElementById("recentContainer");
    this.clearHistoryBtn = document.getElementById("clearHistoryBtn");

    this.recentSearches = [];

    this.init();
}

/* =========================
   INIT METHOD
========================= */
WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
    this.clearHistoryBtn.addEventListener("click", this.clearHistory.bind(this));

    this.loadRecentSearches();
    this.loadLastCity();
};

/* =========================
   HANDLE SEARCH
========================= */
WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();
    if (!city) return;

    this.fetchWeatherData(city);
};

/* =========================
   FETCH WEATHER DATA
========================= */
WeatherApp.prototype.fetchWeatherData = function (city) {

    const currentWeatherUrl =
        `${this.baseUrl}weather?q=${city}&appid=${this.apiKey}&units=metric`;

    const forecastUrl =
        `${this.baseUrl}forecast?q=${city}&appid=${this.apiKey}&units=metric`;

    Promise.all([
        fetch(currentWeatherUrl),
        fetch(forecastUrl)
    ])
    .then(responses => Promise.all(responses.map(res => res.json())))
    .then(data => {
        const currentData = data[0];
        const forecastData = data[1];

        if (currentData.cod !== 200) {
            this.weatherContainer.innerHTML = `<p>City not found!</p>`;
            return;
        }

        this.displayCurrentWeather(currentData);
        this.displayForecast(forecastData);

        this.saveRecentSearch(currentData.name);
        localStorage.setItem("lastCity", currentData.name);
    })
    .catch(error => {
        console.error("Error fetching data:", error);
    });
};

/* =========================
   RECENT SEARCH METHODS
========================= */
WeatherApp.prototype.loadRecentSearches = function () {
    const stored = localStorage.getItem("recentSearches");
    this.recentSearches = stored ? JSON.parse(stored) : [];
    this.displayRecentSearches();
};

WeatherApp.prototype.saveRecentSearch = function (city) {

    city = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    this.recentSearches = this.recentSearches.filter(c => c !== city);
    this.recentSearches.unshift(city);

    if (this.recentSearches.length > 5) {
        this.recentSearches.pop();
    }

    localStorage.setItem("recentSearches", JSON.stringify(this.recentSearches));
    this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function () {

    this.recentContainer.innerHTML = "";

    this.recentSearches.forEach(city => {
        const btn = document.createElement("button");
        btn.textContent = city;
        btn.classList.add("recent-btn");

        btn.addEventListener("click", () => {
            this.fetchWeatherData(city);
        });

        this.recentContainer.appendChild(btn);
    });
};

WeatherApp.prototype.clearHistory = function () {
    localStorage.removeItem("recentSearches");
    localStorage.removeItem("lastCity");
    this.recentSearches = [];
    this.displayRecentSearches();
};

/* =========================
   AUTO LOAD LAST CITY
========================= */
WeatherApp.prototype.loadLastCity = function () {
    const lastCity = localStorage.getItem("lastCity");
    if (lastCity) {
        this.fetchWeatherData(lastCity);
    }
};

/* =========================
   DISPLAY CURRENT WEATHER
========================= */
WeatherApp.prototype.displayCurrentWeather = function (data) {

    this.weatherContainer.innerHTML = `
        <h2>${data.name}</h2>
        <p>Temperature: ${data.main.temp} °C</p>
        <p>Condition: ${data.weather[0].description}</p>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
    `;
};

/* =========================
   DISPLAY FORECAST
========================= */
WeatherApp.prototype.displayForecast = function (data) {

    this.forecastContainer.innerHTML = "";

    if (data.cod !== "200") return;

    const dailyData = data.list.filter((item, index) => index % 8 === 0);

    dailyData.slice(0, 5).forEach(day => {

        const card = document.createElement("div");
        card.classList.add("forecast-card");

        const date = new Date(day.dt_txt);

        card.innerHTML = `
            <h4>${date.toDateString()}</h4>
            <p>${day.main.temp} °C</p>
            <p>${day.weather[0].description}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
        `;

        this.forecastContainer.appendChild(card);
    });
};

/* =========================
   CREATE APP INSTANCE
========================= */
const app = new WeatherApp();