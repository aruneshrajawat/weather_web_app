from flask import Flask, render_template, request
import requests

app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])
def index():
    weather = None
    city = ""
    if request.method == "POST":
        city = request.form["city"]
        api_key = "faf3cde2e64559349ba25bdada20881a"  # Replace with your actual key
        url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"

        response = requests.get(url)
        data = response.json()  # ✅ This line is mandatory

        if data.get("cod") == 200:
            weather = {
                "temp": data["main"]["temp"],
                "description": data["weather"][0]["description"].lower(),
                "humidity": data["main"]["humidity"]
            }

    return render_template("index.html", weather=weather, city=city.title())

if __name__ == "__main__":
    app.run(debug=True)
