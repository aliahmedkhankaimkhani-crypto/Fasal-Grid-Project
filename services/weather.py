import requests
from datetime import datetime

FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
TIMEOUT = 15

# Use Open-Meteo's public geocoding service; no API key is required for this endpoint.
def geocode_location(query):
    response = requests.get(GEOCODE_URL, params={
        "name": query, "count": 8, "language": "en", "format": "json"
    }, timeout=TIMEOUT)
    response.raise_for_status()
    results = response.json().get("results", [])
    return [{
        "name": item.get("name"),
        "admin1": item.get("admin1"),
        "country": item.get("country"),
        "latitude": item.get("latitude"),
        "longitude": item.get("longitude")
    } for item in results]

# Request current conditions plus hourly and daily forecast variables from Open-Meteo.
def get_forecast(latitude, longitude):
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": ",".join([
            "temperature_2m", "relative_humidity_2m", "apparent_temperature",
            "is_day", "precipitation", "rain", "showers", "weather_code",
            "cloud_cover", "pressure_msl", "wind_speed_10m", "wind_direction_10m",
            "wind_gusts_10m"
        ]),
        "hourly": ",".join([
            "temperature_2m", "relative_humidity_2m", "precipitation_probability",
            "precipitation", "soil_temperature_0cm", "soil_moisture_0_to_1cm",
            "shortwave_radiation"
        ]),
        "daily": ",".join([
            "weather_code", "temperature_2m_max", "temperature_2m_min",
            "precipitation_sum", "precipitation_probability_max",
            "wind_speed_10m_max", "wind_gusts_10m_max", "wind_direction_10m_dominant",
            "et0_fao_evapotranspiration", "shortwave_radiation_sum"
        ]),
        "timezone": "auto",
        "forecast_days": 7
    }
    # A timeout prevents a slow external API from hanging the web request indefinitely.
    response = requests.get(FORECAST_URL, params=params, timeout=TIMEOUT)
    response.raise_for_status()
    data = response.json()
    current = data.get("current", {})
    hourly = data.get("hourly", {})
    daily = data.get("daily", {})
    now = current.get("time", "")
    hour_index = 0
    if now and hourly.get("time"):
        try:
            hour_index = min(range(len(hourly["time"])),
                             key=lambda i: abs(datetime.fromisoformat(hourly["time"][i]) -
                                               datetime.fromisoformat(now)))
        except (ValueError, TypeError):
            hour_index = 0

    # Safely read the closest hourly estimate for the current timestamp.
    def hourly_value(key):
        values = hourly.get(key) or []
        return values[hour_index] if hour_index < len(values) else None

    days = []
    count = len(daily.get("time", []))
    for i in range(count):
        def dval(key):
            values = daily.get(key) or []
            return values[i] if i < len(values) else None
        days.append({
            "date": dval("time"),
            "code": dval("weather_code"),
            "tmax": dval("temperature_2m_max"),
            "tmin": dval("temperature_2m_min"),
            "rain": dval("precipitation_sum"),
            "rain_probability": dval("precipitation_probability_max"),
            "wind": dval("wind_speed_10m_max"),
            "gust": dval("wind_gusts_10m_max"),
            "wind_direction": dval("wind_direction_10m_dominant"),
            "et0": dval("et0_fao_evapotranspiration"),
            "solar": dval("shortwave_radiation_sum")
        })
    return {
        "latitude": data.get("latitude"),
        "longitude": data.get("longitude"),
        "timezone": data.get("timezone"),
        "current": {
            "time": now,
            "temperature": current.get("temperature_2m"),
            "feels_like": current.get("apparent_temperature"),
            "humidity": current.get("relative_humidity_2m"),
            "precipitation": current.get("precipitation"),
            "cloud": current.get("cloud_cover"),
            "wind": current.get("wind_speed_10m"),
            "wind_direction": current.get("wind_direction_10m"),
            "gust": current.get("wind_gusts_10m"),
            "code": current.get("weather_code"),
            "soil_temperature": hourly_value("soil_temperature_0cm"),
            "soil_moisture": hourly_value("soil_moisture_0_to_1cm"),
            "solar": hourly_value("shortwave_radiation"),
            "et0": (daily.get("et0_fao_evapotranspiration") or [None])[0]
        },
        "days": days,
        "units": {
            "temperature": data.get("current_units", {}).get("temperature_2m", "°C"),
            "humidity": "%",
            "rain": "mm",
            "wind": data.get("current_units", {}).get("wind_speed_10m", "km/h"),
            "soil_moisture": "m³/m³",
            "solar": "W/m²",
            "et0": "mm"
        }
    }
