const PATTERNS: { type: string; re: RegExp }[] = [
  { type: "ssn", re: /\b\d{3}-\d{2}-\d{4}\b/g },
  { type: "ssn", re: /\b\d{9}\b/g },
  { type: "card", re: /\b(?:\d[ -]*?){13,19}\b/g },
  { type: "password", re: /\b(password|passwd|pwd)\s*[:=]\s*\S+/gi },
  { type: "government_id", re: /\b(DL|driver.?s license|passport no\.?|national id)[:\s]+\S+/gi },
];

function luhn(num: string) {
  const digits = num.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function detectPii(text: string) {
  const types = new Set<string>();
  let redacted = text;
  for (const { type, re } of PATTERNS) {
    redacted = redacted.replace(re, (match) => {
      if (type === "card" && !luhn(match) && match.replace(/\D/g, "").length < 13) {
        return match;
      }
      if (type === "ssn" && /^\d{9}$/.test(match) && !/(ssn|social)/i.test(text)) {
        return match;
      }
      types.add(type);
      return "[redacted]";
    });
  }
  return { found: types.size > 0, types: [...types], redacted };
}

export function mergePii(
  local: { found: boolean; types: string[] },
  model: { found: boolean; types: string[] } | undefined,
) {
  const types = new Set([...(local.types || []), ...((model && model.types) || [])]);
  return { found: types.size > 0, types: [...types] };
}
