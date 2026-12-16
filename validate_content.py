import json
import re
from pathlib import Path

root = Path(__file__).parent
data_raw = (root / "data.js").read_text(encoding="utf-8")

letters = re.findall(r'upper:\s*"([A-Z])"', data_raw)
assert len(letters) == 26 and "".join(letters) == "ABCDEFGHIJKLMNOPQRSTUVWXYZ", f"Invalid letters: {letters}"

day_letters = {
    1: set("abcd"),
    2: set("abcdefgh"),
    3: set("abcdefghijkl"),
    4: set("abcdefghijklmnop"),
    5: set("abcdefghijklmnopqrst"),
    6: set("abcdefghijklmnopqrstuvwxyz"),
}
cvc_block = data_raw[data_raw.index("cvcWords: ["):data_raw.index("days: [")]
cvc_matches = re.findall(r'word:\s*"([a-z]+)".*?dayOrder:\s*(\d+)', cvc_block)
bad_cvc = []
for w, d_str in cvc_matches:
    d = int(d_str)
    allowed = day_letters[d]
    if any(ch not in allowed for ch in w):
        bad_cvc.append((w, d))
assert not bad_cvc, f"CVC words using unlearned letters: {bad_cvc}"

manifest = json.loads((root / "audio-manifest.json").read_text(encoding="utf-8"))
missing_audio = [p for p in manifest if not (root / p).exists() or (root / p).stat().st_size < 500]
assert not missing_audio, f"Missing audio files ({len(missing_audio)}): {missing_audio[:5]}"

for fn in ("Andika-Regular.ttf", "Andika-Bold.ttf"):
    fp = root / "fonts" / fn
    assert fp.exists() and fp.stat().st_size > 600000, f"Font invalid: {fn}"

print(f"VALIDATION PASSED! Letters: {len(letters)}/26, CVC: {len(cvc_matches)}, Audio: {len(manifest)}")
