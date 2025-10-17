from flask import Flask, render_template, request, jsonify
import requests
from datetime import datetime
import json
import time

app = Flask(__name__)

# Cache for API responses
cache = {}
offline_cache = {}  # Persistent offline cache
CACHE_DURATION = 300  # 5 minutes for faster updates
OFFLINE_CACHE_DURATION = 86400  # 24 hours for offline mode

def get_weather_data(city):
    """Enhanced weather data fetching with caching and better error handling"""
    # Check cache first
    cache_key = f"weather_{city.lower()}"
    current_time = time.time()
    
    if cache_key in cache:
        cached_data, timestamp = cache[cache_key]
        if current_time - timestamp < CACHE_DURATION:
            return cached_data, None
    
    api_key = "faf3cde2e64559349ba25bdada20881a"
    
    try:
        # Current weather
        current_url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"
        current_response = requests.get(current_url, timeout=10)
        current_data = current_response.json()
        
        if current_data.get("cod") != 200:
            return None, current_data.get("message", "City not found")
        
        # 5-day forecast
        forecast_url = f"http://api.openweathermap.org/data/2.5/forecast?q={city}&appid={api_key}&units=metric"
        forecast_response = requests.get(forecast_url, timeout=10)
        forecast_data = forecast_response.json()
        
        # Process current weather
        weather = {
            "temp": round(current_data["main"]["temp"], 1),
            "feels_like": round(current_data["main"]["feels_like"], 1),
            "description": current_data["weather"][0]["description"],
            "main": current_data["weather"][0]["main"].lower(),
            "humidity": current_data["main"]["humidity"],
            "pressure": current_data["main"]["pressure"],
            "visibility": current_data.get("visibility", 0) // 1000,  # Convert to km
            "wind_speed": round(current_data["wind"]["speed"] * 3.6, 1),  # Convert to km/h
            "wind_deg": current_data["wind"].get("deg", 0),
            "clouds": current_data["clouds"]["all"],
            "sunrise": datetime.fromtimestamp(current_data["sys"]["sunrise"]).strftime("%H:%M"),
            "sunset": datetime.fromtimestamp(current_data["sys"]["sunset"]).strftime("%H:%M"),
            "country": current_data["sys"]["country"],
            "timezone": current_data["timezone"],
            "icon": current_data["weather"][0]["icon"]
        }
        
        # Process forecast (next 5 days)
        forecast = []
        if forecast_data.get("cod") == "200":
            daily_forecasts = {}
            for item in forecast_data["list"]:
                date = datetime.fromtimestamp(item["dt"]).strftime("%Y-%m-%d")
                if date not in daily_forecasts:
                    daily_forecasts[date] = {
                        "date": datetime.fromtimestamp(item["dt"]).strftime("%a, %b %d"),
                        "temp_max": item["main"]["temp_max"],
                        "temp_min": item["main"]["temp_min"],
                        "description": item["weather"][0]["description"],
                        "icon": item["weather"][0]["icon"],
                        "humidity": item["main"]["humidity"]
                    }
                else:
                    daily_forecasts[date]["temp_max"] = max(daily_forecasts[date]["temp_max"], item["main"]["temp_max"])
                    daily_forecasts[date]["temp_min"] = min(daily_forecasts[date]["temp_min"], item["main"]["temp_min"])
            
            forecast = list(daily_forecasts.values())[:5]
        
        result = {"current": weather, "forecast": forecast}
        # Cache the result
        cache[cache_key] = (result, current_time)
        # Store in offline cache for longer persistence
        offline_cache[cache_key] = (result, current_time)
        return result, None
        
    except requests.exceptions.Timeout:
        # Try offline cache on timeout
        if cache_key in offline_cache:
            cached_data, timestamp = offline_cache[cache_key]
            if current_time - timestamp < OFFLINE_CACHE_DURATION:
                return cached_data, None
        return None, "Request timeout. Please try again."
    except requests.exceptions.ConnectionError:
        # Try offline cache on connection error
        if cache_key in offline_cache:
            cached_data, timestamp = offline_cache[cache_key]
            if current_time - timestamp < OFFLINE_CACHE_DURATION:
                return cached_data, None
        return None, "Connection error. Please check your internet connection."
    except Exception as e:
        # Try offline cache on any error
        if cache_key in offline_cache:
            cached_data, timestamp = offline_cache[cache_key]
            if current_time - timestamp < OFFLINE_CACHE_DURATION:
                return cached_data, None
        return None, f"An error occurred: {str(e)}"

@app.route("/", methods=["GET", "POST"])
def index():
    weather_data = None
    city = ""
    error = None
    
    if request.method == "POST":
        city = request.form["city"].strip()
        if city:
            weather_data, error = get_weather_data(city)
    
    return render_template("index.html", weather_data=weather_data, city=city.title(), error=error)

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/contact")
def contact():
    return render_template("contact.html")

@app.route("/api/weather/<city>")
def api_weather(city):
    """API endpoint for weather data"""
    weather_data, error = get_weather_data(city)
    if error:
        return jsonify({"error": error}), 400
    return jsonify(weather_data)

@app.route("/api/location")
def get_location_weather():
    """Get weather by coordinates"""
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    
    if not lat or not lon:
        return jsonify({"error": "Coordinates required"}), 400
    
    api_key = "faf3cde2e64559349ba25bdada20881a"
    
    try:
        url = f"http://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={api_key}&units=metric"
        response = requests.get(url, timeout=10)
        data = response.json()
        
        if data.get("cod") == 200:
            city_name = data.get("name", "Your Location")
            weather_data, error = get_weather_data(city_name)
            return jsonify({"city": city_name, "weather": weather_data})
        else:
            return jsonify({"error": "Location not found"}), 400
            
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/cities")
def search_cities():
    """AI-enhanced city search with smart suggestions"""
    query = request.args.get('q', '').strip()
    if len(query) < 2:
        return jsonify([])
    
    # Enhanced city database with popular destinations
    cities = [
        "New York", "London", "Paris", "Tokyo", "Sydney", "Mumbai", "Delhi", "Berlin",
        "Madrid", "Rome", "Moscow", "Beijing", "Shanghai", "Los Angeles", "Chicago",
        "Toronto", "Vancouver", "Dubai", "Singapore", "Bangkok", "Seoul", "Cairo",
        "Amsterdam", "Barcelona", "Istanbul", "Vienna", "Prague", "Budapest", "Zurich",
        "Stockholm", "Copenhagen", "Helsinki", "Oslo", "Lisbon", "Athens", "Warsaw"
    ]
    
    # Smart matching with priority scoring
    matches = []
    for city in cities:
        if query.lower() in city.lower():
            # Prioritize cities that start with the query
            priority = 0 if city.lower().startswith(query.lower()) else 1
            matches.append((priority, city))
    
    # Sort by priority and return top 8 matches
    matches.sort(key=lambda x: x[0])
    return jsonify([city for _, city in matches[:8]])

@app.route("/api/refresh/<city>")
def refresh_weather(city):
    """Force refresh weather data"""
    cache_key = f"weather_{city.lower()}"
    if cache_key in cache:
        del cache[cache_key]  # Clear cache to force refresh
    
    weather_data, error = get_weather_data(city)
    if error:
        return jsonify({"error": error}), 400
    return jsonify(weather_data)

if __name__ == "__main__":
    import os
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
