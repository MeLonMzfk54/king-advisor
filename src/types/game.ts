export type ResourceKey = 'gold' | 'food' | 'army' | 'morale' | 'prestige'

export interface KingdomStats {
  gold: number
  food: number
  army: number
  morale: number
  prestige: number
}

export type GameAction =
  | 'aid_peasants'
  | 'raise_taxes'
  | 'prepare_army'
  | 'distribute_grain'
  | 'negotiate_peace'
  | 'declare_war'
  | 'refuse_war'
  | 'invest_trade'
  | 'punish_nobles'
  | 'forgive_debt'
  | 'ignore'
  | 'unknown'

export interface DilemmaOption {
  action: GameAction
  label: string
  example: string
}

export interface Dilemma {
  id: string
  speaker: string
  role: string
  text: string
  tags: string[]
  weight?: number
  options: DilemmaOption[]
}

export interface StatDelta {
  gold?: number
  food?: number
  army?: number
  morale?: number
  prestige?: number
}

export interface ParsedAlternative {
  action: GameAction
  label: string
  score: number
}

export interface ParsedDecision {
  action: GameAction
  confidence: number
  summary: string
  source: 'ai' | 'rules' | 'quick'
  alternatives?: ParsedAlternative[]
  needsClarification?: boolean
}

export interface LogEntry {
  id: string
  turn: number
  type: 'dilemma' | 'command' | 'outcome' | 'system'
  text: string
  speaker?: string
}

export type GamePhase = 'start' | 'playing' | 'gameover'

export interface GameOverReason {
  title: string
  message: string
}
