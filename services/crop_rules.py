# Crop-specific watch bands used by the recommendation rules below.
# These are conservative demonstration alerts, not locally validated agronomic thresholds.
# Crop watch bands are deliberately conservative alert triggers, not agronomic
# optimums or validated Pakistan-specific crop thresholds. See README references.
CROPS = {
    "wheat": {"label": "Wheat", "heat_watch": 32, "cold_watch": 2},
    "rice": {"label": "Rice", "heat_watch": 35, "cold_watch": 12},
    "cotton": {"label": "Cotton", "heat_watch": 38, "cold_watch": 12},
    "maize": {"label": "Maize", "heat_watch": 35, "cold_watch": 8},
    "sugarcane": {"label": "Sugarcane", "heat_watch": 38, "cold_watch": 10},
    "vegetables": {"label": "Vegetables", "heat_watch": 32, "cold_watch": 8}
}
