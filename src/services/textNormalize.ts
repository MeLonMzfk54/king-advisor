/** Нормализация ввода: регистр, ё, пунктуация, типичные оговорки диктовки */
export function normalizeInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/ъ/g, '')
    .replace(/ь/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Разбивка на слова для частичного совпадения */
export function tokenize(text: string): string[] {
  return text.split(' ').filter((w) => w.length > 1)
}

/** Подстрока или совпадение корня (первые 4+ символа) */
export function matchesToken(text: string, keyword: string): boolean {
  if (text.includes(keyword)) return true
  if (keyword.length < 4) return false
  const stem = keyword.slice(0, Math.min(keyword.length, 5))
  return text.split(' ').some((w) => w.startsWith(stem) || stem.startsWith(w.slice(0, 5)))
}
