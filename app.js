const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherDiv = document.getElementById("weather");

async function getWeather(city) {
    try {
        showLoading();
        searchBtn.disabled = true;

        const response = await axios.get(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=YOUR_API_KEY&units=metric`
        );

        displayWeather(response.data);

    } catch (error) {
        showError("City not found. Please try again.");
    } finally {
        searchBtn.disabled = false;
    }
}

function showLoading() {
    weatherDiv.innerHTML = `
        <div class="spinner"></div>
        <p>Loading...</p>
    `;
}

function showError(message) {
    weatherDiv.innerHTML = `
        <div class="error">${message}</div>
    `;
}

searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    getWeather(city);
    cityInput.value = "";
});