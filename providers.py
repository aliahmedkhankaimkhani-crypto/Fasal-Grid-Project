from __future__ import annotations

import os
from datetime import date
from typing import Any
from urllib.parse import urlencode

import requests

from data import (
    CROP_MARKET_SNAPSHOT,
    DISTRICT_PRICE_CITY,
    FERTILIZER_PRICE_SNAPSHOT,
    FERTILIZER_PRODUCTS,
)

TIMEOUT = 9


def _normalise(value: str) -> str:
    return " ".join((value or "").strip().lower().replace("-", " ").split())


def _fetch_amis_api(crop: str, district: str, variety: str = "") -> dict[str, Any] | None:
    """Optional official/provider JSON adapter.

    Set AMIS_API_URL to a documented endpoint you have permission to use. The endpoint
    should accept crop and district query parameters and return JSON:
      {"updated_at":"YYYY-MM-DD","prices":[
        {"market":"Lahore","low":12000,"high":13000,"fqp":12500,
         "unit":"PKR/100kg"}]}
    No undocumented endpoint is hard-coded.
    """
    url = os.getenv("AMIS_API_URL", "").strip()
    if not url:
        return None
    try:
        response = requests.get(
            url,
            params={"crop": crop, "district": district, **({"variety": variety} if crop == "rice" else {})},
            headers={"Accept": "application/json", "User-Agent": "PunjabSmartFarming/1.0"},
            timeout=TIMEOUT,
        )
        response.raise_for_status()
        payload = response.json()
        rows = payload.get("prices", [])
        if not isinstance(rows, list) or not rows:
            return None
        clean = []
        for row in rows:
            try:
                low = float(row.get("low", row.get("fqp")))
                high = float(row.get("high", row.get("fqp")))
                fqp = float(row.get("fqp", (low + high) / 2))
                clean.append({
                    "market": str(row.get("market", district)),
                    "low": low,
                    "high": high,
                    "fqp": fqp,
                })
            except (TypeError, ValueError):
                continue
        if not clean:
            return None
        return {
            "updated_at": str(payload.get("updated_at") or date.today().isoformat()),
            "source_name": str(payload.get("source_name") or "Configured AMIS-compatible JSON feed"),
            "source_url": url,
            "unit": "PKR / 100 kg",
            "markets": clean,
            "is_live": True,
        }
    except (requests.RequestException, ValueError, TypeError):
        return None


def get_crop_market_data(crop: str, district: str, variety: str = "basmati") -> dict[str, Any]:
    live = _fetch_amis_api(crop, district, variety)
    if live:
        rows = live["markets"]
        average = sum(row["fqp"] for row in rows) / len(rows)
        selected_market = next((r for r in rows if _normalise(r["market"]) == _normalise(district)), None)
        chosen = selected_market or {"market": "Punjab reported-market average", "fqp": average, "low": min(r["low"] for r in rows), "high": max(r["high"] for r in rows)}
        return {
            **live,
            "crop_name": crop.title(),
            "selected_market": chosen["market"],
            "selected_rate_per_100kg": round(chosen["fqp"], 2),
            "selected_rate_per_40kg": round(chosen["fqp"] * 0.4, 2),
            "province_average_per_100kg": round(average, 2),
            "district_match": selected_market is not None,
        }

    snapshot = CROP_MARKET_SNAPSHOT
    crop_info = snapshot["crops"][crop]
    if crop == "rice":
        crop_info = crop_info["basmati" if variety == "basmati" else "coarse"]
    rows = crop_info["markets"]
    # Use a direct same-name market when present; otherwise use the mean of the reported
    # markets for this particular commodity. Do not imply that this is a district quote.
    selected = next((r for r in rows if _normalise(r["market"]) == _normalise(district)), None)
    avg = sum(r["fqp"] for r in rows) / len(rows)
    chosen_rate = selected["fqp"] if selected else avg
    return {
        "updated_at": snapshot["updated_at"],
        "source_name": snapshot["source_name"],
        "source_url": snapshot["source_url"],
        "unit": snapshot["unit"],
        "crop_name": crop_info["display_name"],
        "commodity": crop_info["commodity"],
        "markets": rows,
        "selected_market": selected["market"] if selected else "Reported-market average",
        "selected_rate_per_100kg": round(chosen_rate, 2),
        "selected_rate_per_40kg": round(chosen_rate * 0.4, 2),
        "province_average_per_100kg": round(avg, 2),
        "district_match": selected is not None,
        "is_live": False,
        "status_note": "Dated public snapshot. Configure a verified AMIS JSON endpoint for automatic refresh; the public AMIS pages found during setup did not expose documented API credentials or endpoint documentation." + (" " + crop_info["data_quality_note"] if crop_info.get("data_quality_note") else ""),
    }


def _fetch_fertilizer_api(district: str) -> dict[str, Any] | None:
    """Optional documented regional fertilizer-price JSON provider."""
    url = os.getenv("FERTILIZER_API_URL", "").strip()
    if not url:
        return None
    try:
        response = requests.get(
            url,
            params={"district": district},
            headers={"Accept": "application/json", "User-Agent": "PunjabSmartFarming/1.0"},
            timeout=TIMEOUT,
        )
        response.raise_for_status()
        payload = response.json()
        api_rows = payload.get("products", [])
        if not isinstance(api_rows, list) or not api_rows:
            return None
        price_map = {}
        for row in api_rows:
            try:
                price_map[str(row.get("id", "")).lower()] = {
                    "price": float(row.get("price")),
                    "city": str(row.get("city") or district),
                }
            except (TypeError, ValueError, AttributeError):
                continue
        if not price_map:
            return None
        reference_city = next((item["city"] for item in price_map.values()), district)
        products = []
        for product in FERTILIZER_PRODUCTS:
            item = price_map.get(product["id"])
            products.append({
                **product,
                "price": item["price"] if item else None,
                "price_unit": "PKR / 50 kg bag",
                "price_city": item["city"] if item else "Not reported",
                "district_reference_city": reference_city,
            })
        return {
            "updated_at": str(payload.get("updated_at") or date.today().isoformat()),
            "source_name": str(payload.get("source_name") or "Configured fertilizer price feed"),
            "source_url": url,
            "reference_city": reference_city,
            "note": "Prices returned by the configured fertilizer provider. Confirm pack weight and local shop price before purchase.",
            "products": products,
            "is_live": True,
        }
    except (requests.RequestException, ValueError, TypeError):
        return None


def get_fertilizer_prices(district: str) -> dict[str, Any]:
    live = _fetch_fertilizer_api(district)
    if live:
        return live

    snapshot = FERTILIZER_PRICE_SNAPSHOT
    reference_city = DISTRICT_PRICE_CITY.get(district, "Lahore")
    product_by_id = {p["id"]: p for p in FERTILIZER_PRODUCTS}
    rows = []
    for fid, city_prices in snapshot["prices"].items():
        product = product_by_id[fid]
        price = city_prices.get(reference_city)
        price_source_city = reference_city
        if price is None:
            valid = [v for v in city_prices.values() if isinstance(v, (int, float))]
            price = round(sum(valid) / len(valid), 2) if valid else None
            price_source_city = "PBS reported-city average"
        rows.append({
            **product,
            "price": price,
            "price_unit": "PKR / 50 kg bag",
            "price_city": price_source_city,
            "district_reference_city": reference_city,
        })
    return {
        "updated_at": snapshot["updated_at"],
        "source_name": snapshot["source_name"],
        "source_url": snapshot["source_url"],
        "reference_city": reference_city,
        "note": "PBS prices are city-level weekly observations. The selected district is mapped to a reference city; this is not a shop quote or district-specific price.",
        "products": rows,
        "is_live": False,
    }
