import type { Dilemma, GameAction, ParsedDecision } from '../types/game'
import { parseDecisionRules } from './decisionParser'

function getApiKey(): string | undefined {
  return import.meta.env.VITE_OPENAI_API_KEY?.trim() || undefined
}

export function isAiAvailable(): boolean {
  return Boolean(getApiKey())
}

function mergeDecisions(rules: ParsedDecision, ai: ParsedDecision): ParsedDecision {
  if (ai.action !== 'unknown' && ai.confidence >= rules.confidence) {
    return { ...ai, alternatives: rules.alternatives ?? ai.alternatives }
  }
  if (!rules.needsClarification && rules.action !== 'unknown') return rules
  if (ai.action !== 'unknown') return { ...ai, needsClarification: ai.confidence < 0.5 }
  return rules
}

export async function parseDecision(
  input: string,
  dilemma: Dilemma,
): Promise<ParsedDecision> {
  const rules = parseDecisionRules(input, dilemma)
  if (!rules.needsClarification && rules.confidence >= 0.55) return rules

  const key = getApiKey()
  if (!key) return rules

  const allowed = dilemma.options.map((o) => o.action).join(', ')

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.15,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `Ты парсер приказов короля в средневековой игре. Ответ строго JSON:
{"action":"...","summary":"кратко по-русски","confidence":0.0-1.0}
action только из: ${allowed}, ignore, unknown.
Сопоставь смысл приказа с одним из допустимых действий для этой ситуации.`,
          },
          {
            role: 'user',
            content: `Ситуация: ${dilemma.text}\nВарианты: ${dilemma.options.map((o) => `${o.action}=${o.example}`).join('; ')}\nПриказ: ${input}`,
          },
        ],
      }),
    })

    if (!res.ok) throw new Error(`API ${res.status}`)

    const data = await res.json()
    const raw = data.choices?.[0]?.message?.content
    const parsed = JSON.parse(raw) as {
      action?: string
      summary?: string
      confidence?: number
    }

    const allowedSet = new Set([...dilemma.options.map((o) => o.action), 'ignore', 'unknown'])
    const action = allowedSet.has(parsed.action as GameAction)
      ? (parsed.action as GameAction)
      : 'unknown'

    const ai: ParsedDecision = {
      action,
      confidence: Math.min(1, Math.max(0, parsed.confidence ?? 0.75)),
      summary: parsed.summary || 'ИИ разобрал приказ',
      source: 'ai',
      needsClarification: action === 'unknown' || (parsed.confidence ?? 0) < 0.45,
      alternatives: rules.alternatives,
    }

    return mergeDecisions(rules, ai)
  } catch {
    return rules
  }
}
