function WeatherApp() {
    this.apiKey = "d4f114df407ad407649d2d500c04a968";
    this.baseUrl = "https://api.openweathermap.org/data/2.5/";

    this.searchBtn = document.getElementById("searchBtn");
    this.cityInput = document.getElementById("cityInput");
    this.weatherContainer = document.getElementById("weatherContainer");
    this.forecastContainer = document.getElementById("forecastContainer");

    this.init();
}

/* =========================
   INIT METHOD
========================= */
WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener("click", this.handleSearch.bind(this));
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
   Using Promise.all()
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

        this.displayCurrentWeather(currentData);
        this.displayForecast(forecastData);
    })
    .catch(error => {
        console.error("Error fetching data:", error);
    });
};

/* =========================
   DISPLAY CURRENT WEATHER
========================= */
WeatherApp.prototype.displayCurrentWeather = function (data) {

    if (data.cod !== 200) {
        this.weatherContainer.innerHTML = `<p>City not found!</p>`;
        return;
    }

    this.weatherContainer.innerHTML = `
        <h2>${data.name}</h2>
        <p>Temperature: ${data.main.temp} °C</p>
        <p>Condition: ${data.weather[0].description}</p>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
    `;
};

/* =========================
   DISPLAY 5-DAY FORECAST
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