from datetime import date
from .crop_rules import CROPS

# Apply transparent conditional rules to one forecast day.
def _recommend(day, crop, stage, is_today=False):
    """Conservative screening rules. Not a field-specific irrigation schedule."""
    name = crop["label"]
    tmax, tmin = day.get("tmax"), day.get("tmin")
    rain = day.get("rain")
    rain_chance = day.get("rain_probability")
    wind = day.get("wind")
    et0 = day.get("et0")
    notes, factors = [], []

    # Heavy forecast rain can make field access difficult; avoid machinery on wet soil.
    if rain is not None and rain >= 15:
        notes.append(("Delay field operations", "Substantial forecast rainfall may make fields trafficable only after the soil drains; avoid machinery on wet soil."))
        factors.append(f"Forecast rainfall: {rain} mm")
    elif rain is not None and rain <= 2 and et0 is not None and et0 >= 4.5:
        notes.append(("Check irrigation need", "Hotter, higher atmospheric demand and little forecast rain can increase crop water demand. Check root-zone moisture before irrigating."))
        factors.append(f"Rain: {rain} mm; ET₀: {et0} mm")
    elif rain is not None and rain > 2:
        notes.append(("Review irrigation plan", "Some rainfall is forecast. Account for effective rainfall and field soil storage before scheduling irrigation."))
        factors.append(f"Forecast rainfall: {rain} mm")

    # Temperature bands are conservative watch alerts, not validated damage thresholds.
    if tmax is not None and tmax >= crop["heat_watch"]:
        notes.append(("Heat-stress watch", "High daytime temperature can increase stress, especially around flowering. Check crop condition and soil moisture; avoid blanket irrigation decisions."))
        factors.append(f"Maximum temperature: {tmax} °C")
    if tmin is not None and tmin <= crop["cold_watch"]:
        notes.append(("Cold-stress watch", "Low overnight temperature may slow growth or damage sensitive stages. Check local advisories and protect vulnerable crops where practical."))
        factors.append(f"Minimum temperature: {tmin} °C")
    if rain_chance is not None and rain_chance >= 60:
        notes.append(("Plan spraying carefully", "Rain is reasonably likely. Avoid applying foliar products immediately before rain; follow the product label's rain-free interval."))
        factors.append(f"Precipitation probability: {rain_chance}%")
    if wind is not None and wind >= 20:
        notes.append(("Avoid drift-prone spraying", "Elevated wind can increase spray drift. Follow label limits and local guidance before any application."))
        factors.append(f"Maximum wind: {wind} km/h")

    if stage in ("preparation", "pre-sowing") and rain is not None and rain < 5 and (tmax is None or tmax < crop["heat_watch"]):
        notes.append(("Assess seedbed readiness", "If the soil is workable and moisture is suitable, prepare the seedbed. Confirm local sowing window and soil condition first."))
    elif stage in ("sowing", "planting") and rain is not None and rain < 10:
        notes.append(("Check planting window", "Proceed only if soil temperature, moisture, seed quality and local planting calendar are suitable for this crop."))
    elif stage in ("flowering", "reproductive"):
        notes.append(("Monitor reproductive stage", "Inspect the field frequently for water stress, lodging, pests and disease symptoms during this sensitive growth period."))
    elif stage in ("maturity", "harvest"):
        if rain is not None and rain <= 2 and (rain_chance is None or rain_chance < 40):
            notes.append(("Check harvest readiness", "A relatively dry forecast may support harvest planning, but harvest only at the crop's correct maturity and grain/moisture standard."))
        else:
            notes.append(("Protect crop quality", "Review harvest timing and drying/storage arrangements; wet weather may delay field access or affect crop quality."))

    if not notes:
        notes.append(("Routine field scouting", "No strong weather trigger was identified by this screening tool. Inspect soil, crop condition and local forecasts before acting."))

    # Keep the output concise while preserving independent alerts.
    return [{
        "activity": title, "explanation": explanation,
        "factors": factors[:] if factors else ["No major weather trigger detected"]
    } for title, explanation in notes[:4]]

# Build a separate recommendation set for each day returned by the forecast API.
def build_recommendations(weather, crop_key, stage):
    crop = CROPS.get(crop_key, CROPS["wheat"])
    days = weather.get("days", [])
    result = []
    for index, day in enumerate(days):
        result.append({
            "date": day.get("date"),
            "is_today": index == 0,
            "recommendations": _recommend(day, crop, stage, index == 0)
        })
    return {
        "crop": crop["label"],
        "stage": stage,
        "today": result[0] if result else None,
        "days": result,
        "method_note": "Weather-triggered screening guidance, not a diagnosis or field-specific prescription. Soil texture, rooting depth, irrigation method, cultivar and local crop calendar are not known."
    }
