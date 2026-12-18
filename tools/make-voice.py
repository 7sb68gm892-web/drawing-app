"""
Records every piece of speech in tools/lines.json with a Piper voice
(https://github.com/rhasspy/piper, en-us-lessac-medium), into voice/*.mp3
and voice/index.json. Needs:  pip install piper-tts   and ffmpeg.

  python3 tools/make-voice.py path/to/en-us-lessac-medium.onnx
"""
import hashlib, json, os, re, subprocess, sys, tempfile, wave

from piper import PiperVoice, SynthesisConfig

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "voice")

# Letter names, written so the voice says them right ("A" on its own reads as "uh")
LETTER = {
    "A": "Eh", "B": "Bee", "C": "See", "D": "Dee", "E": "Ee", "F": "Ef", "G": "Jee", "H": "Aitch",
    "I": "Eye", "J": "Jay", "K": "Kay", "L": "Ell", "M": "Em", "N": "En", "O": "Oh", "P": "Pee",
    "Q": "Queue", "R": "Are", "S": "Ess", "T": "Tee", "U": "You", "V": "Vee", "W": "Double you",
    "X": "Ex", "Y": "Why", "Z": "Zee",
}
# Letter sounds, as phonemes (said on their own)
SOUND = {
    "ah": "æː", "buh": "bʌ", "kuh": "kʌ", "duh": "dʌ", "eh": "ɛː", "fff": "fːːː", "guh": "ɡʌ",
    "huh": "hʌ", "ih": "ɪː", "juh": "dʒʌ", "lll": "lːːː", "mmm": "mːːː", "nnn": "nːːː", "aw": "ɑː",
    "puh": "pʌ", "kwuh": "kwʌ", "rrr": "ɹːːː", "sss": "sːːː", "tuh": "tʌ", "uh": "ʌː", "vvv": "vːːː",
    "wuh": "wʌ", "yuh": "jʌ", "zzz": "zːːː",
}


def spoken(piece):
    bare = re.sub(r"[,.!?]+$", "", piece).strip().lower()
    if bare in SOUND:
        return "[[ " + SOUND[bare] + " ]]"
    return re.sub(r"(?<![\w'])([A-Z])(?![\w'])", lambda m: LETTER[m.group(1)], piece)


def main(model):
    lines = json.load(open(os.path.join(ROOT, "tools", "lines.json")))
    voice = PiperVoice.load(model)
    config = SynthesisConfig(length_scale=1.12, noise_scale=0.6, noise_w_scale=0.7)
    os.makedirs(OUT, exist_ok=True)
    index, keep = {}, set()
    for i, (key, piece) in enumerate(sorted(lines.items())):
        text = spoken(piece)
        vid = hashlib.sha1(text.encode()).hexdigest()[:10]
        index[key] = vid
        keep.add(vid + ".mp3")
        mp3 = os.path.join(OUT, vid + ".mp3")
        if os.path.exists(mp3):
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
            with wave.open(tmp.name, "wb") as w:
                voice.synthesize_wav(text, w, syn_config=config)
            # trim the quiet bits at both ends, then make a small mp3
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-af",
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                "apad=pad_dur=0.06",
                "-ac", "1", "-ar", "22050", "-b:a", "40k", mp3,
            ], check=True)
        if i % 100 == 0:
            print(i, "/", len(lines), piece, "->", text, flush=True)
    for f in os.listdir(OUT):  # remove recordings nothing uses any more
        if f.endswith(".mp3") and f not in keep:
            os.remove(os.path.join(OUT, f))
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(index), "pieces recorded")


if __name__ == "__main__":
    main(sys.argv[1])
