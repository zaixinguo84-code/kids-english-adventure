import asyncio
import json
import re
import urllib.request
from pathlib import Path
import edge_tts

VOICE_TEACHER = "en-US-JennyNeural"
VOICE_KID = "en-US-AnaNeural"
VOICE_ZH = "zh-CN-XiaoxiaoNeural"


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def ensure_fonts(root: Path):
    fonts = root / "fonts"
    fonts.mkdir(exist_ok=True)
    urls = {
        "Andika-Regular.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/andika/Andika-Regular.ttf",
        "Andika-Bold.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/andika/Andika-Bold.ttf",
    }
    for name, url in urls.items():
        dest = fonts / name
        if not dest.exists() or dest.stat().st_size < 600000:
            for _ in range(3):
                try:
                    urllib.request.urlretrieve(url, dest)
                    if dest.stat().st_size >= 600000:
                        break
                except Exception:
                    pass
    print("Fonts ready:", [(p.name, p.stat().st_size) for p in fonts.glob("*.ttf")])


def parse_data_js(path: Path):
    raw = path.read_text(encoding="utf-8")
    alpha_start = raw.index("alphabet: {")
    cvc_start = raw.index("cvcWords: [")
    days_start = raw.index("days: [")

    alpha_chunk = raw[alpha_start:cvc_start]
    cvc_chunk = raw[cvc_start:days_start]

    entries = {}
    letter_matches = list(re.finditer(r'\n    ([A-Z]): \{', alpha_chunk))
    for i, m in enumerate(letter_matches):
        letter = m.group(1)
        start = m.start()
        end = letter_matches[i + 1].start() if i + 1 < len(letter_matches) else len(alpha_chunk)
        block = alpha_chunk[start:end]

        word_m = re.search(r'word:\s*"([^"]+)"', block)
        rhyme_m = re.search(r'rhyme:\s*"([^"]+)"', block)
        sounds = re.findall(r'speak:\s*"([^"]+)"', block)
        story_words = re.findall(r'\{\s*word:\s*"([^"]+)"', block)
        story_lines = re.findall(r'\{\s*en:\s*"([^"]+)"', block)
        entries[letter] = {
            "word": word_m.group(1) if word_m else letter,
            "rhyme": rhyme_m.group(1) if rhyme_m else f"{letter}!",
            "sounds": sounds,
            "storyWords": story_words,
            "storyLines": story_lines,
        }

    cvc_words = re.findall(r'\{\s*word:\s*"([^"]+)"', cvc_chunk)
    return entries, cvc_words


async def synth_one(sem: asyncio.Semaphore, text: str, voice: str, rate: str, out_path: Path):
    if out_path.exists() and out_path.stat().st_size > 500:
        return
    async with sem:
        for attempt in range(4):
            try:
                communicate = edge_tts.Communicate(text, voice=voice, rate=rate)
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 500:
                    return
            except Exception as e:
                if attempt == 3:
                    raise RuntimeError(f"Failed {out_path.name}: {e}") from e
                await asyncio.sleep(1.0 * (attempt + 1))


async def main():
    root = Path(__file__).parent
    ensure_fonts(root)
    entries, cvc_words = parse_data_js(root / "data.js")
    print(f"Parsed {len(entries)} letters, {len(cvc_words)} CVC words")

    base = root / "audio"
    for sub in (
        "letters", "letters_intro", "letters_big", "letters_little",
        "letters_phonics", "letters_slow", "sounds", "phonemes",
        "story_words", "story_lines", "cvc", "zh_guides", "phrases"
    ):
        (base / sub).mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(12)
    tasks = []
    manifest = []

    zh_guides = {
        "welcome": "欢迎来到26字母7天探险岛！点一点亮起的小岛，开始今天的探险吧！",
        "learn": "点一点大写妈妈和小写宝宝，听听字母的名字和发音吧！",
        "story": "听一听有趣的自然拼读小故事，点一点彩色单词还能单独听读音哦！",
        "train": "嘟嘟！拼读小火车来啦！听一听三节车厢的字母连起来读什么，再选出正确的图画！",
        "detective": "小小首音侦探！仔细听发音，找出以这个音开头的好朋友吧！",
        "case": "帮大写妈妈和小写宝宝找到彼此，点一点或者拖过去配对吧！",
        "find": "竖起小耳朵仔细听，找出正确的字母卡片吧！",
        "feed": "小动物肚子饿啦！把正确的字母饼干拖到或点到它嘴里吧！",
        "read": "先听老师读，再按住大麦克风大声读出来，还能听听自己的声音哦！",
        "eye_rest": "宝贝学习满十五分钟啦！我们让小眼睛休息一下，看看远处的绿色大树吧！"
    }
    for k, txt in zh_guides.items():
        p = base / "zh_guides" / f"{k}.mp3"
        tasks.append(synth_one(sem, txt, VOICE_ZH, "-5%", p))
        manifest.append(f"audio/zh_guides/{k}.mp3")

    phrases = {
        "praise_1": ("Great job!", VOICE_TEACHER, "-5%"),
        "praise_2": ("Awesome!", VOICE_KID, "-5%"),
        "praise_3": ("You are a superstar!", VOICE_TEACHER, "-5%"),
        "praise_4": ("Wonderful!", VOICE_TEACHER, "-5%"),
        "praise_5": ("Yay! You did it!", VOICE_KID, "-5%"),
        "try_again": ("Oops! Try again, you can do it!", VOICE_TEACHER, "-10%"),
        "level_clear": ("Hooray! You finished this game! Let's go to the next adventure!", VOICE_TEACHER, "-8%"),
        "welcome_7day": ("Welcome to the 7 day A B C Adventure! Tap an island to start!", VOICE_TEACHER, "-8%"),
        "prompt_case_little": ("Find the little letter!", VOICE_TEACHER, "-10%"),
        "prompt_case_big": ("Find the big letter!", VOICE_TEACHER, "-10%"),
        "prompt_read": ("Listen and read aloud with me!", VOICE_TEACHER, "-10%"),
        "prompt_find_letter": ("Listen and find the right letter!", VOICE_TEACHER, "-10%"),
        "prompt_feed": ("Yum yum! Feed me the right letter!", VOICE_KID, "-8%"),
        "prompt_train": ("Choo choo! Blend the letters and find the picture!", VOICE_KID, "-8%"),
        "prompt_detective": ("Listen carefully! Which picture starts with this sound?", VOICE_TEACHER, "-10%"),
        "read_great": ("Wow! Your voice sounds amazing!", VOICE_KID, "-6%"),
        "voice_test": ("Hello! A is for Apple! Welcome to Little Star English Adventure!", VOICE_TEACHER, "-10%"),
    }
    for k, (txt, v, r) in phrases.items():
        p = base / "phrases" / f"{k}.mp3"
        tasks.append(synth_one(sem, txt, v, r, p))
        manifest.append(f"audio/phrases/{k}.mp3")

    seen_words = set()
    for letter, info in entries.items():
        lo = letter.lower()
        tasks.append(synth_one(sem, f"{letter}!", VOICE_TEACHER, "-15%", base / "letters" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, f"Big {letter}, little {letter}.", VOICE_TEACHER, "-12%", base / "letters_intro" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, f"Big {letter}!", VOICE_TEACHER, "-10%", base / "letters_big" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, f"Little {letter}!", VOICE_KID, "-10%", base / "letters_little" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, f"{info['rhyme']} {info['word']}!", VOICE_KID, "-8%", base / "letters_phonics" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, f"{letter}. {info['word']}.", VOICE_TEACHER, "-30%", base / "letters_slow" / f"{lo}.mp3"))
        tasks.append(synth_one(sem, info["sounds"][0], VOICE_TEACHER, "-12%", base / "phonemes" / f"{lo}.mp3"))
        manifest.extend([
            f"audio/letters/{lo}.mp3", f"audio/letters_intro/{lo}.mp3",
            f"audio/letters_big/{lo}.mp3", f"audio/letters_little/{lo}.mp3",
            f"audio/letters_phonics/{lo}.mp3", f"audio/letters_slow/{lo}.mp3",
            f"audio/phonemes/{lo}.mp3",
        ])

        for idx, speak_txt in enumerate(info["sounds"]):
            tasks.append(synth_one(sem, speak_txt, VOICE_TEACHER, "-12%", base / "sounds" / f"{lo}_{idx}.mp3"))
            manifest.append(f"audio/sounds/{lo}_{idx}.mp3")

        for w in info["storyWords"]:
            s = slug(w)
            if s not in seen_words:
                seen_words.add(s)
                tasks.append(synth_one(sem, f"{w}!", VOICE_TEACHER, "-12%", base / "story_words" / f"{s}.mp3"))
                manifest.append(f"audio/story_words/{s}.mp3")

        for idx, line_en in enumerate(info["storyLines"]):
            tasks.append(synth_one(sem, line_en, VOICE_TEACHER, "-10%", base / "story_lines" / f"{lo}_{idx}.mp3"))
            manifest.append(f"audio/story_lines/{lo}_{idx}.mp3")

    for w in cvc_words:
        s = slug(w)
        tasks.append(synth_one(sem, f"{w}!", VOICE_TEACHER, "-14%", base / "cvc" / f"{s}.mp3"))
        manifest.append(f"audio/cvc/{s}.mp3")

    print(f"Synthesizing {len(tasks)} total audio tasks...")
    await asyncio.gather(*tasks)

    (root / "audio-manifest.json").write_text(json.dumps(sorted(set(manifest)), indent=2), encoding="utf-8")
    print(f"All done! Manifest entries: {len(set(manifest))}")


if __name__ == "__main__":
    asyncio.run(main())
