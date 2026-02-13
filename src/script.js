const searchInput = document.querySelector(".search-input");
const searchButton = document.querySelector(".search-button");
const city = document.querySelector(".city");
const day = document.querySelector(".current-day");
const temperature = document.querySelector(".temperature");
const details = document.querySelectorAll(".card-details span");
const cardContainer = document.querySelector(".card-container");

hideWeather();
askForUserLocation();

async function getCoordinates(city){
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const response = await fetch(url);
  const data = await response.json();

  if(!data.results || data.results.length === 0){
    throw new Error("City not found");
  }
  return data.results[0];
}

async function getWeather(lat, long){
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current_weather=true&hourly=relativehumidity_2m,precipitation&timezone=auto`;
  const response = await fetch(url);
  return response.json();
}

async function handleSearch(){
  const city = searchInput.value.trim();
  if(!city) return;

  try {
    const cityInfo = await getCoordinates(city);
    const weatherInfo = await getWeather(cityInfo.latitude, cityInfo.longitude);

    buildHTML(cityInfo, weatherInfo);
  } catch(error){
    alert('City not found');
  }
}

function buildHTML(cityInfo, weatherInfo){
  // const name = cityInfo.name;
  // const country = cityInfo.country;
  const current_weather = weatherInfo.current_weather;
  const hourly = weatherInfo.hourly;

  const { name, country } = cityInfo;
  city.textContent = `${name}, ${country}`;
  day.textContent = formatDate(new Date());
  
  const temperatureInfo = Math.round(current_weather.temperature);
  temperature.textContent = `${temperatureInfo}°C`;

  const feelsLike = `${temperatureInfo - 2} °C`;
  const humidity = hourly.relativehumidity_2m[0];
  const precipitation = hourly.precipitation[0];
  const windSpeed = Math.round(current_weather.windspeed);

  details[0].textContent = feelsLike;
  details[1].textContent = `${humidity} %`;
  details[2].textContent = `${windSpeed} km/h`;
  details[3].textContent = `${precipitation} mm`;

  showWeather();
}

function formatDate(date){
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

searchButton.addEventListener('click', handleSearch);
searchInput.addEventListener('keydown', (event) => {
  if(event.key === 'Enter'){
    handleSearch();
  }
})

function showWeather(){
  cardContainer.style.display = "flex";
}

function hideWeather(){
  cardContainer.style.display = "none";
}

function askForUserLocation(){
  if(!("geolocation" in navigator)) return;

  navigator.geolocation.getCurrentPosition(
    async function(position){
      try{
        const { latitude, longitude } = position.coords;

        const weatherInfo = await getWeather(latitude, longitude);
        const timezone = weatherInfo.timezone;
        const cityName = timezone.split("/").pop().replaceAll("_", " ");

        const cityInfo = await getCoordinates(cityName);

        buildHTML(cityInfo, weatherInfo);

      } catch(error){
        console.error("Error loading location", error);
      }
    },
    function(){
      console.log("User denied location access");
    }
  )
}
