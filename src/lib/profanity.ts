const INVISIBLE_OR_COMBINING =
  /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u0300-\u036F\u00AD]/g;

const LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "!": "i",
  "|": "i",
  "3": "e",
  "4": "a",
  "@": "a",
  "5": "s",
  "$": "s",
  "7": "t",
  "+": "t",
  "8": "b",
  "9": "g",
};

/**
 * Long/unambiguous profanity & slurs checked against squashed + repeated-char-collapsed text
 * so spacing (`f u c k`), punctuation (`f.u.c.k`), leetspeak (`f@ck`), and repeats (`fuuuuck`) are caught.
 */
const SUBSTRING_BLOCKLIST = [
  "fuck",
  "fuk",
  "fcuk",
  "phuck",
  "phuk",
  "fack",
  "shit",
  "shyt",
  "bitch",
  "btch",
  "asshole",
  "areshole",
  "bastard",
  "bullshit",
  "cocksucker",
  "motherfucker",
  "mofo",
  "cunt",
  "pussy",
  "whore",
  "slut",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "dildo",
  "blowjob",
  "handjob",
  "porn",
  "hentai",
  "rape",
  "rapist",
  "twat",
  "wanker",
  "prick",
  "boob",
  "tits",
  "titty",
  "penis",
  "vagina",
  "nazi",
  "hitler",
  // Hindi / Hinglish profanity & obfuscations
  "madarchod",
  "maderchod",
  "bhenchod",
  "behenchod",
  "bhosdike",
  "bhosdi",
  "bsdk",
  "chutiya",
  "chutiye",
  "chutiyapa",
  "choot",
  "chudai",
  "gandu",
  "gaandu",
  "randi",
  "raand",
  "harami",
  "haramkhor",
  "haramjada",
  "kamina",
  "kamine",
  "lauda",
  "lawda",
  "lavda",
  "loda",
  "lund",
  "jhaatu",
  "jhaat",
  "tatti",
  "chinal",
  "bhadwa",
  "bhadwe",
  "bakchod",
  "bkl",
  "mkc",
];

/**
 * Short tokens checked only on word boundaries (or collapsed spaced single-letter runs like `b c`, `f u c k`)
 * so innocent names like `Aakash`, `Nilesh`, `Prashant`, or `Kushal` are never false-positived.
 */
const WORD_BLOCKLIST = new Set([
  "ass",
  "bc",
  "mc",
  "cum",
  "dik",
  "dick",
  "dck",
  "cock",
  "cnt",
  "fag",
  "fck",
  "sht",
  "sex",
  "tit",
  "hoe",
  "kutta",
  "kutti",
  "kuttiya",
  "suar",
  "chut",
  "chod",
  "gaand",
  "gand",
]);

function normalizeText(raw: string): string {
  const stripped = raw
    .normalize("NFKD")
    .replace(INVISIBLE_OR_COMBINING, "")
    .toLowerCase();

  let mapped = "";
  for (const ch of stripped) {
    mapped += LEET_MAP[ch] ?? ch;
  }
  return mapped;
}

/**
 * Collapses runs of separated single characters (`b c` -> `bc`, `a s s` -> `ass`)
 * while preserving multi-letter word boundaries.
 */
function collapseSpacedLetters(tokens: string[]): string[] {
  const out: string[] = [];
  let buf = "";
  for (const tok of tokens) {
    if (tok.length === 1) {
      buf += tok;
    } else {
      if (buf.length > 0) {
        out.push(buf);
        buf = "";
      }
      out.push(tok);
    }
  }
  if (buf.length > 0) out.push(buf);
  return out;
}

export function cleanDisplayName(raw: string): string {
  return raw
    .normalize("NFKC")
    .replace(INVISIBLE_OR_COMBINING, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 16);
}

export function isVulgarName(raw: string): boolean {
  const normalized = normalizeText(raw);
  // Treat asterisks/punctuation inside words (`f*ck`, `sh*t`, `b*tch`) as collapsed token too
  const maskedSquashed = normalized
    .replace(/[*_.\-#]+/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const words = normalized
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0 && maskedSquashed.length === 0) return false;

  const squashed = words.join("");
  const deduped2 = squashed.replace(/(.)\1+/g, "$1");

  for (const bad of SUBSTRING_BLOCKLIST) {
    if (squashed.includes(bad) || deduped2.includes(bad)) {
      return true;
    }
  }

  const collapsedWords = collapseSpacedLetters(words);
  for (const word of [...words, ...collapsedWords, ...maskedSquashed]) {
    const wDeduped = word.replace(/(.)\1+/g, "$1");
    if (WORD_BLOCKLIST.has(word) || WORD_BLOCKLIST.has(wDeduped)) {
      return true;
    }
  }

  return false;
}

export function maskIfVulgar(raw: string): string {
  const cleaned = cleanDisplayName(raw);
  if (!cleaned || isVulgarName(cleaned)) {
    return "Hidden";
  }
  return cleaned;
}
