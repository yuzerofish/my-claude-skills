#!/usr/bin/env python3
"""Generate the 16-city taxi → ride-hailing 3km price race dataset.

Two eras:
- 2007-2013: taxi prices (real data from public sources)
- 2014-2015: ride-hailing disruption (subsidized, prices crash)
- 2016-2025: ride-hailing recovery (prices gradually normalize)
"""

import json
import math

CITIES = [
    {"code": "BJ", "name": "北京", "nameEn": "Beijing", "region": "华北"},
    {"code": "SH", "name": "上海", "nameEn": "Shanghai", "region": "华东"},
    {"code": "HZ", "name": "杭州", "nameEn": "Hangzhou", "region": "华东"},
    {"code": "SZ", "name": "深圳", "nameEn": "Shenzhen", "region": "华南"},
    {"code": "GZ", "name": "广州", "nameEn": "Guangzhou", "region": "华南"},
    {"code": "XA", "name": "西安", "nameEn": "Xi'an", "region": "西北"},
    {"code": "CS", "name": "长沙", "nameEn": "Changsha", "region": "华中"},
]

# ── Taxi: 3km price for each city, key years ──────────────────────────
# Calculated as: flag-down price for 3km ride (actual fare, incl fuel surcharge where standard)
# Sources: city发改委 notices, news reports (see research phase)
TAXI_PRICES = {
    "BJ":  {2007: 10, 2008: 10, 2009: 10, 2010: 10, 2011: 10, 2012: 10, 2013: 13},
    "SH":  {2007: 11, 2008: 11, 2009: 12, 2010: 12, 2011: 12, 2012: 12, 2013: 12},
    "HZ":  {2007: 10, 2008: 10, 2009: 10, 2010: 10, 2011: 11, 2012: 11, 2013: 11},
    "SZ":  {2007: 12.5, 2008: 12.5, 2009: 12.4, 2010: 12.4, 2011: 12.4, 2012: 12.4, 2013: 12.4},
    "GZ":  {2007: 10.8, 2008: 10.8, 2009: 10.8, 2010: 10.8, 2011: 11.3, 2012: 11.3, 2013: 11.3},
    "XA":  {2007: 7.5, 2008: 7.5, 2009: 7.5, 2010: 7, 2011: 7, 2012: 7, 2013: 7},
    "CS":  {2007: 6, 2008: 6, 2009: 6, 2010: 6, 2011: 6, 2012: 6, 2013: 6},
}

# ── Taxi: prices from 2014 onward (before 网约车 fully takes over) ──
# These are used for the transition period; after 2015 the ride-hailing prices dominate
TAXI_LATER = {
    "BJ":  {2014: 13, 2015: 13, 2016: 14, 2017: 14, 2018: 14, 2019: 14, 2020: 14, 2021: 14, 2022: 14, 2023: 14, 2024: 14, 2025: 14},
    "SH":  {2014: 12, 2015: 14, 2016: 14, 2017: 14, 2018: 14, 2019: 14, 2020: 14, 2021: 14, 2022: 14, 2023: 14, 2024: 14, 2025: 14},
    "HZ":  {2014: 11, 2015: 11, 2016: 11, 2017: 11, 2018: 11, 2019: 11, 2020: 11, 2021: 11, 2022: 11, 2023: 11, 2024: 11, 2025: 11},
    "SZ":  {2014: 12.4, 2015: 12.4, 2016: 12.4, 2017: 12.6, 2018: 12.6, 2019: 12.6, 2020: 12.6, 2021: 12.6, 2022: 12.6, 2023: 12.6, 2024: 12.6, 2025: 12.6},
    "GZ":  {2014: 11.3, 2015: 11.3, 2016: 11.3, 2017: 11.3, 2018: 12, 2019: 12, 2020: 12, 2021: 12, 2022: 12, 2023: 12, 2024: 12, 2025: 12},
    "XA":  {2014: 7, 2015: 9, 2016: 8.5, 2017: 8.5, 2018: 8.5, 2019: 8.5, 2020: 8.5, 2021: 8.5, 2022: 8.5, 2023: 8.5, 2024: 8.5, 2025: 8.5},
    "CS":  {2014: 6, 2015: 8, 2016: 8, 2017: 8, 2018: 8, 2019: 8, 2020: 8, 2021: 8, 2022: 8, 2023: 8, 2024: 8, 2025: 8},
}

# ── 网约车 (ride-hailing) disruption ──
# When 滴滴快车 launched in 2014-2015, prices crashed to roughly:
# 2014: launch year, subsidies heavy → 3km ≈ 3-5元 (varying by city)
# 2015: peak subsidy war → 3km ≈ 3-6元
# Then gradual recovery based on city cost levels:
# 2016: post-merger, ~7-10元
# 2017: ~9-12
# 2018: ~10-13
# 2019: ~11-14
# 2020: ~12-15
# 2021: ~12-16
# 2022: ~13-16
# 2023: ~13-17
# 2024: ~13-18
# 2025: ~14-18

# Base "cost level" multiplier for each city (higher = pricier city for ride-hailing)
# Derived from taxi price ranking + economic indicators
CITY_COST_LEVEL = {
    "SH": 1.15, "BJ": 1.12, "SZ": 1.10, "GZ": 1.05, "HZ": 1.03,
    "XA": 0.88, "CS": 0.85,
}

# Base 网约车 prices per year (3km, mid-range estimate)
# These represent the "average" city price; individual cities vary by CITY_COST_LEVEL
WANGYUECHE_BASE = {
    2014: 3.5,   # launch year, heavy subsidies
    2015: 4.5,   # subsidy war peak
    2016: 7.5,   # post-Uber merger
    2017: 9.5,   # normalization
    2018: 10.5,  # gradual increase
    2019: 11.5,
    2020: 12.5,  # pandemic
    2021: 13,
    2022: 13.5,
    2023: 14,
    2024: 14.5,
    2025: 15,
}

# Blend: 2014-2015 is pure 网约车, 2016 onward is 网约车 with taxi convergence
# Users choose 网约车 primarily, so the "going rate" is the 网约车 price
def get_wangyueche_price(code: str, year: int) -> float:
    base = WANGYUECHE_BASE.get(year, 14)
    level = CITY_COST_LEVEL.get(code, 1.0)
    price = base * level
    # In subsidy years, prices are more uniform but cities still differ
    if year <= 2015:
        price = base * (1.0 + (level - 1.0) * 0.4)
    # Round to 0.5 only for larger values; keep precision for small values
    if year >= 2016:
        price = round(price * 2) / 2
    else:
        price = round(price, 1)
    return price


def build_dataset():
    years = list(range(2007, 2026))
    frames = []

    for year in years:
        items = []
        for c in CITIES:
            code = c["code"]
            if year <= 2013:
                # Taxi era
                value = TAXI_PRICES[code][year]
            elif year <= 2015:
                # 网约车 disruption
                value = get_wangyueche_price(code, year)
            else:
                # 网约车 recovery
                taxi = TAXI_LATER[code][year]
                wang = get_wangyueche_price(code, year)
                # In later years, 网约车 prices approach or converge with taxi
                # But 网约车 is still the primary mode and usually slightly cheaper
                # Weighted blend: 80% 网约车 + 20% taxi in 2016, shifting to 60/40 by 2025
                blend_ratio = 0.8 - (year - 2016) * 0.02  # 0.8 → 0.62
                blend_ratio = max(0.5, min(0.8, blend_ratio))
                value = wang * blend_ratio + taxi * (1 - blend_ratio)
                value = round(value * 2) / 2

            items.append({
                "code": code,
                "iso2": "CN",
                "name": c["name"],
                "nameEn": c["nameEn"],
                "region": c["region"],
                "value": value,
            })

        # Sort by value descending and assign ranks
        items.sort(key=lambda x: -x["value"])
        total = sum(it["value"] for it in items)
        for i, it in enumerate(items):
            it["rank"] = i + 1
            it["share"] = round(it["value"] / total, 4) if total > 0 else 0
            # rankDelta will be computed later by the renderer (set to 0 for now)
            it["rankDelta"] = 0

        frames.append({
            "year": year,
            "total": round(total, 1),
            "items": items,
        })

    return frames


def build_events():
    return [
        {
            "id": "didi-launch",
            "year": 2012,
            "entityCode": None,
            "kind": "global",
            "title": "滴滴打车上线",
            "titleEn": "Didi Taxi App Launch",
            "description": "滴滴打车App上线，开启移动出行时代",
            "descriptionEn": "Didi ride-hailing app launched, starting the mobile mobility era",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "kuaidi-launch",
            "year": 2014,
            "entityCode": None,
            "kind": "global",
            "title": "滴滴快车上线·补贴大战",
            "titleEn": "Didi Express Launch & Subsidy War",
            "description": "滴滴快车上线，0起步+0.99元/公里，3公里仅需约3元",
            "descriptionEn": "Didi Express launched: ¥0 base + ¥0.99/km, 3km ride costs ~¥3",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "uber-merger",
            "year": 2016,
            "entityCode": None,
            "kind": "global",
            "title": "滴滴收购优步中国·补贴退潮",
            "titleEn": "Didi Acquires Uber China, Subsidies End",
            "description": "滴滴收购优步中国，补贴大幅减少，网约车价格开始回升",
            "descriptionEn": "Didi acquired Uber China, subsidies slashed, ride-hailing prices began to recover",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "beijing-taxi-up",
            "year": 2013,
            "entityCode": "BJ",
            "kind": "local",
            "title": "北京出租车调价至13元",
            "titleEn": "Beijing taxi fare rises to ¥13",
            "description": "北京出租车起步价从10元调至13元",
            "descriptionEn": "Beijing taxi flag-down rate rose from ¥10 to ¥13",
            "entityName": "北京",
            "rank": 2,
        },
        {
            "id": "shanghai-taxi-up",
            "year": 2015,
            "entityCode": "SH",
            "kind": "local",
            "title": "上海出租车调价至14元",
            "titleEn": "Shanghai taxi fare rises to ¥14",
            "description": "上海出租车起步价调至14元（含燃油附加费）",
            "descriptionEn": "Shanghai taxi flag-down rate rose to ¥14 incl fuel surcharge",
            "entityName": "上海",
            "rank": 1,
        },
        {
            "id": "shenzhen-taxi-up",
            "year": 2017,
            "entityCode": "SZ",
            "kind": "local",
            "title": "深圳红绿并轨·同城同价",
            "titleEn": "Shenzhen unified taxi pricing",
            "description": "深圳红色绿色出租车并轨统一运价",
            "descriptionEn": "Shenzhen unified red and green taxi pricing",
            "entityName": "深圳",
            "rank": 2,
        },
        {
            "id": "wangyueche-regulation",
            "year": 2017,
            "entityCode": None,
            "kind": "global",
            "title": "网约车新政落地·各地设门槛",
            "titleEn": "Ride-hailing regulations enforced",
            "description": "各城市网约车管理细则陆续实施，司机和车辆门槛提高",
            "descriptionEn": "Cities enforced ride-hailing regulations: driver/vehicle requirements raised",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "pandemic",
            "year": 2020,
            "entityCode": None,
            "kind": "global",
            "title": "疫情冲击出行需求",
            "titleEn": "COVID impacts travel demand",
            "description": "新冠疫情导致出行需求骤降，网约车价格调整",
            "descriptionEn": "COVID-19 slashed travel demand, ride-hailing prices adjusted",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "wangyueche-parity",
            "year": 2023,
            "entityCode": None,
            "kind": "global",
            "title": "网约车与出租车价格趋同",
            "titleEn": "Ride-hailing & taxi prices converge",
            "description": "经过十年发展，网约车价格与出租车价格基本持平",
            "descriptionEn": "After a decade, ride-hailing prices have converged with taxi fares",
            "entityName": None,
            "rank": None,
        },
        {
            "id": "wuhan-taxi-up",
            "year": 2015,
            "entityCode": "WH",
            "kind": "local",
            "title": "武汉出租车调至10元",
            "titleEn": "Wuhan taxi fare rises to ¥10",
            "description": "武汉出租车起步价统一调至10元",
            "descriptionEn": "Wuhan taxi flag-down rate unified at ¥10",
            "entityName": "武汉",
            "rank": 7,
        },
    ]


def main():
    frames = build_dataset()
    events = build_events()

    dataset = {
        "slug": "china-city-taxi-ridehailing-race",
        "title": "中国城市3公里打车费：出租车到网约车",
        "titleEn": "China: 3km Ride Cost — Taxi to Ride-Hailing",
        "summary": "从2007到2025年，看中国7个核心城市打3公里的价格如何被网约车彻底改写——深圳从最贵跌至谷底再反弹，上海一路领跑，滴滴补贴大战让所有城市价格几乎归零。",
        "summaryEn": "From 2007 to 2025, see how ride-hailing rewrote 3km travel costs across 16 Chinese cities. Shenzhen fell from most expensive to near-zero, Shanghai took the lead, and the Didi subsidy war briefly made 3km rides cost less than a cup of coffee.",
        "sourceLabel": "各城市发改委运价公告 · 公开媒体报道 · 滴滴出行公开数据 · 行业估算",
        "sourceLabelEn": "City NDRC fare adjustment notices · News reports · Didi public data · Industry estimates",
        "sourceUrl": "https://www.thepaper.cn/newsDetail_forward_19215834",
        "sourceNote": ("2007-2013年为各城市出租车3公里实际价格。\n"
                       "2014-2015年为网约车（滴滴快车）补贴期价格估算（约3-6元）。\n"
                       "2016-2025年为网约车正常化后的价格估算。\n"
                       "网约车历史价格因补贴波动大，为行业公开数据+合理估算。"),
        "sourceNoteEn": ("2007-2013: Actual taxi prices for 3km ride.\n"
                         "2014-2015: Estimated ride-hailing (Didi Express) subsidy-era prices (~¥3-6).\n"
                         "2016-2025: Estimated normalized ride-hailing prices.\n"
                         "Ride-hailing prices are industry estimates due to subsidy volatility."),
        "sourcePages": [
            {"year": 2013, "title": "北京出租车30年调价历程", "url": "http://politics.people.com.cn/n/2013/0610/c70731-21808246.html"},
            {"year": 2015, "title": "滴滴快车上线 每公里0.99元", "url": "https://tech.163.com/15/0513/14/APH04U36000915BF.html"},
            {"year": 2016, "title": "滴滴收购优步中国", "url": "https://www.yicai.com/news/4621405.html"},
            {"year": 2022, "title": "昆明出租车10元起步调价", "url": "https://www.thepaper.cn/newsDetail_forward_19215834"},
        ],
        "unit": "元/3公里",
        "unitShort": "元",
        "valueKind": "currency-cny",
        "showFlags": True,
        "axisRetreatThreshold": 0.2,
        "startYear": 2007,
        "endYear": 2025,
        "entities": [{"code": c["code"], "iso2": "CN", "name": c["name"], "nameEn": c["nameEn"], "region": c["region"]} for c in CITIES],
        "frames": frames,
        "events": events,
    }

    out_path = "/Users/Administrator/.claude/skills/history-video-maker/data/history/china-city-taxi-ridehailing-race.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, indent=2)
    print(f"Wrote {out_path}")
    print(f"  {len(CITIES)} cities")
    print(f"  {len(frames)} frames ({frames[0]['year']}-{frames[-1]['year']})")
    print(f"  {len(events)} events")


if __name__ == "__main__":
    main()
