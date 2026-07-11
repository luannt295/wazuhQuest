from pathlib import Path
import sys
import xml.etree.ElementTree as ET

for raw_path in sys.argv[1:]:
    path = Path(raw_path)
    ET.fromstring(path.read_text(encoding="utf-8"))
    print(f"valid: {path}")
