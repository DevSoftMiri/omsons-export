from pypdf import PdfReader

source = r"C:\Users\jainh\Downloads\catalog.pdf"
target = "catalog-extracted.txt"
reader = PdfReader(source)
with open(target, "w", encoding="utf-8") as output:
    for index, page in enumerate(reader.pages, start=1):
        output.write(f"--- PDF PAGE {index} ---\n")
        output.write(page.extract_text() or "")
        output.write("\n\n")
print(f"pages={len(reader.pages)}")
