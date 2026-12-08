import json
import re
from pathlib import Path

audit = json.loads(Path("catalogue-audit-report.json").read_text(encoding="utf-8"))
text = Path("catalog-extracted.txt").read_text(encoding="utf-8", errors="replace")
pages = re.split(r"--- PDF PAGE (\d+) ---\n", text)[1:]
page_text = {int(pages[i]): pages[i + 1] for i in range(0, len(pages), 2)}

def normalize(value):
    value = value.replace("â€™", "'").replace("â€˜", "'").replace("â€”", "-").replace("â€“", "-")
    value = value.replace("Ã—", "x").replace("Â°C", "°C")
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()

results = []
for item in audit.get("missingColumns", []):
    needle = normalize(item["product"])
    matches = []
    for number, body in page_text.items():
        normalized_body = normalize(body)
        if needle and needle in normalized_body:
            position = normalized_body.find(needle)
            excerpt = body[max(0, position - 250): position + 1600].replace("\n", " ")
            matches.append({"pdfPage": number, "excerpt": re.sub(r"\s+", " ", excerpt).strip()})
    results.append({
        "product": item["product"],
        "databaseProduct": item["databaseProduct"],
        "missingColumns": item["missingColumns"],
        "pdfMatches": matches[:5],
        "status": "matched" if matches else "not-found",
    })

Path("catalogue-186-pdf-matches.json").write_text(json.dumps({"source": "catalog.pdf", "products": results}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
Path("catalogue-52-duplicate-mappings.json").write_text(json.dumps({"source": "catalogue-audit-report.json", "duplicates": audit.get("duplicateProductMatches", [])}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"products": len(results), "matched": sum(item["status"] == "matched" for item in results), "notFound": sum(item["status"] == "not-found" for item in results), "duplicates": len(audit.get("duplicateProductMatches", []))}, indent=2))
