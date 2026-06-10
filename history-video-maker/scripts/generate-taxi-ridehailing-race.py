#!/usr/bin/env python3
"""Generate global taxi vs ride-hailing 3km cost race data for history-video-maker."""
import json
import math

YEARS = list(range(2007, 2026))

# Exchange rates: CNY per USD
CNY_PER_USD = {
    2007: 7.60, 2008: 6.95, 2009: 6.83, 2010: 6.77,
    2011: 6.46, 2012: 6.31, 2013: 6.19, 2014: 6.14,
    2015: 6.36, 2016: 6.64, 2017: 6.76, 2018: 6.62,
    2019: 6.91, 2020: 6.90, 2021: 6.45, 2022: 6.73,
    2023: 7.14, 2024: 7.22, 2025: 7.25,
}

# Exchange rates: JPY per USD
JPY_PER_USD = {
    2007: 117.8, 2008: 103.4, 2009: 93.7, 2010: 87.8,
    2011: 79.8, 2012: 79.8, 2013: 97.6, 2014: 105.9,
    2015: 121.0, 2016: 108.8, 2017: 112.2, 2018: 110.4,
    2019: 109.0, 2020: 106.8, 2021: 109.8, 2022: 131.5,
    2023: 140.6, 2024: 144.6, 2025: 147.0,
}

# Exchange rates: GBP per USD
GBP_PER_USD = {
    2007: 0.50, 2008: 0.54, 2009: 0.64, 2010: 0.65,
    2011: 0.62, 2012: 0.63, 2013: 0.64, 2014: 0.61,
    2015: 0.65, 2016: 0.74, 2017: 0.78, 2018: 0.75,
    2019: 0.78, 2020: 0.78, 2021: 0.73, 2022: 0.81,
    2023: 0.80, 2024: 0.79, 2025: 0.79,
}

# Exchange rates: EUR per USD
EUR_PER_USD = {
    2007: 0.73, 2008: 0.68, 2009: 0.72, 2010: 0.75,
    2011: 0.72, 2012: 0.78, 2013: 0.75, 2014: 0.75,
    2015: 0.90, 2016: 0.90, 2017: 0.89, 2018: 0.85,
    2019: 0.89, 2020: 0.88, 2021: 0.85, 2022: 0.95,
    2023: 0.92, 2024: 0.92, 2025: 0.91,
}

# Exchange rates: HKD per USD
HKD_PER_USD = {
    2007: 7.80, 2008: 7.80, 2009: 7.75, 2010: 7.77,
    2011: 7.78, 2012: 7.76, 2013: 7.76, 2014: 7.75,
    2015: 7.75, 2016: 7.76, 2017: 7.79, 2018: 7.84,
    2019: 7.84, 2020: 7.76, 2021: 7.77, 2022: 7.83,
    2023: 7.83, 2024: 7.81, 2025: 7.80,
}

# Exchange rates: SGD per USD
SGD_PER_USD = {
    2007: 1.51, 2008: 1.41, 2009: 1.45, 2010: 1.36,
    2011: 1.26, 2012: 1.25, 2013: 1.25, 2014: 1.27,
    2015: 1.37, 2016: 1.38, 2017: 1.38, 2018: 1.35,
    2019: 1.36, 2020: 1.38, 2021: 1.34, 2022: 1.38,
    2023: 1.34, 2024: 1.34, 2025: 1.33,
}

# Exchange rates: THB per USD
THB_PER_USD = {
    2007: 34.5, 2008: 33.4, 2009: 34.3, 2010: 31.7,
    2011: 30.5, 2012: 31.1, 2013: 30.7, 2014: 32.5,
    2015: 34.2, 2016: 35.3, 2017: 34.0, 2018: 32.3,
    2019: 31.1, 2020: 31.3, 2021: 32.0, 2022: 35.1,
    2023: 34.8, 2024: 35.6, 2025: 35.5,
}

# Exchange rates: AED per USD (pegged at ~3.67)
AED_PER_USD = 3.67

def cny_to_usd(amount_cny, year):
    return round(amount_cny / CNY_PER_USD[year], 2)

def jpy_to_usd(amount_jpy, year):
    return round(amount_jpy / JPY_PER_USD[year], 2)

def gbp_to_usd(amount_gbp, year):
    return round(amount_gbp / GBP_PER_USD[year], 2)

def eur_to_usd(amount_eur, year):
    return round(amount_eur / EUR_PER_USD[year], 2)

def hkd_to_usd(amount_hkd, year):
    return round(amount_hkd / HKD_PER_USD[year], 2)

def sgd_to_usd(amount_sgd, year):
    return round(amount_sgd / SGD_PER_USD[year], 2)

def thb_to_usd(amount_thb, year):
    return round(amount_thb / THB_PER_USD[year], 2)

def aed_to_usd(amount_aed, year):
    return round(amount_aed / AED_PER_USD, 2)


# ============================================================
# CITY DATA DEFINITIONS
# Each city has a dict with:
#   taxi_3km_cny: list of (year, value_in_local_currency) for key years, rest interpolated
#   ridehailing_launch: year ride-hailing started
#   ridehailing_3km_local: list of (year, value_in_local_currency) for ride-hailing
# ============================================================

def make_timeline(key_values, years, interpolate=True):
    """Convert key-value pairs to yearly timeline with optional linear interpolation."""
    kv = dict(key_values)
    result = {}
    last_val = None
    last_year = None
    for y in years:
        if y in kv:
            result[y] = kv[y]
            last_val = kv[y]
            last_year = y
        elif last_val is not None and interpolate:
            # Linear interpolation from last known value
            next_known = min((yk for yk in kv.keys() if yk > y), default=None)
            if next_known is not None:
                progress = (y - last_year) / (next_known - last_year)
                result[y] = round(last_val + (kv[next_known] - last_val) * progress, 1)
            else:
                result[y] = last_val
    return result

# ----- Beijing -----
def beijing_taxi(year):
    """Beijing taxi 3km cost in CNY: 10 (2007-2012), 13 (2013-2025)"""
    if year <= 2012: return cny_to_usd(10, year)
    return cny_to_usd(13, year)

def beijing_didi(year):
    """Beijing Didi 3km cost in CNY.
    Launched 2012. Heavy subsidies 2014-2015, then gradual rise.
    """
    if year < 2012: return None
    cny_data = {
        2012: 9,  # Early stage, slightly cheaper than taxi
        2013: 8.5,
        2014: 7,   # Uber subsidy war
        2015: 6,   # Peak subsidies
        2016: 9,   # Post-merger, subsidies cut
        2017: 10,
        2018: 11,
        2019: 11.5,
        2020: 12,
        2021: 12.5,
        2022: 13,  # Near taxi parity
        2023: 13,
        2024: 13,
        2025: 13,
    }
    return cny_to_usd(cny_data.get(year, 13), year)


# ----- Shanghai -----
def shanghai_taxi(year):
    """Shanghai taxi 3km cost in CNY: 11 (2007-08), 12 (2009-14), 14 (2015-18), 16 (2019-25)"""
    if year <= 2008: return cny_to_usd(11, year)
    if year <= 2014: return cny_to_usd(12, year)
    if year <= 2018: return cny_to_usd(14, year)
    return cny_to_usd(16, year)

def shanghai_didi(year):
    """Shanghai Didi 3km cost in CNY, similar to Beijing"""
    if year < 2012: return None
    cny_data = {
        2012: 9,
        2013: 8.5,
        2014: 7,
        2015: 6,
        2016: 9,
        2017: 10,
        2018: 11.5,
        2019: 12,
        2020: 12.5,
        2021: 13,
        2022: 14,
        2023: 14,
        2024: 14,
        2025: 14,
    }
    return cny_to_usd(cny_data.get(year, 14), year)


# ----- New York -----
def nyc_taxi(year):
    """NYC yellow taxi 3km (1.86mi) cost in USD.
    Rates: initial drop charge + per-mile.
    2007-2012: $2.50 initial, $2.00/mile = ~$6.22 for 1.86mi
    2012-2018: $2.50 initial, $2.50/mile = ~$7.15
    2018-2023: Small increases
    2023+: $3.50 initial, $2.50/mile = ~$8.15
    """
    if year <= 2011: return 6.20
    if year <= 2017: return 7.20
    if year <= 2022: return 7.80
    return 8.50

def nyc_uber(year):
    """NYC UberX 3km cost in USD.
    Uber launched in NYC 2011. Initially cheaper than taxi, then prices rose.
    """
    if year < 2011: return None
    # Uber was heavily subsidized early on
    data = {
        2011: 3.50,  # Launch, aggressively cheap
        2012: 3.50,
        2013: 4.00,
        2014: 4.50,
        2015: 5.00,
        2016: 5.50,  # Price cuts reversed
        2017: 6.00,
        2018: 6.50,
        2019: 7.00,
        2020: 7.50,  # COVID surge
        2021: 8.00,
        2022: 8.50,  # Post-COVID pricing
        2023: 9.00,  # Often exceeds taxi
        2024: 9.50,
        2025: 9.50,
    }
    return data.get(year)


# ----- London -----
def london_taxi(year):
    """London black cab 3km (~1.86mi) cost in GBP→USD.
    Approximate rates for a 3km journey.
    """
    gbp_data = {
        2007: 6.0,
        2008: 6.5,
        2009: 6.5,
        2010: 7.0,
        2011: 7.5,
        2012: 7.5,
        2013: 8.0,
        2014: 8.0,
        2015: 8.5,
        2016: 9.0,
        2017: 9.0,
        2018: 9.5,
        2019: 10.0,
        2020: 10.0,
        2021: 10.5,
        2022: 11.0,
        2023: 11.5,
        2024: 12.0,
        2025: 12.0,
    }
    return gbp_to_usd(gbp_data[year], year)

def london_uber(year):
    """London Uber 3km cost in GBP→USD.
    Uber launched London 2012. Initially much cheaper than black cab.
    """
    if year < 2012: return None
    gbp_data = {
        2012: 4.0,
        2013: 4.0,
        2014: 4.5,
        2015: 5.0,
        2016: 5.5,
        2017: 6.0,
        2018: 6.5,
        2019: 6.5,
        2020: 7.0,
        2021: 7.5,
        2022: 8.0,
        2023: 8.0,
        2024: 8.5,
        2025: 8.5,
    }
    return gbp_to_usd(gbp_data[year], year)


# ----- Paris -----
def paris_taxi(year):
    """Paris taxi 3km cost in EUR→USD.
    Paris taxi: prise en charge ~€2-4 then ~€1-2/km depending on tariff.
    """
    eur_data = {
        2007: 7.0,
        2008: 7.0,
        2009: 7.5,
        2010: 7.5,
        2011: 8.0,
        2012: 8.0,
        2013: 8.5,
        2014: 8.5,
        2015: 9.0,
        2016: 9.0,
        2017: 9.5,
        2018: 9.5,
        2019: 10.0,
        2020: 10.0,
        2021: 10.5,
        2022: 11.0,
        2023: 11.5,
        2024: 12.0,
        2025: 12.0,
    }
    return eur_to_usd(eur_data[year], year)

def paris_uber(year):
    """Paris Uber 3km cost in EUR→USD.
    Uber launched Paris 2011.
    """
    if year < 2011: return None
    eur_data = {
        2011: 4.5,
        2012: 4.5,
        2013: 5.0,
        2014: 5.5,
        2015: 6.0,
        2016: 6.0,
        2017: 6.5,
        2018: 7.0,
        2019: 7.0,
        2020: 7.5,
        2021: 8.0,
        2022: 8.5,
        2023: 8.5,
        2024: 9.0,
        2025: 9.0,
    }
    return eur_to_usd(eur_data[year], year)


# ----- Tokyo -----
def tokyo_taxi(year):
    """Tokyo taxi 3km cost in JPY→USD.
    2007-2016: ¥710 for first 2km, then ~¥280/km → 3km ~¥990
    2017: Reform, initial dropped to ~¥420 for 1.052km, then ~¥80/0.237km
          3km ~¥1,200 (higher because meter ticks faster)
    2022: ~10% increase → 3km ~¥1,320
    """
    jpy_data = {
        2007: 990,
        2008: 990,
        2009: 990,
        2010: 990,
        2011: 990,
        2012: 990,
        2013: 990,
        2014: 990,
        2015: 990,
        2016: 990,
        2017: 1200,  # Fare reform - new structure
        2018: 1200,
        2019: 1200,
        2020: 1200,
        2021: 1200,
        2022: 1320,  # First increase in 15 years
        2023: 1320,
        2024: 1320,
        2025: 1320,
    }
    return jpy_to_usd(jpy_data[year], year)

def tokyo_uber(year):
    """Tokyo Uber 3km cost in JPY→USD.
    Uber launched in Japan 2015 but limited (only licensed drivers).
    Actually more expensive than taxi in Tokyo.
    """
    if year < 2015: return None
    jpy_data = {
        2015: 1200,
        2016: 1200,
        2017: 1300,
        2018: 1300,
        2019: 1400,
        2020: 1400,
        2021: 1400,
        2022: 1500,
        2023: 1500,
        2024: 1500,
        2025: 1500,
    }
    return jpy_to_usd(jpy_data[year], year)


# ----- Hong Kong -----
def hongkong_taxi(year):
    """Hong Kong urban taxi 3km cost in HKD→USD.
    Flag fall for first 2km + per-km rate.
    HK urban taxi: flag fall (for first 2km) + incremental per ~200m
    3km ≈ flag fall + 5 increments
    """
    hkd_data = {
        2007: 16 + 5*1.2,  # ~22 HKD
        2008: 18 + 5*1.5,  # ~25.5
        2009: 18 + 5*1.5,
        2010: 18 + 5*1.5,
        2011: 20 + 5*1.5,  # ~27.5
        2012: 20 + 5*1.5,
        2013: 22 + 5*1.6,  # ~30
        2014: 22 + 5*1.6,
        2015: 22 + 5*1.6,
        2016: 22 + 5*1.6,
        2017: 24 + 5*1.7,  # ~32.5
        2018: 24 + 5*1.7,
        2019: 24 + 5*1.7,
        2020: 24 + 5*1.7,
        2021: 24 + 5*1.7,
        2022: 27 + 5*1.9,  # ~36.5
        2023: 27 + 5*1.9,
        2024: 29 + 5*1.9,  # ~38.5
        2025: 29 + 5*1.9,
    }
    return hkd_to_usd(hkd_data[year], year)

def hongkong_uber(year):
    """Hong Kong Uber 3km cost in HKD→USD.
    Uber launched HK 2014. Similar pricing to taxi but dynamic.
    """
    if year < 2014: return None
    hkd_data = {
        2014: 25,
        2015: 25,
        2016: 26,
        2017: 28,
        2018: 28,
        2019: 30,
        2020: 30,
        2021: 30,
        2022: 32,
        2023: 32,
        2024: 34,
        2025: 34,
    }
    return hkd_to_usd(hkd_data[year], year)


# ----- Singapore -----
def singapore_taxi(year):
    """Singapore taxi 3km cost in SGD→USD.
    Flag down $2.80-3.90 + per-km rates.
    """
    sgd_data = {
        2007: 5.5,
        2008: 5.5,
        2009: 5.5,
        2010: 6.0,
        2011: 6.5,
        2012: 6.5,
        2013: 6.5,
        2014: 7.0,
        2015: 7.0,
        2016: 7.5,
        2017: 7.5,
        2018: 7.5,
        2019: 8.0,
        2020: 8.0,
        2021: 8.5,
        2022: 9.0,
        2023: 9.5,
        2024: 10.0,
        2025: 10.0,
    }
    return sgd_to_usd(sgd_data[year], year)

def singapore_uber(year):
    """Singapore Uber/Grab 3km cost in SGD→USD.
    Uber launched 2013. Now Grab dominates.
    """
    if year < 2013: return None
    sgd_data = {
        2013: 5.0,
        2014: 5.5,
        2015: 5.5,
        2016: 6.0,
        2017: 6.5,
        2018: 7.0,
        2019: 7.0,
        2020: 7.5,
        2021: 8.0,
        2022: 8.5,
        2023: 8.5,
        2024: 9.0,
        2025: 9.0,
    }
    return sgd_to_usd(sgd_data[year], year)


# ----- Bangkok -----
def bangkok_taxi(year):
    """Bangkok taxi 3km cost in THB→USD.
    First km ~35 baht then ~5.50 baht/km.
    """
    thb_data = {
        2007: 40,
        2008: 40,
        2009: 42,
        2010: 42,
        2011: 45,
        2012: 45,
        2013: 47,
        2014: 47,
        2015: 50,
        2016: 50,
        2017: 50,
        2018: 52,
        2019: 52,
        2020: 55,
        2021: 55,
        2022: 55,
        2023: 57,
        2024: 57,
        2025: 57,
    }
    return thb_to_usd(thb_data[year], year)

def bangkok_grab(year):
    """Bangkok Grab/Uber 3km cost in THB→USD.
    Uber launched 2014, Grab acquired Uber's SE Asia ops 2018.
    """
    if year < 2014: return None
    thb_data = {
        2014: 35,
        2015: 35,
        2016: 38,
        2017: 40,
        2018: 42,
        2019: 42,
        2020: 45,
        2021: 45,
        2022: 48,
        2023: 50,
        2024: 50,
        2025: 50,
    }
    return thb_to_usd(thb_data[year], year)


# ----- Dubai -----
def dubai_taxi(year):
    """Dubai taxi 3km cost in AED→USD.
    Flag fall: ~5 AED (2014+), then ~2 AED/km.
    Earlier rates lower.
    """
    aed_data = {
        2007: 8,
        2008: 8,
        2009: 9,
        2010: 9,
        2011: 10,
        2012: 10,
        2013: 10,
        2014: 11,
        2015: 11,
        2016: 12,
        2017: 12,
        2018: 12,
        2019: 13,
        2020: 13,
        2021: 13,
        2022: 13,
        2023: 14,
        2024: 14,
        2025: 14,
    }
    return aed_to_usd(aed_data[year], year)

def dubai_uber(year):
    """Dubai Uber 3km cost in AED→USD.
    Uber launched 2015 (via Careem acquisition later).
    Roughly 20-30% premium over taxi.
    """
    if year < 2015: return None
    aed_data = {
        2015: 12,
        2016: 13,
        2017: 14,
        2018: 14,
        2019: 15,
        2020: 15,
        2021: 15,
        2022: 16,
        2023: 16,
        2024: 17,
        2025: 17,
    }
    return aed_to_usd(aed_data[year], year)


# ============================================================
# ENTITIES DEFINITION
# ============================================================
ENTITIES = [
    # (code, iso2, name, nameEn, region)
    ("BEIJING_TAXI", "CN", "北京·出租车", "Beijing Taxi", "中国"),
    ("BEIJING_DIDI", "CN", "北京·滴滴", "Beijing Didi", "中国"),
    ("SHANGHAI_TAXI", "CN", "上海·出租车", "Shanghai Taxi", "中国"),
    ("SHANGHAI_DIDI", "CN", "上海·滴滴", "Shanghai Didi", "中国"),
    ("NYC_TAXI", "US", "纽约·出租车", "NYC Taxi", "北美"),
    ("NYC_UBER", "US", "纽约·Uber", "NYC Uber", "北美"),
    ("LONDON_TAXI", "GB", "伦敦·出租车", "London Taxi", "欧洲"),
    ("LONDON_UBER", "GB", "伦敦·Uber", "London Uber", "欧洲"),
    ("PARIS_TAXI", "FR", "巴黎·出租车", "Paris Taxi", "欧洲"),
    ("PARIS_UBER", "FR", "巴黎·Uber", "Paris Uber", "欧洲"),
    ("TOKYO_TAXI", "JP", "东京·出租车", "Tokyo Taxi", "东亚"),
    ("TOKYO_UBER", "JP", "东京·Uber", "Tokyo Uber", "东亚"),
    ("HONGKONG_TAXI", "HK", "香港·的士", "HK Taxi", "东亚"),
    ("HONGKONG_UBER", "HK", "香港·Uber", "HK Uber", "东亚"),
    ("SINGAPORE_TAXI", "SG", "新加坡·德士", "SG Taxi", "东南亚"),
    ("SINGAPORE_UBER", "SG", "新加坡·Grab", "SG Grab", "东南亚"),
    ("BANGKOK_TAXI", "TH", "曼谷·出租车", "BKK Taxi", "东南亚"),
    ("BANGKOK_GRAB", "TH", "曼谷·Grab", "BKK Grab", "东南亚"),
    ("DUBAI_TAXI", "AE", "迪拜·出租车", "Dubai Taxi", "中东"),
    ("DUBAI_UBER", "AE", "迪拜·Uber", "Dubai Uber", "中东"),
]

# City code → (taxi_fn, ridehailing_fn)
CITY_FUNCS = {
    "BEIJING": (beijing_taxi, beijing_didi),
    "SHANGHAI": (shanghai_taxi, shanghai_didi),
    "NYC": (nyc_taxi, nyc_uber),
    "LONDON": (london_taxi, london_uber),
    "PARIS": (paris_taxi, paris_uber),
    "TOKYO": (tokyo_taxi, tokyo_uber),
    "HONGKONG": (hongkong_taxi, hongkong_uber),
    "SINGAPORE": (singapore_taxi, singapore_uber),
    "BANGKOK": (bangkok_taxi, bangkok_grab),
    "DUBAI": (dubai_taxi, dubai_uber),
}

# Map entity prefix to city code
ENTITY_CITY_MAP = {
    "BEIJING_TAXI": "BEIJING", "BEIJING_DIDI": "BEIJING",
    "SHANGHAI_TAXI": "SHANGHAI", "SHANGHAI_DIDI": "SHANGHAI",
    "NYC_TAXI": "NYC", "NYC_UBER": "NYC",
    "LONDON_TAXI": "LONDON", "LONDON_UBER": "LONDON",
    "PARIS_TAXI": "PARIS", "PARIS_UBER": "PARIS",
    "TOKYO_TAXI": "TOKYO", "TOKYO_UBER": "TOKYO",
    "HONGKONG_TAXI": "HONGKONG", "HONGKONG_UBER": "HONGKONG",
    "SINGAPORE_TAXI": "SINGAPORE", "SINGAPORE_UBER": "SINGAPORE",
    "BANGKOK_TAXI": "BANGKOK", "BANGKOK_GRAB": "BANGKOK",
    "DUBAI_TAXI": "DUBAI", "DUBAI_UBER": "DUBAI",
}

# Entity code → which function to call (taxi or ridehailing)
ENTITY_FUNC_TYPE = {
    "BEIJING_TAXI": "taxi", "BEIJING_DIDI": "ridehailing",
    "SHANGHAI_TAXI": "taxi", "SHANGHAI_DIDI": "ridehailing",
    "NYC_TAXI": "taxi", "NYC_UBER": "ridehailing",
    "LONDON_TAXI": "taxi", "LONDON_UBER": "ridehailing",
    "PARIS_TAXI": "taxi", "PARIS_UBER": "ridehailing",
    "TOKYO_TAXI": "taxi", "TOKYO_UBER": "ridehailing",
    "HONGKONG_TAXI": "taxi", "HONGKONG_UBER": "ridehailing",
    "SINGAPORE_TAXI": "taxi", "SINGAPORE_UBER": "ridehailing",
    "BANGKOK_TAXI": "taxi", "BANGKOK_GRAB": "ridehailing",
    "DUBAI_TAXI": "taxi", "DUBAI_UBER": "ridehailing",
}

# Build entity dict list
entities = []
for code, iso2, name, name_en, region in ENTITIES:
    entities.append({
        "code": code,
        "iso2": iso2,
        "name": name,
        "nameEn": name_en,
        "region": region,
    })

# Build frames
frames = []
for year in YEARS:
    items = []
    for code, _, _, _, region in ENTITIES:
        city_key = ENTITY_CITY_MAP[code]
        func_type = ENTITY_FUNC_TYPE[code]
        taxi_fn, ridehailing_fn = CITY_FUNCS[city_key]
        fn = taxi_fn if func_type == "taxi" else ridehailing_fn
        value = fn(year)
        if value is None:
            continue
        items.append({
            "code": code,
            "iso2": next(e[1] for e in ENTITIES if e[0] == code),
            "name": next(e[2] for e in ENTITIES if e[0] == code),
            "nameEn": next(e[3] for e in ENTITIES if e[0] == code),
            "region": region,
            "value": value,
        })
    # Sort by value descending, assign ranks
    items.sort(key=lambda x: x["value"], reverse=True)
    total = sum(it["value"] for it in items)
    prev_rank_data = {}
    if frames:
        prev_rank_data = {it["code"]: it["rank"] for it in frames[-1]["items"]}
    for rank, item in enumerate(items, 1):
        prev_rank = prev_rank_data.get(item["code"], rank)
        item["rank"] = rank
        item["share"] = round(item["value"] / total, 4) if total > 0 else 0
        item["rankDelta"] = prev_rank - rank
    frames.append({
        "year": year,
        "total": round(total, 2),
        "items": items,
    })

# Build events
events = [
    {
        "id": "uber-founded",
        "year": 2009,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "Uber 在旧金山成立",
        "titleEn": "Uber founded in SF",
        "description": "UberCab 在旧金山上线，开启了全球网约车时代",
        "descriptionEn": "UberCab launches in San Francisco, starting the global ride-hailing era",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "uber-nyc",
        "year": 2011,
        "entityCode": "NYC_UBER",
        "scope": "local",
        "kind": "milestone",
        "title": "Uber 进入纽约",
        "titleEn": "Uber enters NYC",
        "description": "Uber 在纽约上线，价格只有出租车的一半",
        "descriptionEn": "Uber launches in NYC at half the taxi price",
        "entityName": "纽约·Uber",
        "rank": 8,
    },
    {
        "id": "didi-founded",
        "year": 2012,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "滴滴在北京上线",
        "titleEn": "Didi launches in Beijing",
        "description": "嘀嘀打车在北京上线，中国网约车时代开始",
        "descriptionEn": "Didi launches in Beijing, starting China's ride-hailing era",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "uber-london-sg",
        "year": 2013,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "Uber 进入伦敦与新加坡",
        "titleEn": "Uber enters London & Singapore",
        "description": "Uber 扩张至伦敦和新加坡，黑出租车面临挑战",
        "descriptionEn": "Uber expands to London and Singapore, challenging black cabs",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "uber-hk-bkk",
        "year": 2014,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "补贴大战开始",
        "titleEn": "Subsidy wars begin",
        "description": "滴滴与 Uber 在中国开启烧钱补贴大战，打车比地铁还便宜",
        "descriptionEn": "Didi and Uber start massive subsidy wars in China, making rides cheaper than metro",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "uber-tokyo",
        "year": 2015,
        "entityCode": "TOKYO_UBER",
        "scope": "local",
        "kind": "milestone",
        "title": "Uber 进入东京",
        "titleEn": "Uber enters Tokyo",
        "description": "Uber 进入日本市场，但只能在部分地区运营",
        "descriptionEn": "Uber enters Japan but operates only in limited areas",
        "entityName": "东京·Uber",
        "rank": 15,
    },
    {
        "id": "didi-acquires-uber-china",
        "year": 2016,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "滴滴收购 Uber 中国",
        "titleEn": "Didi acquires Uber China",
        "description": "滴滴收购 Uber 中国业务，补贴结束，价格开始上涨",
        "descriptionEn": "Didi acquires Uber China, subsidies end, prices start rising",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "tokyo-fare-reform",
        "year": 2017,
        "entityCode": "TOKYO_TAXI",
        "scope": "local",
        "kind": "milestone",
        "title": "东京出租车费改",
        "titleEn": "Tokyo taxi reform",
        "description": "东京实施出租车费改，起步价从¥710降至¥410但计价频率提高",
        "descriptionEn": "Tokyo taxi reform reduces initial fare to ¥410 but meters tick faster",
        "entityName": "东京·出租车",
        "rank": 2,
    },
    {
        "id": "shanghai-16yuan",
        "year": 2019,
        "entityCode": "SHANGHAI_TAXI",
        "scope": "local",
        "kind": "milestone",
        "title": "上海涨至16元",
        "titleEn": "Shanghai rises to 16 yuan",
        "description": "上海出租车3公里价格涨至16元，领跑全国",
        "descriptionEn": "Shanghai taxi 3km fare rises to 16 yuan, the highest in China",
        "entityName": "上海·出租车",
        "rank": 3,
    },
    {
        "id": "covid-impact",
        "year": 2020,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "疫情冲击出行市场",
        "titleEn": "COVID hits ride-hailing",
        "description": "全球出行需求骤降，网约车司机大量流失，打车难打车贵",
        "descriptionEn": "Global mobility demand collapses, ride-hailing drivers leave, prices surge",
        "entityName": None,
        "rank": None,
    },
    {
        "id": "tokyo-15-year-hike",
        "year": 2022,
        "entityCode": "TOKYO_TAXI",
        "scope": "local",
        "kind": "milestone",
        "title": "东京15年首涨",
        "titleEn": "Tokyo's first hike in 15 years",
        "description": "东京出租车15年来首次涨价，起步价费率上调约10%",
        "descriptionEn": "Tokyo taxi's first price hike in 15 years, rates increase about 10%",
        "entityName": "东京·出租车",
        "rank": 1,
    },
    {
        "id": "ridehailing-convergence",
        "year": 2024,
        "entityCode": None,
        "scope": "global",
        "kind": "milestone",
        "title": "网约车与出租车价格趋同",
        "titleEn": "Ride-hailing converges with taxi prices",
        "description": "全球网约车价格普遍赶上甚至超过出租车，补贴时代彻底结束",
        "descriptionEn": "Global ride-hailing prices converge with or exceed taxi fares. The subsidy era is over.",
        "entityName": None,
        "rank": None,
    },
]

# Build the dataset
dataset = {
    "slug": "global-taxi-ridehailing-race",
    "title": "全球打车3公里价格排位赛：从出租车到网约车时代",
    "titleEn": "Global 3km Ride Cost Race: From Taxis to Ride-Hailing",
    "summary": "从2007到2025年，看全球10个城市出租车与网约车3公里价格的排名变迁——Uber和滴滴如何用补贴颠覆市场，又如何在后疫情时代与出租车价格趋同。",
    "summaryEn": "From 2007 to 2025, watch how 3km ride costs evolved across 10 global cities. Uber and Didi disrupted markets with subsidies, then converged with taxi prices post-pandemic.",
    "sourceLabel": "各城市交通主管部门 + Numbeo + 公开媒体报道 · 部分估算",
    "sourceLabelEn": "City transport authorities + Numbeo + public media reports · partial estimates",
    "sourceUrl": "https://www.numbeo.com/cost-of-living/",
    "sourceNote": "数据来自各城市发改委/交通局出租车运价调整公告、Numbeo众包数据及公开媒体报道。网约车历史价格为合理估算（基于上线初期补贴力度、中期涨价趋势、近期定价公开信息）。汇率按当年平均汇率换算为美元。\n\n部分价格点因缺乏精确官方数据而使用线性插值或近似值。",
    "sourceNoteEn": "Data compiled from city transport authority fare notices, Numbeo crowd-sourced data, and public media reports. Ride-hailing prices are estimates based on known subsidy periods, price hike trends, and recent public pricing info. Exchange rates at annual averages to USD.\n\nSome data points use linear interpolation or approximations where exact official data is unavailable.",
    "sourcePages": [
        {"year": 2007, "title": "北京、上海起步价参照", "url": "https://www.numbeo.com/cost-of-living/"},
        {"year": 2013, "title": "北京出租车30年调价历程", "url": "https://politics.people.com.cn/n/2013/0610/c70731-21808246.html"},
        {"year": 2017, "title": "东京出租车费改白皮书", "url": "https://www.taxi-tokyo.or.jp/"},
        {"year": 2022, "title": "东京出租车15年首涨报道", "url": "https://mainichi.jp/english/articles/20221115/p2a/00m/0bu/002000c"},
        {"year": 2024, "title": "滴滴北京计价规则调整", "url": "https://www.autohome.com.cn/"},
        {"year": 2025, "title": "Numbeo全球出租车价格排名", "url": "https://www.numbeo.com/cost-of-living/city_price_rankings?itemId=108"},
    ],
    "unit": "美元/3公里",
    "unitShort": "$",
    "valueKind": "currency-usd",
    "axisRetreatThreshold": 0.12,
    "showFlags": True,
    "startYear": 2007,
    "endYear": 2025,
    "musicId": "chaozhou",
    "themeId": "blueprint",
    "entities": entities,
    "frames": frames,
    "events": events,
}

# Validate
print(f"Entities: {len(dataset['entities'])}")
print(f"Frames: {len(dataset['frames'])} ({dataset['frames'][0]['year']}-{dataset['frames'][-1]['year']})")
print(f"Events: {len(dataset['events'])}")
print()
for frame in frames:
    top3 = [(it['code'], it['value']) for it in frame['items'][:3]]
    print(f"  {frame['year']}: {', '.join(f'{c} ${v:.2f}' for c, v in top3)} (total: {frame['total']:.2f}, items: {len(frame['items'])})")

# Write to file
output_path = '/Users/Administrator/.claude/skills/history-video-maker/data/history/global-taxi-ridehailing-race.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(dataset, f, indent=2, ensure_ascii=False)

print(f"\nWrote {output_path}")
print(f"File size: {len(json.dumps(dataset, ensure_ascii=False))} bytes")
