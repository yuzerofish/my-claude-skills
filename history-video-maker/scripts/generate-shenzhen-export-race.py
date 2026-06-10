#!/usr/bin/env python3
"""
Shenzhen Export Product Race Dataset
Three generations: Garments/Toys → Electromechanical → New Three (EVs/Batteries/Solar)
Years: 1990-2024
Data sources: Shenzhen Customs, Statistical Yearbooks, media reports
Note: Some data points are estimated from known shares and trends
"""

import json

# ============================================================
# TOTAL EXPORT VALUE (亿元 RMB)
# ============================================================
# Sources: Shenzhen Customs, confirmed values in bold
total_exports = {
    1990: 220.0,    # est ~27亿美元 × 8.0
    1995: 650.0,    # est
    2000: 1400.0,   # est
    2005: 8313.0,   # confirmed: 1,015亿美元 × 8.19
    2010: 13823.0,  # confirmed: 2,042亿美元 × 6.77
    2015: 16415.0,  # confirmed: 2,641亿美元 × 6.23
    2020: 17000.0,  # confirmed: 1.70万亿元
    2023: 24600.0,  # confirmed: 2.46万亿元
    2024: 28100.0,  # confirmed: 2.81万亿元
}

# ============================================================
# 机电产品 (Electromechanical) SHARE of total export
# ============================================================
# Sources: Shenzhen Customs statistical communiqués
mech_share = {
    1990: 0.30,     # est:机电约30%
    1995: 0.45,     # est:机电逐渐上升
    2000: 0.65,     # est:从2002年69.2%推算
    2005: 0.75,     # est:2003年已超70%
    2010: 0.76,     # est
    2015: 0.822,    # confirmed: peak 82.2%
    2020: 0.76,     # est
    2023: 0.765,    # confirmed: 76.5%
    2024: 0.71,     # confirmed: 71%
}

# ============================================================
# 新三样 (New Three: NEVs + Batteries + Solar) export value (亿元)
# ============================================================
# Sources: Shenzhen Customs media releases
new_three_values = {
    2020: 100.0,    # est: 早期萌芽
    2021: 350.0,    # est
    2022: 600.0,    # est
    2023: 887.6,    # confirmed
    2024: 996.9,    # confirmed
}

# ============================================================
# ENTITIES
# ============================================================
entities = {
    "GAR": {"code": "GAR", "iso2": "CN", "name": "服装纺织·玩具", "nameEn": "Garments, Textiles & Toys", "region": "深圳"},
    "MEC": {"code": "MEC", "iso2": "CN", "name": "机电·高新技术产品", "nameEn": "Electromechanical & Hi-tech", "region": "深圳"},
    "NEV": {"code": "NEV", "iso2": "CN", "name": "新三样", "nameEn": "EVs, Batteries & Solar", "region": "深圳"},
    "OTH": {"code": "OTH", "iso2": "CN", "name": "其他产品", "nameEn": "Other Products", "region": "深圳"},
}

# ============================================================
# EVENTS
# ============================================================
events = [
    {
        "id": "e01", "year": 1990, "entityCode": None, "kind": "milestone",
        "title": "服装玩具主导出口", "titleEn": "Garments & Toys dominated",
        "description": "劳动密集型产品占深圳出口约70%",
        "descriptionEn": "Labor-intensive products ~70% of Shenzhen's exports",
        "entityName": "服装纺织·玩具", "rank": 1
    },
    {
        "id": "e02", "year": 2001, "entityCode": None, "kind": "milestone",
        "title": "加入WTO", "titleEn": "WTO Accession",
        "description": "中国加入WTO后机电产品出口爆发",
        "descriptionEn": "China joined WTO, electromechanical exports surged",
        "entityName": None, "rank": None
    },
    {
        "id": "e03", "year": 2003, "entityCode": "MEC", "kind": "milestone",
        "title": "机电占比超70%", "titleEn": "Electromechanical >70%",
        "description": "机电产品占出口比重首次超过70%",
        "descriptionEn": "Electromechanical products exceeded 70% of exports",
        "entityName": "机电·高新技术产品", "rank": 1
    },
    {
        "id": "e04", "year": 2010, "entityCode": "MEC", "kind": "milestone",
        "title": "出口首破2000亿美元", "titleEn": "Export >200B USD",
        "description": "深圳成为全国首个出口超2000亿美元的城市",
        "descriptionEn": "First Chinese city to exceed $200B in exports",
        "entityName": "机电·高新技术产品", "rank": 1
    },
    {
        "id": "e05", "year": 2015, "entityCode": "MEC", "kind": "milestone",
        "title": "机电占比达82%峰值", "titleEn": "Electromechanical peaked at 82%",
        "description": "机电产品占出口比重达到历史最高点82.2%",
        "descriptionEn": "Electromechanical products peaked at 82.2% of exports",
        "entityName": "机电·高新技术产品", "rank": 1
    },
    {
        "id": "e06", "year": 2023, "entityCode": "NEV", "kind": "milestone",
        "title": "新三样出口888亿", "titleEn": "New Three exports 88.8B",
        "description": "新能源汽车、锂电池、光伏产品合计出口887.6亿元",
        "descriptionEn": "NEVs, batteries & solar combined 88.76B yuan",
        "entityName": "新三样", "rank": 4
    },
    {
        "id": "e07", "year": 2024, "entityCode": None, "kind": "milestone",
        "title": "重返外贸第一城", "titleEn": "Back to #1 trade city",
        "description": "深圳进出口4.5万亿元，时隔9年重返中国外贸第一城",
        "descriptionEn": "Shenzhen regained #1 trade city status with 4.5T yuan",
        "entityName": None, "rank": None
    },
]

# ============================================================
# BUILD FRAMES
# ============================================================
def calc_year_items(year):
    """Calculate category export values for a given year."""
    total = total_exports[year]
    mech_share_val = mech_share[year]
    new_three_val = new_three_values.get(year, 0.0)

    mech_total = total * mech_share_val
    mech_net = max(0, mech_total - new_three_val)

    if year <= 2000:
        gar_val = total - mech_total
        oth_val = 0.0
    else:
        gar_val = (total - mech_total) * 0.6
        oth_val = (total - mech_total) * 0.4

    return {
        "MEC": mech_net,
        "GAR": max(0, gar_val),
        "NEV": new_three_val,
        "OTH": max(0, oth_val),
    }

def build_frames():
    frames = []
    years = sorted(total_exports.keys())

    for i, year in enumerate(years):
        items_data = calc_year_items(year)
        total = total_exports[year]

        # Sort by value descending for rank
        sorted_items = sorted(items_data.items(), key=lambda x: x[1], reverse=True)

        items = []
        prev_rank_map = {}
        if i > 0:
            prev_items_data = calc_year_items(years[i - 1])
            prev_sorted = sorted(prev_items_data.items(), key=lambda x: x[1], reverse=True)
            prev_rank_map = {code: rank + 1 for rank, (code, _) in enumerate(prev_sorted)}

        for rank, (code, value) in enumerate(sorted_items):
            share = round(value / total, 6) if total > 0 else 0
            prev_rank = prev_rank_map.get(code, rank + 1)
            rank_delta = prev_rank - (rank + 1)

            item = {
                **entities[code],
                "value": round(value, 2),
                "rank": rank + 1,
                "share": share,
                "rankDelta": rank_delta,
            }
            items.append(item)

        frames.append({
            "year": year,
            "total": round(total, 2),
            "items": items,
        })

    return frames


dataset = {
    "slug": "shenzhen-export-race",
    "title": "深圳出口产品三代更替",
    "titleEn": "Shenzhen Export Evolution",
    "summary": "从1990年到2024年，看深圳出口商品如何从服装玩具（第一代），到机电产品主导（第二代），再到新能源汽车+锂电池+光伏（第三代）的跨越。",
    "summaryEn": "From 1990 to 2024, see how Shenzhen's exports evolved from garments & toys (Gen 1), through electromechanical dominance (Gen 2), to the New Three (EVs, batteries, solar).",
    "showFlags": False,
    "sourceLabel": "深圳海关 · 深圳市统计局 · 历年统计公报",
    "sourceLabelEn": "Shenzhen Customs · Statistics Bureau · Annual Reports",
    "sourceUrl": "https://www.customs.gov.cn/",
    "sourceNote": "数据来源于深圳海关、深圳市统计局历年统计公报及公开报道。部分早期年份为趋势估算。",
    "sourceNoteEn": "Data from Shenzhen Customs and Statistical Bureau. Early year data includes estimates.",
    "unit": "亿元",
    "unitShort": "亿元",
    "valueKind": "currency-cny",
    "axisRetreatThreshold": 0.18,
    "startYear": 1990,
    "endYear": 2024,
    "entities": list(entities.values()),
    "frames": build_frames(),
    "events": events,
}

output_path = "/Users/Administrator/.claude/skills/history-video-maker/data/history/shenzhen-export-race.json"
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

print(f"Dataset written to {output_path}")
print(f"Frames: {len(dataset['frames'])}")
print(f"Entities: {len(dataset['entities'])}")
print(f"Events: {len(dataset['events'])}")

for frame in dataset['frames']:
    items_str = [(i['code'], f"{i['value']:.0f}亿", i['rank']) for i in frame['items']]
    print(f"  {frame['year']}: total={frame['total']:.0f}亿, items={items_str}")
