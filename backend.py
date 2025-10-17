import requests

API_KEY = "faf3cde2e64559349ba25bdada20881a"   # ✅ Tumhara API key
BASE_URL = "https://api.openweathermap.org/data/2.5/weather"

def get_weather(city):
    url = f"{BASE_URL}?q={city}&appid={API_KEY}&units=metric"
    response = requests.get(url)
    data = response.json()

    if data["cod"] == 200:
        temp = data["main"]["temp"]
        desc = data["weather"][0]["description"]
        humidity = data["main"]["humidity"]

        return {
            "temp": temp,
            "description": desc,
            "humidity": humidity
        }
    else:
        return {
            "temp": "N/A",
            "description": "Invalid city",
            "humidity": "N/A"
        }

