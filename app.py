import os
from flask import Flask, render_template, request, jsonify
from services.weather import get_forecast, geocode_location
from services.recommendations import build_recommendations
from datetime import date

# Create the Flask application. Routes below serve pages and JSON API responses.
app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "change-this-before-deployment")

# Punjab Smart Farming pages and APIs live in smart.py.
from smart import bp as smart_bp
app.register_blueprint(smart_bp)

# Render the main dashboard page.
@app.get("/")
def index():
    return render_template("index.html")

@app.get("/about")
def about():
    return render_template("about.html")

@app.get("/contact")
def contact():
    return render_template("contact.html")

# Convert a typed place name into candidate latitude/longitude coordinates.
@app.get("/api/geocode")
def geocode():
    query = request.args.get("q", "").strip()
    if len(query) < 2:
        return jsonify({"error": "Enter at least two characters."}), 400
    try:
        return jsonify(geocode_location(query))
    except Exception as exc:
        app.logger.exception("Geocoding failed")
        return jsonify({"error": "Location search is temporarily unavailable. Try again."}), 502

# Fetch live weather and generate crop-specific recommendations for a coordinate pair.
@app.get("/api/dashboard")
def dashboard():
    try:
        lat = float(request.args["lat"])
        lon = float(request.args["lon"])
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            raise ValueError("Coordinates are outside valid ranges.")
        crop = request.args.get("crop", "wheat").lower()
        stage = request.args.get("stage", "vegetative").lower()
        weather = get_forecast(lat, lon)
        recommendations = build_recommendations(weather, crop, stage)
        return jsonify({"weather": weather, "recommendations": recommendations})
    except (KeyError, ValueError):
        return jsonify({"error": "Valid latitude and longitude are required."}), 400
    except Exception:
        app.logger.exception("Dashboard data request failed")
        return jsonify({"error": "Live weather data could not be loaded. Check your connection and try again."}), 502

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=os.environ.get("FLASK_DEBUG") == "1",
    )