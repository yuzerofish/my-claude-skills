#!/usr/bin/env python3
"""Convert the AI-estimated Shenzhen export categories JSON to race dataset format."""

import json

INPUT = "/Users/Administrator/Downloads/shenzhen_export_categories_1980_2025_ai_estimated.json"
OUTPUT = "/Users/Administrator/.claude/skills/history-video-maker/data/history/shenzhen-export-race.json"

with open(INPUT) as f:
    raw = json.load(f)

# Category groupings (mutually exclusive, cover all 11 sub-categories)
GROUPS = {
    "GAR": {"name": "服装·玩具·轻工", "nameEn": "Garments, Toys & Light Industry", "keys": ["apparel_textiles", "toys_light_industry"]},
    "ELE": {"name": "电子·家电", "nameEn": "Electronics & Home Appliances", "keys": ["simple_electronics_home_appliances"]},
    "COM": {"name": "计算机·通信·半导体", "nameEn": "Computers, Phones & Semiconductors", "keys": ["computers_phones_communications", "electronic_components_semiconductors"]},
    "MEC": {"name": "机电装备", "nameEn": "Machinery & Equipment", "keys": ["machinery_equipment_other"]},
    "NEV": {"name": "新三样", "nameEn": "EVs, Batteries & Solar", "keys": ["new_energy_vehicles", "lithium_batteries", "photovoltaic_products"]},
    "DRO": {"name": "无人机·智能硬件", "nameEn": "Drones & Smart Hardware", "keys": ["drones_robots_smart_hardware"]},
    "OTH": {"name": "其他", "nameEn": "Other", "keys": ["other"]},
}

entities = []
for code, g in GROUPS.items():
    entities.append({
        "code": code, "iso2": "CN",
        "name": g["name"], "nameEn": g["nameEn"],
        "region": "深圳",
    })

events = [
    {"id": "e01", "year": 1980, "entityCode": None, "kind": "milestone",
     "title": "特区成立", "titleEn": "SEZ Established",
     "description": "深圳经济特区成立，出口从服装玩具起步",
     "descriptionEn": "Shenzhen SEZ established, exports began with garments & toys",
     "entityName": None, "rank": None},
    {"id": "e02", "year": 2001, "entityCode": None, "kind": "milestone",
     "title": "加入WTO", "titleEn": "WTO Accession",
     "description": "中国加入WTO，深圳计算机通信出口爆发",
     "descriptionEn": "China joined WTO, computer & telecom exports surged",
     "entityName": None, "rank": None},
    {"id": "e03", "year": 2008, "entityCode": None, "kind": "crisis",
     "title": "全球金融危机", "titleEn": "Global Financial Crisis",
     "description": "金融危机冲击深圳出口",
     "descriptionEn": "Financial crisis hit Shenzhen exports",
     "entityName": None, "rank": None},
    {"id": "e04", "year": 2013, "entityCode": "COM", "kind": "milestone",
     "title": "计算机通信占比45%", "titleEn": "Computers & Comms peaked",
     "description": "计算机、手机、通信设备占出口比重达历史峰值",
     "descriptionEn": "Computers, phones & communications peaked as export share",
     "entityName": "计算机·通信·半导体", "rank": 1},
    {"id": "e05", "year": 2020, "entityCode": "NEV", "kind": "milestone",
     "title": "新三样起步", "titleEn": "New Three emerging",
     "description": "新能源汽车、锂电池、光伏出口开始快速增长",
     "descriptionEn": "EVs, batteries & solar exports began rapid growth",
     "entityName": "新三样", "rank": 5},
    {"id": "e06", "year": 2023, "entityCode": "DRO", "kind": "milestone",
     "title": "无人机出口爆发", "titleEn": "Drone exports surged",
     "description": "以大疆为代表的无人机和智能硬件出口快速增长",
     "descriptionEn": "DJI-led drone & smart hardware exports surged",
     "entityName": "无人机·智能硬件", "rank": 5},
    {"id": "e07", "year": 2024, "entityCode": None, "kind": "milestone",
     "title": "重返外贸第一城", "titleEn": "Back to #1 trade city",
     "description": "深圳进出口4.5万亿元，时隔9年重返中国外贸第一城",
     "descriptionEn": "Shenzhen regained #1 trade city with 4.5T yuan",
     "entityName": None, "rank": None},
]

YI = 100_000_000  # Convert 亿元 → 元

def build_frames():
    frames = []
    years = [d["year"] for d in raw["annual_data"]]

    for i, year_data in enumerate(raw["annual_data"]):
        year = year_data["year"]
        total = year_data["total_export_rmb_100m"]
        cats = year_data["categories_mutually_exclusive"]
        prev_year_data = raw["annual_data"][i - 1] if i > 0 else None

        # Aggregate categories into groups
        items_data = {}
        for code, g in GROUPS.items():
            val = sum(cats[k]["export_rmb_100m"] for k in g["keys"])
            items_data[code] = val

        # Sort by value descending
        sorted_items = sorted(items_data.items(), key=lambda x: x[1], reverse=True)

        # Previous year ranks for rankDelta
        prev_rank_map = {}
        if prev_year_data:
            prev_cats = prev_year_data["categories_mutually_exclusive"]
            prev_items = {}
            for code, g in GROUPS.items():
                prev_items[code] = sum(prev_cats[k]["export_rmb_100m"] for k in g["keys"])
            prev_sorted = sorted(prev_items.items(), key=lambda x: x[1], reverse=True)
            prev_rank_map = {c: r + 1 for r, (c, _) in enumerate(prev_sorted)}

        items = []
        for rank, (code, value) in enumerate(sorted_items):
            val_rounded = round(value * YI, 2)
            share = round(value / total, 6) if total > 0 else 0
            prev_rank = prev_rank_map.get(code, rank + 1)
            rank_delta = prev_rank - (rank + 1)
            item = {"code": code, "iso2": "CN", "name": GROUPS[code]["name"], "nameEn": GROUPS[code]["nameEn"], "region": "深圳",
                    "value": val_rounded, "rank": rank + 1, "share": share, "rankDelta": rank_delta}
            items.append(item)

        frames.append({"year": year, "total": round(total * YI, 2), "items": items})

    return frames

dataset = {
    "slug": "shenzhen-export-race",
    "title": "深圳出口产品三代更替",
    "titleEn": "Shenzhen Export Evolution 1980-2025",
    "summary": "从1980年特区成立到2025年，看深圳出口商品从服装玩具（第一代）、到计算机通信半导体（第二代）、再到新能源三样和智能硬件（第三代）的完整进化史。",
    "summaryEn": "From 1980 to 2025, see Shenzhen's exports evolve from garments & toys (Gen 1) through computers & semiconductors (Gen 2) to EVs, batteries, solar & drones (Gen 3).",
    "showFlags": False,
    "sourceLabel": "深圳海关 · 深圳统计年鉴 · AI估算补充",
    "sourceLabelEn": "Shenzhen Customs · Statistical Yearbook · AI estimates",
    "sourceUrl": "https://tjj.sz.gov.cn/",
    "sourceNote": "本数据基于官方统计公报和海关数据，早期细分品类和部分年份为AI估算。品类为互斥分类，加总等于出口总额。",
    "sourceNoteEn": "Based on official statistics and customs data. Early year category splits are AI-estimated. Categories are mutually exclusive.",
    "unit": "元",
    "unitShort": "元",
    "valueKind": "currency-cny",
    "axisRetreatThreshold": 0.18,
    "startYear": 1980,
    "endYear": 2025,
    "entities": entities,
    "frames": build_frames(),
    "events": events,
}

with open(OUTPUT, "w", encoding="utf-8") as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

print(f"Written to {OUTPUT}")
print(f"Frames: {len(dataset['frames'])} (1980-2025)")
print(f"Entities: {len(dataset['entities'])}")
print(f"Events: {len(dataset['events'])}")

# Show key year snapshots
for yr in [1980, 1990, 2000, 2010, 2020, 2025]:
    f = next(x for x in dataset['frames'] if x['year'] == yr)
    items = [(i['code'], f"{i['value']:.0f}亿", i['rank']) for i in f['items']]
    print(f"  {yr}: total={f['total']:.0f}亿, {items}")
