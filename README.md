# Fasal Grid

A Flask-based agricultural weather dashboard. It retrieves live weather and a seven-day forecast from Open-Meteo, resolves typed locations with Open-Meteo Geocoding, displays NASA GIBS satellite tiles, and generates cautious weather-triggered crop guidance.

## 1. Requirements

- Python 3.10 or newer
- Internet access (the app calls Open-Meteo and NASA GIBS)
- A modern browser

No API key is required for the public Open-Meteo endpoints used here. Review their current terms and usage limits before production deployment.

## 2. Run locally

### Windows (PowerShell)

```powershell
cd path\to\fasal_grid
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

### macOS / Linux

```bash
cd /path/to/fasal_grid
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
python app.py
```

Open **http://127.0.0.1:5000**. Keep the terminal open while using the site. Press Ctrl+C to stop it.

## 3. Use the website

1. Open the home page.
2. Allow location access when the browser asks. Geolocation normally requires HTTPS; `localhost` is treated as a secure context for local testing.
3. If you decline, type a town, city or district in the location search box, choose the correct result, then select **Load location**.
4. Choose a crop and its current growth stage. The dashboard reloads weather and recommendations for those choices.
5. Review the current conditions, seven-day forecast and daily recommendations.
6. Use **Change location** to search for another area. The map, weather and recommendations update together.

## 4. Project structure

```text
fasal_grid/
├── app.py
├── requirements.txt
├── .env.example
├── README.md
├── services/
│   ├── __init__.py
│   ├── weather.py
│   ├── crop_rules.py
│   └── recommendations.py
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── about.html
│   └── contact.html
└── static/
    ├── css/style.css
    ├── js/app.js
    └── img/   (put your logo here)
```

To add your logo, save it as `static/img/fasal-grid-logo.png`. The navbar and footer will display it automatically. If you use a different filename, update the image path in `templates/base.html`.

## 5. Data sources and limitations

- **Weather and forecast:** Open-Meteo Forecast API and Geocoding API. Variables not returned by the service are shown as unavailable; they are not replaced with fabricated readings.
- **Satellite:** NASA Global Imagery Browse Services (GIBS), VIIRS corrected-reflectance true-colour tiles. Satellite imagery can be delayed by acquisition/processing and can be obscured by clouds. It is a regional visual reference, not parcel-level field verification.
- **Recommendations:** transparent, rule-driven weather screening. FAO explains crop water demand using ETcrop = Kc × ET0, with Kc varying by crop and growth stage. This starter implementation does not claim to calculate a complete crop water balance or prescribe irrigation quantities. The temperature bands in `services/crop_rules.py` are conservative alert triggers for demonstration, not locally validated optimums or crop damage limits. Calibrate them with provincial agriculture extension guidance, local cultivar calendars, soil tests and agronomists before real farm use.
- Soil moisture and soil temperature are modelled/grid estimates from Open-Meteo where available, not measurements from a sensor installed in the user's field.
- The app does not diagnose pests or diseases. High humidity/rain alerts are only prompts to scout and consult local advisories.
- Seven-day forecasts are uncertain and can change. Check the latest forecast before taking costly or irreversible action.

### Useful agronomic references

1. FAO, *Crop Water Information / Crop Water Needs*: https://www.fao.org/4/S2022E/s2022e07.htm
2. FAO, *Crop Evapotranspiration – Guidelines for Computing Crop Water Requirements*, Irrigation and Drainage Paper 56: https://www.fao.org/4/X0490E/x0490e00.htm
3. FAO AQUASTAT, *Irrigation Water Requirement* (ETc = Kc × ETo): https://www.fao.org/aquastat/en/data-analysis/irrig-water-use/irrig-water-requirement/index.html
4. Open-Meteo API documentation: https://open-meteo.com/en/docs
5. NASA GIBS: https://www.earthdata.nasa.gov/data/tools/gibs

## 6. Deployment notes for fasalgrid.tech

This ZIP is a runnable application starter, not a configured hosting account or DNS deployment.

1. Point your domain's DNS records to a server/hosting provider that supports Python web apps.
2. Upload the project folder to the server.
3. Create a virtual environment and install `requirements.txt`.
4. Set a strong `SECRET_KEY` environment variable.
5. Run the production WSGI server, for example:
   ```bash
   gunicorn --workers 2 --bind 127.0.0.1:8000 app:app
   ```
6. Configure the hosting provider's reverse proxy (commonly Nginx) to forward HTTPS traffic to Gunicorn.
7. Enable an SSL certificate so browser geolocation works for visitors.
8. Set `FLASK_DEBUG=0`. Never expose Flask's development server or debug mode publicly.
9. Test mobile layouts, API failure states, location permissions and the GIBS layer after deployment.

For a public production service, add persistent logging, rate limiting, CSRF protection for any future forms, monitoring, privacy/terms pages reviewed for your actual practices, and a properly validated agronomic model.
