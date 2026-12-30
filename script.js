
// Get HTML elements
const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");

const errorMessage = document.getElementById("errorMessage");

const weatherInfo = document.getElementById("weatherInfo");


// Search button event
searchBtn.addEventListener("click", getWeather);


// Allow searching by pressing Enter
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});


// Main weather function
async function getWeather() {

    // Get city name
    const city = cityInput.value.trim();

    // Check empty input
    if (city === "") {

        showError("Please enter a city name.");

        return;
    }


    // Show loading message
    loading.classList.remove("hidden");

    // Hide old results and errors
    errorMessage.classList.add("hidden");

    weatherInfo.classList.add("hidden");

    searchBtn.disabled = true;


    try {

        // STEP 1: Find city coordinates

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find the city.");
        }

        const geoData = await geoResponse.json();


        // Check whether city exists
        if (!geoData.results || geoData.results.length === 0) {

            throw new Error("City not found. Please enter a valid city name.");

        }


        // Get city details
        const location = geoData.results[0];

        const latitude = location.latitude;

        const longitude = location.longitude;


        // STEP 2: Get current weather

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();


        // Get current weather values
        const current = weatherData.current;


        // STEP 3: Display city and country

        const cityName = document.getElementById("cityName");

        const country = location.country || "";

        const region = location.admin1 || "";

        const placeName = [
            location.name,
            region !== location.name ? region : "",
            country
        ].filter(Boolean).join(", ");

        cityName.textContent = placeName;


        // STEP 4: Display temperature

        document.getElementById("temperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;


        // STEP 5: Display humidity

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;


        // STEP 6: Display wind speed

        document.getElementById("windSpeed").textContent =
            `${current.wind_speed_10m} km/h`;


        // STEP 7: Display weather condition and icon

        const weather = getWeatherCondition(
            current.weather_code,
            current.is_day
        );

        document.getElementById("condition").textContent =
            weather.description;

        document.getElementById("weatherIcon").textContent =
            weather.icon;


        // STEP 8: Show weather information

        weatherInfo.classList.remove("hidden");


    } catch (error) {

        // Display error
        showError(error.message);

    } finally {

        // Hide loading message
        loading.classList.add("hidden");

        // Enable search button
        searchBtn.disabled = false;

    }

}


// Weather condition function
function getWeatherCondition(code, isDay) {

    // Clear weather
    if (code === 0) {

        return {
            description: "Clear Sky",
            icon: isDay ? "☀️" : "🌙"
        };

    }

    // Mainly clear
    if (code === 1) {

        return {
            description: "Mainly Clear",
            icon: isDay ? "🌤️" : "🌙"
        };

    }

    // Partly cloudy
    if (code === 2) {

        return {
            description: "Partly Cloudy",
            icon: "⛅"
        };

    }

    // Overcast
    if (code === 3) {

        return {
            description: "Cloudy",
            icon: "☁️"
        };

    }

    // Fog
    if ([45, 48].includes(code)) {

        return {
            description: "Foggy",
            icon: "🌫️"
        };

    }

    // Drizzle
    if ([51, 53, 55, 56, 57].includes(code)) {

        return {
            description: "Drizzle",
            icon: "🌦️"
        };

    }

    // Rain
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {

        return {
            description: "Rainy",
            icon: "🌧️"
        };

    }

    // Snow
    if ([71, 73, 75, 77, 85, 86].includes(code)) {

        return {
            description: "Snowy",
            icon: "❄️"
        };

    }

    // Thunderstorm
    if ([95, 96, 99].includes(code)) {

        return {
            description: "Thunderstorm",
            icon: "⛈️"
        };

    }

    // Default condition
    return {
        description: "Unknown Weather",
        icon: "🌡️"
    };

}


// Error message function
function showError(message) {

    errorMessage.textContent = message;

    errorMessage.classList.remove("hidden");

    weatherInfo.classList.add("hidden");

}
