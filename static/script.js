document.addEventListener("DOMContentLoaded", function () {
  const weatherDescription = document.body.getAttribute("data-weather");

  const bgImages = {
    clear: "https://images.unsplash.com/photo-1502082553048-f009c37129b9",
    cloud: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    rain: "https://images.unsplash.com/photo-1523413651479-597eb2da0ad6",
    night: "https://images.unsplash.com/photo-1502920917128-1aa500764ce7",
    default: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63"
  };

  let bg = bgImages.default;
  if (weatherDescription.includes("clear")) bg = bgImages.clear;
  else if (weatherDescription.includes("cloud")) bg = bgImages.cloud;
  else if (weatherDescription.includes("rain")) bg = bgImages.rain;
  else if (weatherDescription.includes("night")) bg = bgImages.night;

  document.body.style.backgroundImage = `url('${bg}')`;
});
