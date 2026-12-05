
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const message = document.getElementById("message");

// Weather condition based on WMO weather codes
function getWeatherInfo(code) {
    const weatherConditions = {
        0: ["☀️", "Clear Sky"],
        1: ["🌤️", "Mainly Clear"],
        2: ["⛅", "Partly Cloudy"],
        3: ["☁️", "Overcast"],
        45: ["🌫️", "Fog"],
        48: ["🌫️", "Depositing Rime Fog"],
        51: ["🌦️", "Light Drizzle"],
        53: ["🌦️", "Moderate Drizzle"],
        55: ["🌧️", "Dense Drizzle"],
        61: ["🌧️", "Slight Rain"],
        63: ["🌧️", "Moderate Rain"],
        65: ["🌧️", "Heavy Rain"],
        71: ["❄️", "Slight Snow"],
        73: ["❄️", "Moderate Snow"],
        75: ["❄️", "Heavy Snow"],
        80: ["🌦️", "Rain Showers"],
        81: ["🌧️", "Moderate Rain Showers"],
        82: ["⛈️", "Heavy Rain Showers"],
        95: ["⛈️", "Thunderstorm"],
        96: ["⛈️", "Thunderstorm with Hail"],
        99: ["⛈️", "Heavy Thunderstorm"]
    };

    return weatherConditions[code] || ["🌡️", "Unknown Condition"];
}

// Search weather using city name
async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        weatherCard.hidden = true;
        return;
    }

    try {
        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";
        message.textContent = "Fetching weather data...";
        weatherCard.hidden = true;

        // Step 1: Get city coordinates using Geocoding API
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location. Please try again.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city.");
        }

        // Extract location details from nested JSON
        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Fetch weather data using coordinates
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Extract nested current weather object
        const current = weatherData.current;

        if (!current) {
            throw new Error("Weather information is unavailable.");
        }

        // Step 3: Display weather information
        displayWeather(location, current);

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
        weatherCard.hidden = true;

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}

// Display the fetched weather data
function displayWeather(location, current) {

    const [icon, description] = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        location.name;

    document.getElementById("countryName").textContent =
        `${location.admin1 ? location.admin1 + ", " : ""}${location.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("weatherIcon").textContent = icon;

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("description").textContent =
        description;

    document.getElementById("feelsLike").textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("windSpeed").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("apparentTemp").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("cloudCover").textContent =
        `${current.cloud_cover}%`;

    document.getElementById("updated").textContent =
        `Last weather data: ${new Date(current.time).toLocaleString()}`;

    weatherCard.hidden = false;
}

// Search button event
searchBtn.addEventListener("click", getWeather);

// Search using Enter key
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Load Chennai weather when the page opens
cityInput.value = "Chennai";
getWeather();
