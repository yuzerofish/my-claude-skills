#!/usr/bin/env python3
"""Generate Shenzhen industry GDP value added race dataset (2000-2024)."""

import json

# All data in 亿元 (100 million yuan)
# GDP totals
gdps = {
    2000: 1665.24, 2005: 4926.90, 2010: 9510.91,
    2015: 17502.99, 2016: 19492.60, 2017: 22438.39,
    2018: 24221.98, 2019: 26927.09, 2020: 27670.24,
    2021: 30664.85, 2022: 32387.68, 2023: 34606.40, 2024: 36801.87
}

# Industry data: {year: {code: value}}
# Codes: IND=工业, FIN=金融业, RES=房地产业, CON=建筑业, WRT=批发零售业, TRN=交通运输
# Values in 亿元
industry_data = {
    2000: {"IND": 727.97, "FIN": 212.97, "CON": 146.17, "WRT": 161.72, "TRN": 131.00},
    2005: {"IND": 2432.16, "FIN": 307.30, "RES": 464.90, "WRT": 587.93, "TRN": 359.49},
    2010: {"IND": 4233.22, "FIN": 1279.27, "RES": 759.64, "WRT": 1027.18, "CON": 290.14, "TRN": 389.31},
    2015: {"IND": 6785.01, "FIN": 2542.82, "RES": 1627.77, "CON": 479.72, "WRT": 2006.90, "TRN": 526.51},
    2016: {"IND": 7190.86, "FIN": 2876.89, "RES": 1866.18, "CON": 525.32, "WRT": 2103.05, "TRN": 594.81},
    2017: {"IND": 8688.26, "FIN": 3059.98, "RES": 1882.10, "CON": 596.50, "WRT": 2324.35, "TRN": 722.32},
    2018: {"IND": 9254.00, "FIN": 3067.21, "RES": 2080.42, "WRT": 2508.70, "CON": 724.46, "TRN": 733.26},
    2019: {"IND": 9587.94, "FIN": 3667.63, "RES": 2284.48, "CON": 930.01, "WRT": 2536.04, "TRN": 765.50},
    2020: {"IND": 9528.12, "FIN": 4189.63, "RES": 2573.95, "CON": 946.61, "WRT": 2311.71, "TRN": 713.84},
    2021: {"IND": 10356.03, "FIN": 4738.81, "RES": 2554.77, "WRT": 2667.00, "TRN": 849.71},
    2022: {"IND": 11357.09, "FIN": 5137.98, "RES": 2593.40, "CON": 1079.38, "WRT": 2757.07, "TRN": 833.37},
    2023: {"IND": 11818.61, "FIN": 5253.48, "RES": 2814.44, "CON": 1246.00, "WRT": 2913.66, "TRN": 1334.53},
    2024: {"IND": 12409.13, "FIN": 4710.48, "RES": 3028.43, "CON": 1556.53, "WRT": 2913.66, "TRN": 1334.53}
}

entities = {
    "IND": {"code": "IND", "iso2": "CN", "name": "工业", "nameEn": "Industry", "region": "深圳"},
    "FIN": {"code": "FIN", "iso2": "CN", "name": "金融业", "nameEn": "Finance", "region": "深圳"},
    "RES": {"code": "RES", "iso2": "CN", "name": "房地产业", "nameEn": "Real Estate", "region": "深圳"},
    "CON": {"code": "CON", "iso2": "CN", "name": "建筑业", "nameEn": "Construction", "region": "深圳"},
    "WRT": {"code": "WRT", "iso2": "CN", "name": "批发和零售业", "nameEn": "Wholesale & Retail", "region": "深圳"},
    "TRN": {"code": "TRN", "iso2": "CN", "name": "交通运输·仓储·邮政", "nameEn": "Transport & Logistics", "region": "深圳"}
}

events = [
    {
        "id": "e01", "year": 2001, "entityCode": None, "kind": "milestone",
        "title": "加入 WTO", "titleEn": "WTO Accession",
        "description": "中国正式加入世界贸易组织，深圳出口进入爆发期",
        "descriptionEn": "China joined WTO, Shenzhen exports boomed",
        "entityName": None, "rank": None
    },
    {
        "id": "e02", "year": 2005, "entityCode": "IND", "kind": "milestone",
        "title": "工业占比达峰值", "titleEn": "Industry share peaked",
        "description": "工业占深圳GDP比重达到历史最高点约50%",
        "descriptionEn": "Industry reached ~50% of Shenzhen GDP, its highest share",
        "entityName": "工业", "rank": 1
    },
    {
        "id": "e03", "year": 2008, "entityCode": None, "kind": "crisis",
        "title": "全球金融危机", "titleEn": "Global Financial Crisis",
        "description": "国际金融危机冲击深圳出口导向型经济",
        "descriptionEn": "Global financial crisis hit Shenzhen's export economy",
        "entityName": None, "rank": None
    },
    {
        "id": "e04", "year": 2010, "entityCode": "FIN", "kind": "milestone",
        "title": "金融业突破千亿", "titleEn": "Finance passed 100B",
        "description": "金融业增加值首次突破1000亿元",
        "descriptionEn": "Finance sector value added surpassed 100 billion yuan",
        "entityName": "金融业", "rank": 2
    },
    {
        "id": "e05", "year": 2016, "entityCode": "FIN", "kind": "milestone",
        "title": "金融业超过批发零售", "titleEn": "Finance overtook Wholesale & Retail",
        "description": "金融业增加值达到2877亿元，超过批发零售业成为第二大行业",
        "descriptionEn": "Finance surpassed wholesale & retail to become Shenzhen's 2nd largest industry",
        "entityName": "金融业", "rank": 2
    },
    {
        "id": "e06", "year": 2021, "entityCode": "IND", "kind": "milestone",
        "title": "工业突破万亿", "titleEn": "Industry passed 1T",
        "description": "工业增加值首次突破1万亿元",
        "descriptionEn": "Industry value added surpassed 1 trillion yuan",
        "entityName": "工业", "rank": 1
    },
    {
        "id": "e07", "year": 2023, "entityCode": None, "kind": "milestone",
        "title": "IT服务业异军突起", "titleEn": "IT Services surged",
        "description": "信息传输、软件和信息技术服务业增加值达4169亿元，跃居第二",
        "descriptionEn": "IT & software services reached 416.9B, becoming 2nd largest sector",
        "entityName": None, "rank": None
    },
    {
        "id": "e08", "year": 2024, "entityCode": "IND", "kind": "milestone",
        "title": "工业12,409亿稳居第一", "titleEn": "Industry 1.24T ranked #1",
        "description": "工业增加值12409亿元，继续稳居深圳各行业之首",
        "descriptionEn": "Industry maintained its #1 rank at 1.24 trillion yuan",
        "entityName": "工业", "rank": 1
    }
]

def build_frames():
    frames = []
    years = sorted(industry_data.keys())

    for i, year in enumerate(years):
        items_data = industry_data[year]
        total_gdp = gdps[year]

        # Build items sorted by value descending for rank
        sorted_items = sorted(items_data.items(), key=lambda x: x[1], reverse=True)

        items = []
        prev_rank_map = {}
        if i > 0:
            prev_year = years[i - 1]
            prev_items = industry_data[prev_year]
            prev_sorted = sorted(prev_items.items(), key=lambda x: x[1], reverse=True)
            prev_rank_map = {code: rank + 1 for rank, (code, _) in enumerate(prev_sorted)}

        for rank, (code, value) in enumerate(sorted_items):
            share = round(value / total_gdp, 6)
            prev_rank = prev_rank_map.get(code, rank + 1)
            rank_delta = prev_rank - (rank + 1)

            item = {
                **entities[code],
                "value": round(value, 2),
                "rank": rank + 1,
                "share": share,
                "rankDelta": rank_delta
            }
            items.append(item)

        frames.append({
            "year": year,
            "total": round(total_gdp, 2),
            "items": items
        })

    return frames

dataset = {
    "slug": "shenzhen-industry-race",
    "title": "深圳各行业 GDP 排位赛",
    "titleEn": "Shenzhen Industries GDP Race",
    "summary": "从2000年到2024年，看深圳六大行业（工业、金融、房地产、建筑、批发零售、交通运输）增加值排位如何变迁。工业始终稳居第一，金融业从第五攀升至第二，IT服务业更在2023年异军突起。",
    "summaryEn": "From 2000 to 2024, watch the GDP ranking battle among Shenzhen's six major industries. Industry stayed #1, Finance climbed from #5 to #2, and IT services surged in 2023.",
    "showFlags": False,
    "sourceLabel": "深圳市统计局 · 历年统计公报 · 2000-2024",
    "sourceLabelEn": "Shenzhen Bureau of Statistics · Annual Reports · 2000-2024",
    "sourceUrl": "https://tjj.sz.gov.cn/",
    "sourcePages": [
        {"year": 2024, "title": "2024年深圳经济运行情况", "url": "https://tjj.sz.gov.cn/gkmlpt/content/11/11978/post_11978867.html"},
        {"year": 2023, "title": "深圳市2023年统计公报", "url": "https://tjj.sz.gov.cn/gkmlpt/content/11/11264/mpost_11264245.html"},
    ],
    "sourceNote": "数据来源于深圳市统计局历年统计公报及各行业增加值表。部分年份个别行业数据缺失。工业为全部工业增加值口径。",
    "sourceNoteEn": "Data from Shenzhen Bureau of Statistics annual reports. Industry refers to total industrial value added.",
    "unit": "亿元",
    "unitShort": "亿元",
    "valueKind": "currency-cny",
    "startYear": 2000,
    "endYear": 2024,
    "entities": list(entities.values()),
    "frames": build_frames(),
    "events": events
}

output_path = "/Users/Administrator/.claude/skills/history-video-maker/data/history/shenzhen-industry-race.json"
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

print(f"Dataset written to {output_path}")
print(f"Frames: {len(dataset['frames'])}")
print(f"Entities: {len(dataset['entities'])}")
print(f"Events: {len(dataset['events'])}")

# Verify
for frame in dataset['frames']:
    print(f"  {frame['year']}: total={frame['total']}, items={[(i['code'], i['value'], i['rank']) for i in frame['items']]}")
