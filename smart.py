from __future__ import annotations

import math
import os
from datetime import date, datetime
from typing import Any

from flask import Blueprint, current_app, url_for, jsonify, render_template, request
from werkzeug.exceptions import HTTPException
from dotenv import load_dotenv

load_dotenv()

from data import (
    CROP_MARKET_SNAPSHOT,
    CROP_RECOMMENDATIONS,
    DISTRICTS,
    DISTRICT_PRICE_CITY,
    FERTILIZER_PRICE_SNAPSHOT,
    FERTILIZER_PRODUCTS,
    MARKET_SOURCE_URL,
    PBS_SOURCE_URL,
    RECOMMENDATION_SOURCE_URL,
)
from providers import get_crop_market_data, get_fertilizer_prices

bp = Blueprint("smart_farming", __name__)


@bp.errorhandler(HTTPException)
def handle_http_error(error: HTTPException):
    if request.path.startswith("/api/"):
        return jsonify({"error": error.description or "API request failed."}), error.code
    return error


@bp.errorhandler(Exception)
def handle_unexpected_error(error: Exception):
    if request.path.startswith("/api/"):
        current_app.logger.exception("Unhandled API error on %s", request.path)
        return jsonify({
            "error": "The server could not complete this calculation. Check the Flask terminal for details, then try again."
        }), 500
    current_app.logger.exception("Unhandled website error")
    return "An unexpected server error occurred. Check the Flask terminal for details.", 500


AREA_TO_ACRES = {
    "acre": 1.0,
    "kanal": 1.0 / 8.0,
    "hectare": 2.4710538147,
}


def _round(value: float, digits: int = 2) -> float:
    return round(float(value) + 1e-10, digits)


def _district_key(district: str) -> str:
    return " ".join((district or "").strip().lower().split())


def _find_recommendation(crop: str, soil: str, variety: str, district: str) -> dict[str, Any]:
    crop_data = CROP_RECOMMENDATIONS[crop]
    if crop == "rice":
        key = "basmati" if variety == "basmati" else "coarse"
        row = crop_data[key]
        return {"rates": row, "label": row["label"], "zone_note": None}
    if crop == "cotton":
        district_key = _district_key(district)
        zone = crop_data["district_zones"].get(district_key, "markazi")
        row = crop_data["zones"][zone][soil]
        known = district_key in crop_data["district_zones"]
        return {
            "rates": row,
            "label": f"BT cotton — {zone.title()} area, {soil} soil",
            "zone_note": None if known else "A general Markazi-area reference is being used because the guide does not classify this district into its two cotton zones.",
        }
    row = crop_data[soil]
    return {"rates": row, "label": f"Irrigated wheat, {soil} soil", "zone_note": None}


def _get_prices(district: str, crop: str, variety: str = "basmati") -> tuple[dict[str, Any], dict[str, Any]]:
    market = get_crop_market_data(crop, district, variety)
    fertilizer = get_fertilizer_prices(district)
    return market, fertilizer


@bp.get("/smart-farming")
def smart():
    main_site_url = url_for("index")
    return render_template("smart.html", main_site_url=main_site_url)


@bp.get("/api/health")
def health():
    return jsonify({"ok": True, "service": "Fasal Grid Smart Farming Calculator"})


@bp.get("/api/meta")
def meta():
    return jsonify({
        "districts": DISTRICTS,
        "crops": [
            {"id": "wheat", "name": "Wheat", "urdu": "گندم"},
            {"id": "rice", "name": "Rice", "urdu": "چاول"},
            {"id": "cotton", "name": "Cotton", "urdu": "کپاس"},
        ],
        "units": ["acre", "kanal", "hectare"],
        "fertilizers": FERTILIZER_PRODUCTS,
        "sources": {
            "market": MARKET_SOURCE_URL,
            "fertilizer": PBS_SOURCE_URL,
            "recommendations": RECOMMENDATION_SOURCE_URL,
        },
    })


@bp.get("/api/prices")
def prices():
    district = request.args.get("district", "Lahore")
    crop = request.args.get("crop", "wheat").lower()
    variety = request.args.get("variety", "basmati").lower()
    if district not in DISTRICTS:
        return jsonify({"error": "Please select a valid Punjab district."}), 400
    if crop not in CROP_RECOMMENDATIONS:
        return jsonify({"error": "Please select wheat, rice or cotton."}), 400
    if variety not in ("basmati", "coarse"):
        variety = "basmati"
    market, fertilizer = _get_prices(district, crop, variety)
    return jsonify({"district": district, "market": market, "fertilizers": fertilizer})


@bp.post("/api/calculate")
def calculate():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "The calculator request was not valid JSON. Refresh the page and try again."}), 400
    crop = str(payload.get("crop", "wheat")).lower()
    district = str(payload.get("district", "Lahore"))
    unit = str(payload.get("unit", "acre")).lower()
    soil = str(payload.get("soil", "medium")).lower()
    variety = str(payload.get("variety", "basmati")).lower()

    try:
        area_value = float(payload.get("area", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid land area."}), 400

    if crop not in CROP_RECOMMENDATIONS:
        return jsonify({"error": "Please select a supported crop."}), 400
    if district not in DISTRICTS:
        return jsonify({"error": "Please select a valid Punjab district."}), 400
    if unit not in AREA_TO_ACRES:
        return jsonify({"error": "Choose acres, kanal or hectares."}), 400
    if soil not in ("low", "medium", "high"):
        return jsonify({"error": "Choose a soil-fertility level."}), 400
    if area_value <= 0 or area_value > 1_000_000:
        return jsonify({"error": "Area must be greater than zero and within a reasonable range."}), 400

    acres = area_value * AREA_TO_ACRES[unit]
    rec = _find_recommendation(crop, soil, variety, district)
    market, fertilizer = _get_prices(district, crop, variety)

    price_by_id = {p["id"]: p for p in fertilizer["products"]}
    lines = []
    total_estimated_cost = 0.0
    for fid, bags_per_acre in rec["rates"]["bags"].items():
        need = bags_per_acre * acres
        whole_bags = math.ceil(need - 1e-9)
        product = price_by_id.get(fid)
        if not product or product.get("price") is None:
            price = None
            subtotal = None
        else:
            price = float(product["price"])
            subtotal = whole_bags * price
            total_estimated_cost += subtotal
        lines.append({
            "id": fid,
            "name": product["name"] if product else fid.upper(),
            "bags_per_acre": bags_per_acre,
            "required_bags": _round(need, 2),
            "whole_bags_to_buy": whole_bags,
            "price_per_50kg_bag": price,
            "estimated_purchase_cost": subtotal,
            "image": product.get("image") if product else None,
            "fallback_image": product.get("fallback_image") if product else None,
        })

    # Farmer-supplied optional extra fertilizer dose, expressed in 50 kg bags per acre.
    extras = payload.get("extras", [])
    if isinstance(extras, list):
        for item in extras[:10]:
            try:
                name = str(item.get("name", "Custom fertilizer")).strip()[:60] or "Custom fertilizer"
                bags_per_acre = float(item.get("bags_per_acre", 0))
                price = float(item.get("price_per_bag", 0))
                if bags_per_acre < 0 or price < 0:
                    continue
                need = bags_per_acre * acres
                whole_bags = math.ceil(need - 1e-9)
                subtotal = whole_bags * price
                total_estimated_cost += subtotal
                lines.append({
                    "id": "custom",
                    "name": name,
                    "bags_per_acre": bags_per_acre,
                    "required_bags": _round(need, 2),
                    "whole_bags_to_buy": whole_bags,
                    "price_per_50kg_bag": price,
                    "estimated_purchase_cost": subtotal,
                    "image": "/static/assets/custom-bag.svg",
                    "custom": True,
                })
            except (TypeError, ValueError, AttributeError):
                continue

    expected_yield = payload.get("expected_yield_maunds_per_acre")
    gross_revenue = None
    if expected_yield not in (None, ""):
        try:
            yield_value = float(expected_yield)
            if yield_value < 0 or yield_value > 10000:
                raise ValueError
            crop_price = market.get("selected_rate_per_40kg")
            if crop_price is not None:
                gross_revenue = _round(yield_value * acres * float(crop_price), 2)
        except (TypeError, ValueError):
            return jsonify({"error": "Expected yield must be a valid non-negative number of maunds per acre."}), 400

    return jsonify({
        "district": district,
        "crop": crop,
        "soil": soil,
        "recommendation_label": rec["label"],
        "zone_note": rec["zone_note"],
        "area_input": area_value,
        "unit": unit,
        "area_acres": _round(acres, 4),
        "fertilizer_lines": lines,
        "total_fertilizer_cost": _round(total_estimated_cost, 2),
        "market": market,
        "fertilizer_price_source": fertilizer["source_name"],
        "fertilizer_price_date": fertilizer["updated_at"],
        "gross_revenue_estimate": gross_revenue,
        "gross_revenue_disclaimer": "Gross crop value only; excludes seed, water, labour, machinery, transport, rent, losses and other costs.",
        "calculation_note": "Fertilizer doses are scaled from a published per-acre recommendation. Full 50 kg bags are rounded up for the purchase-cost estimate; actual nutrient needs and bag sizes must be checked locally.",
    })


