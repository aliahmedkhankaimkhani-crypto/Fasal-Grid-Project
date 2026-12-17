"""Seed data and source metadata for the Fasal Grid Smart Farming Calculator.

The price tables are dated snapshots, not claims of live prices. The market adapter
can be connected to a documented AMIS endpoint through AMIS_API_URL.
"""

MARKET_SOURCE_URL = "https://www.amis.pk/"
PBS_SOURCE_URL = "https://www.pbs.gov.pk/wp-content/uploads/2020/07/Annex_03.12.2026.pdf"
RECOMMENDATION_SOURCE_URL = "https://sfri.punjab.gov.pk/system/files/SFRI%20Guide%205_0.pdf"

# Punjab administrative coverage: 41 districts in the current district list.
DISTRICTS = [
    "Attock", "Bahawalnagar", "Bahawalpur", "Bhakkar", "Chakwal", "Chiniot",
    "Dera Ghazi Khan", "Faisalabad", "Gujranwala", "Gujrat", "Hafizabad",
    "Jhang", "Jhelum", "Kasur", "Khanewal", "Khushab", "Kot Addu", "Lahore",
    "Layyah", "Lodhran", "Mandi Bahauddin", "Mianwali", "Multan", "Murree",
    "Muzaffargarh", "Nankana Sahib", "Narowal", "Okara", "Pakpattan",
    "Rahim Yar Khan", "Rajanpur", "Rawalpindi", "Sahiwal", "Sargodha",
    "Sheikhupura", "Sialkot", "Talagang", "Taunsa", "Toba Tek Singh", "Vehari",
    "Wazirabad",
]

# PBS weekly fertilizer prices, 3 December 2026, Rs per 50 kg bag.
# Columns represented in the source: Rawalpindi, Gujranwala, Lahore, Faisalabad,
# Sargodha, Multan, Bahawalpur. None means PBS reported N.A.
PBS_CITIES = ["Rawalpindi", "Gujranwala", "Lahore", "Faisalabad", "Sargodha", "Multan", "Bahawalpur"]
FERTILIZER_PRICE_SNAPSHOT = {
    "updated_at": "2026-12-03",
    "source_name": "Pakistan Bureau of Statistics — weekly retail fertilizer prices",
    "source_url": PBS_SOURCE_URL,
    "unit": "PKR / 50 kg bag",
    "prices": {
        "urea": {"Rawalpindi": 5400, "Gujranwala": 5000, "Lahore": 4600, "Faisalabad": 4850, "Sargodha": 4683, "Multan": 4800, "Bahawalpur": 4587},
        "urea_other": {"Rawalpindi": 5200, "Gujranwala": 5000, "Lahore": 4530, "Faisalabad": 4850, "Sargodha": 4783, "Multan": 4675, "Bahawalpur": 4800},
        "can": {"Rawalpindi": 5200, "Gujranwala": 4300, "Lahore": 4450, "Faisalabad": None, "Sargodha": 4233, "Multan": 4325, "Bahawalpur": 3766},
        "ssp": {"Rawalpindi": None, "Gujranwala": 5000, "Lahore": 5100, "Faisalabad": 5000, "Sargodha": 5000, "Multan": None, "Bahawalpur": None},
        "sop": {"Rawalpindi": None, "Gujranwala": 15000, "Lahore": 15550, "Faisalabad": 15800, "Sargodha": 14800, "Multan": 15100, "Bahawalpur": 16099},
        "np": {"Rawalpindi": None, "Gujranwala": 10300, "Lahore": 11000, "Faisalabad": 10700, "Sargodha": 10317, "Multan": 10150, "Bahawalpur": 10600},
        "dap": {"Rawalpindi": 17000, "Gujranwala": 17200, "Lahore": 17250, "Faisalabad": 17200, "Sargodha": 17117, "Multan": 16400, "Bahawalpur": 17066},
        "npk": {"Rawalpindi": 10000, "Gujranwala": None, "Lahore": 11600, "Faisalabad": 9600, "Sargodha": 13500, "Multan": 9950, "Bahawalpur": 11200},
    },
}

# Each product object is used by both the product catalogue and calculator.
FERTILIZER_PRODUCTS = [
    {"id": "urea", "name": "Sona Urea", "generic": "Urea", "formula": "46% Nitrogen (N)", "pack_kg": 50, "image": "https://hmbsons.com/images/sona-urea.jpg", "fallback_image": "/static/assets/urea-photo.webp", "image_source_name": "HMB Sons", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "A nitrogen fertilizer commonly used to support leafy and vegetative crop growth. Apply in the timing and quantity recommended for the crop and soil."},
    {"id": "dap", "name": "DAP", "generic": "Di-ammonium phosphate", "formula": "18-46-0 (N-P₂O₅-K₂O)", "pack_kg": 50, "image": "https://hmbsons.com/images/sona-dap.png", "fallback_image": "/static/assets/dap-photo.webp", "image_source_name": "HMB Sons", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "A phosphorus-rich compound fertilizer that also supplies nitrogen. Often used at sowing or land preparation as directed by crop guidance."},
    {"id": "sop", "name": "SOP", "generic": "Sulphate of Potash", "formula": "Approx. 0-0-50 (K₂O)", "pack_kg": 50, "image": "https://hmbsons.com/images/sona-sop.jpg", "fallback_image": "/static/assets/sop.svg", "image_source_name": "Kissan Mall (photo credit via HMB Sons)", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "A potassium fertilizer. The price shown is from the PBS city-wise retail table; local availability may vary."},
    {"id": "urea_other", "name": "Other Urea", "generic": "Urea brands", "formula": "Nitrogen fertilizer", "pack_kg": 50, "image": "https://hmbsons.com/images/bubber-sher-urea.png", "fallback_image": "/static/assets/urea-other-photo.webp", "image_source_name": "HMB Sons", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "PBS category covering other urea brands listed in the weekly price report."},
    {"id": "can", "name": "CAN", "generic": "Calcium Ammonium Nitrate", "formula": "Nitrogen + Calcium", "pack_kg": 50, "image": "https://hmbsons.com/images/sarsabz-can.png", "fallback_image": "/static/assets/can-photo.webp", "image_source_name": "HMB Sons", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "A nitrogen fertilizer that also provides calcium. Use only where appropriate for crop and soil requirements."},
    {"id": "ssp", "name": "SSP", "generic": "Single Super Phosphate", "formula": "Phosphorus + Sulphur + Calcium", "pack_kg": 50, "image": "https://www.groupofgulzarandsons.com.pk/cdn/shop/files/IMG_0221.png?v=1736629033", "fallback_image": "/static/assets/ssp-photo.webp", "image_source_name": "Group of Gulzar and Sons", "image_source_url": "https://www.groupofgulzarandsons.com.pk/products/tara-ssp", "description": "A phosphate fertilizer source that also supplies sulphur and calcium. Check the exact grade on the bag."},
    {"id": "np", "name": "NP", "generic": "Nitrophosphate", "formula": "23-23 (grade varies)", "pack_kg": 50, "image": "https://hmbsons.com/images/sarsabz-np.png", "fallback_image": "/static/assets/np-photo.webp", "image_source_name": "HMB Sons", "image_source_url": "https://hmbsons.com/fertilizer.html", "description": "A nitrogen-phosphorus compound fertilizer. The exact nutrient grade depends on the listed product."},
    {"id": "npk", "name": "NPK", "generic": "Nitrogen-Phosphorus-Potassium", "formula": "Compound NPK blend", "pack_kg": 50, "image": "https://irfarm.com/cdn/shop/files/ZarkhezKhasNpk.webp?v=1762160550&width=1946", "fallback_image": "/static/assets/npk.svg", "image_source_name": "IR Farm", "image_source_url": "https://irfarm.com/products/engro-zarkhez-khas-fertilizer-50kg", "description": "A compound fertilizer containing N, P and K. Check the guaranteed analysis printed on the specific bag."},
]

# Crop market snapshot sourced from AusAgri's published AMIS-derived daily rate page.
# Prices are FQP in PKR / 100 kg, dated 13 December 2026; only reported markets are shown.
CROP_MARKET_SNAPSHOT = {
    "updated_at": "2026-12-13",
    "source_name": "AusAgri public mandi-rate page (reports AMIS Punjab wholesale rates)",
    "source_url": "https://ausagri.tech/kisan-corner/mandi-rates/",
    "unit": "PKR / 100 kg",
    "crops": {
        "wheat": {
            "display_name": "Wheat",
            "commodity": "Wheat",
            "markets": [
                {"market": "Dera Ghazi Khan", "low": 13750, "high": 14000, "fqp": 13875},
                {"market": "Lodhran", "low": 11500, "high": 11700, "fqp": 11600},
                {"market": "Rahim Yar Khan", "low": 11250, "high": 11250, "fqp": 11250},
                {"market": "Rawalpindi", "low": 14875, "high": 15250, "fqp": 15063},
            ],
        },
        "rice": {
            "basmati": {
                "display_name": "Rice (Basmati Super, new)",
                "commodity": "Rice Basmati Super (new)",
                "markets": [
                    {"market": "Dera Ghazi Khan", "low": 32500, "high": 33000, "fqp": 32750},
                    {"market": "Jhelum", "low": 28500, "high": 29000, "fqp": 28750},
                    {"market": "Lahore", "low": 27000, "high": 27000, "fqp": 27000},
                    {"market": "Rawalpindi", "low": 21000, "high": 22000, "fqp": 21500},
                    {"market": "Sahiwal", "low": 25500, "high": 25700, "fqp": 25600},
                    {"market": "Sialkot", "low": 29500, "high": 29700, "fqp": 29600},
                    {"market": "Gujrat (Sraialamgir)", "low": 30000, "high": 30400, "fqp": 30200},
                    {"market": "Talagang", "low": 24000, "high": 25000, "fqp": 24500},
                    {"market": "Wazirabad", "low": 26000, "high": 26600, "fqp": 26300},
                ],
            },
            "coarse": {
                "display_name": "Rice IRRI",
                "commodity": "Rice IRRI",
                "markets": [
                    {"market": "Chiniot", "low": 8500, "high": 9500, "fqp": 9000},
                    {"market": "Dera Ghazi Khan", "low": 11500, "high": 12000, "fqp": 11750},
                    {"market": "Lodhran", "low": 11000, "high": 11000, "fqp": 11000},
                    {"market": "Multan", "low": 10750, "high": 11000, "fqp": 10875},
                    {"market": "Rawalpindi", "low": 10000, "high": 11500, "fqp": 10750},
                ],
            },
        },
        "cotton": {
            "display_name": "Seed cotton (phutti)",
            "commodity": "Seed cotton (phutti)",
            "markets": [
                {"market": "Dera Ghazi Khan", "low": 22500, "high": 23750, "fqp": 23125},
                {"market": "Lodhran", "low": 18750, "high": 22000, "fqp": 20375},
            ],
            "data_quality_note": "The previously listed Rahim Yar Khan cotton figure (PKR 8,125 per 100 kg) has been excluded pending verification; it was an outlier against the other reported markets.",
        },
    },
}

# All district choices are available. Fertilizer retail data only covers seven PBS cities,
# so each district is associated with a practical nearby reference city, never presented as
# a district-specific quote.
DISTRICT_PRICE_CITY = {
    "Attock": "Rawalpindi", "Rawalpindi": "Rawalpindi", "Murree": "Rawalpindi",
    "Chakwal": "Rawalpindi", "Talagang": "Rawalpindi", "Jhelum": "Rawalpindi",
    "Gujrat": "Gujranwala", "Sialkot": "Gujranwala", "Narowal": "Gujranwala",
    "Gujranwala": "Gujranwala", "Wazirabad": "Gujranwala", "Hafizabad": "Gujranwala",
    "Mandi Bahauddin": "Gujranwala",
    "Lahore": "Lahore", "Kasur": "Lahore", "Sheikhupura": "Lahore", "Nankana Sahib": "Lahore",
    "Faisalabad": "Faisalabad", "Toba Tek Singh": "Faisalabad", "Chiniot": "Faisalabad", "Jhang": "Faisalabad",
    "Sargodha": "Sargodha", "Khushab": "Sargodha", "Mianwali": "Sargodha", "Bhakkar": "Sargodha",
    "Multan": "Multan", "Khanewal": "Multan", "Vehari": "Multan", "Lodhran": "Multan",
    "Dera Ghazi Khan": "Multan", "Layyah": "Multan", "Muzaffargarh": "Multan", "Kot Addu": "Multan",
    "Taunsa": "Multan", "Rajanpur": "Multan",
    "Bahawalpur": "Bahawalpur", "Bahawalnagar": "Bahawalpur", "Rahim Yar Khan": "Bahawalpur",
    "Sahiwal": "Faisalabad", "Okara": "Lahore", "Pakpattan": "Faisalabad",
}

# Recommendation values are bags per acre, as printed in SFRI-Guide-V (Punjab Agriculture
# Department, 2021). The 50 kg retail bag is used for the cost estimate and can be changed later.
CROP_RECOMMENDATIONS = {
    "wheat": {
        "low": {"label": "Poor soil", "bags": {"urea": 2.00, "dap": 2.00, "sop": 1.00}},
        "medium": {"label": "Medium soil", "bags": {"urea": 1.75, "dap": 1.50, "sop": 1.00}},
        "high": {"label": "Fertile soil", "bags": {"urea": 1.50, "dap": 1.25, "sop": 1.00}},
    },
    "rice": {
        "basmati": {"label": "Basmati rice", "bags": {"urea": 1.75, "dap": 1.50, "sop": 1.00}},
        "coarse": {"label": "Coarse / IRRI rice", "bags": {"urea": 2.25, "dap": 1.75, "sop": 1.25}},
    },
    "cotton": {
        "district_zones": {
            "multan": "markazi", "khanewal": "markazi", "vehari": "markazi", "lodhran": "markazi",
            "bahawalnagar": "markazi", "bahawalpur": "markazi", "dera ghazi khan": "markazi",
            "rajanpur": "markazi", "muzaffargarh": "markazi", "layyah": "markazi", "rahim yar khan": "markazi",
            "faisalabad": "sanvi", "toba tek singh": "sanvi", "jhang": "sanvi", "chiniot": "sanvi",
            "sargodha": "sanvi", "bhakkar": "sanvi", "mianwali": "sanvi", "sahiwal": "sanvi",
            "okara": "sanvi", "pakpattan": "sanvi",
        },
        "zones": {
            "markazi": {
                "low": {"label": "Poor soil", "bags": {"urea": 3.50, "dap": 1.75, "sop": 1.50}},
                "medium": {"label": "Medium soil", "bags": {"urea": 3.32, "dap": 1.50, "sop": 1.50}},
                "high": {"label": "Fertile soil", "bags": {"urea": 2.97, "dap": 1.30, "sop": 1.50}},
            },
            "sanvi": {
                "low": {"label": "Poor soil", "bags": {"urea": 3.25, "dap": 1.75, "sop": 1.25}},
                "medium": {"label": "Medium soil", "bags": {"urea": 3.00, "dap": 1.50, "sop": 1.25}},
                "high": {"label": "Fertile soil", "bags": {"urea": 2.50, "dap": 1.25, "sop": 1.25}},
            },
        },
    },
}
