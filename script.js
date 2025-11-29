const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");

// Default city
let currentCity = "Mumbai";
getWeather(currentCity);

// Handle search
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        currentCity = city;
        getWeather(city);
        cityInput.value = "";
    }
});

// Convert city name → coordinates using Open-Meteo Geocoding
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
        return {
            name: data.results[0].name,
            country: data.results[0].country,
            lat: data.results[0].latitude,
            lon: data.results[0].longitude
        };
    } else {
        alert("City not found!");
        return null;
    }
}

// Fetch weather
async function getWeather(city) {
    const coords = await getCoordinates(city);
    if (!coords) return;

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,sunrise,sunset&timezone=auto`;
    const res = await fetch(weatherUrl);
    const data = await res.json();

    // Update Current Weather
    document.getElementById("cityName").innerText = `${coords.name}, ${coords.country}`;
    document.getElementById("temp").innerText = `${data.current_weather.temperature}°C`;
    document.getElementById("condition").innerText = weatherCodeToText(data.current_weather.weathercode);
    document.getElementById("wind").innerText = `${data.current_weather.windspeed} km/h`;
    document.getElementById("humidity").innerText = "N/A"; // Open-Meteo free plan does not provide humidity
    document.getElementById("sunrise").innerText = data.daily.sunrise[0].split("T")[1];
    document.getElementById("sunset").innerText = data.daily.sunset[0].split("T")[1];
    document.getElementById("weatherIcon").src = weatherCodeToIcon(data.current_weather.weathercode);

    // Update 7-day forecast
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";
    data.daily.time.forEach((date, i) => {
        const card = document.createElement("div");
        card.className = "col-md-3";
        card.innerHTML = `
            <div class="card text-center weather-card p-2">
                <h6>${new Date(date).toLocaleDateString("en-US", { weekday: "short" })}</h6>
                <img src="${weatherCodeToIcon(data.daily.weathercode[i])}" style="width:50px">
                <p>${data.daily.temperature_2m_max[i]}° / ${data.daily.temperature_2m_min[i]}°C</p>
            </div>
        `;
        forecastContainer.appendChild(card);
    });
}

// Map weather codes to icon
function weatherCodeToIcon(code) {
    const icons = {
        0: "https://cdn-icons-png.flaticon.com/512/3222/3222800.png", // Clear
        1: "https://cdn-icons-png.flaticon.com/512/1163/1163624.png", // Mainly Clear
        2: "https://cdn-icons-png.flaticon.com/512/1163/1163624.png", // Partly Cloudy
        3: "https://cdn-icons-png.flaticon.com/512/1163/1163661.png", // Overcast
        45: "https://cdn-icons-png.flaticon.com/512/1163/1163634.png", // Fog
        48: "https://cdn-icons-png.flaticon.com/512/1163/1163634.png", 
        51: "https://cdn-icons-png.flaticon.com/512/1163/1163620.png", // Drizzle
        53: "https://cdn-icons-png.flaticon.com/512/1163/1163620.png",
        55: "https://cdn-icons-png.flaticon.com/512/1163/1163620.png",
        61: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png", // Rain
        63: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png",
        65: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png",
        71: "https://cdn-icons-png.flaticon.com/512/642/642102.png", // Snow
        73: "https://cdn-icons-png.flaticon.com/512/642/642102.png",
        75: "https://cdn-icons-png.flaticon.com/512/642/642102.png",
        80: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png", // Rain Showers
        81: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png",
        82: "https://cdn-icons-png.flaticon.com/512/1163/1163617.png",
        95: "https://cdn-icons-png.flaticon.com/512/1146/1146869.png", // Thunderstorm
        96: "https://cdn-icons-png.flaticon.com/512/1146/1146869.png",
        99: "https://cdn-icons-png.flaticon.com/512/1146/1146869.png"
    };
    return icons[code] || "https://cdn-icons-png.flaticon.com/512/1163/1163661.png";
}

function weatherCodeToText(code) {
    const texts = {
        0: "Clear",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Fog",
        51: "Drizzle",
        53: "Drizzle",
        55: "Drizzle",
        61: "Rain",
        63: "Rain",
        65: "Rain",
        71: "Snow",
        73: "Snow",
        75: "Snow",
        80: "Rain Showers",
        81: "Rain Showers",
        82: "Rain Showers",
        95: "Thunderstorm",
        96: "Thunderstorm",
        99: "Thunderstorm"
    };
    return texts[code] || "Unknown";
}
