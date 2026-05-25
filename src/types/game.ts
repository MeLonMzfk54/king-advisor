export type ResourceKey = 'gold' | 'food' | 'army' | 'morale' | 'prestige'

export interface KingdomStats {
  gold: number
  food: number
  army: number
  morale: number
  prestige: number
}

export type GameMode = 'rules' | 'ai'

export type GamePhase = 'start' | 'playing' | 'gameover'

export type ChoiceQuality = 'good' | 'bad' | 'risky'

export type SceneId =
  | 'court'
  | 'famine'
  | 'war'
  | 'riot'
  | 'trade'
  | 'plague'
  | 'church'
  | 'diplomacy'
  | 'mine'
  | 'spy'
  | 'harvest'
  | 'bandits'

export type KingdomMood = 'prosperous' | 'stable' | 'troubled' | 'crisis'

export interface StatDelta {
  gold?: number
  food?: number
  army?: number
  morale?: number
  prestige?: number
}

export interface RuleChoice {
  id: string
  label: string
  quality: ChoiceQuality
  delta: StatDelta
  outcome: string
}

export interface RuleDilemma {
  id: string
  scene: SceneId
  speaker: string
  role: string
  text: string
  tags: string[]
  choices: RuleChoice[]
  isFollowUp?: boolean
}

export interface AiTurn {
  speaker: string
  role: string
  situation: string
  scene: SceneId
  kingdomNarrative: string
}

export interface LogEntry {
  id: string
  turn: number
  type: 'dilemma' | 'command' | 'outcome' | 'system'
  text: string
  speaker?: string
  quality?: ChoiceQuality
}

export interface GameOverReason {
  title: string
  message: string
  victory?: boolean
}

export interface OutcomeMoment {
  quality: ChoiceQuality
  label: string
  outcome: string
  delta: StatDelta
  extraGold: number
  quip: string
  streakMessage?: string
}
