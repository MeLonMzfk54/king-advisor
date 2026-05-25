<script setup lang="ts">
import { computed } from 'vue'
import type { AiTurn, RuleDilemma } from '../types/game'
import { getAdvisorPortrait } from '../game/rulesMeta'
import { SCENE_META } from '../game/visuals'

const props = defineProps<{
  dilemma: RuleDilemma | AiTurn | null
  isProcessing: boolean
  mode: 'rules' | 'ai'
  cardKey?: number
  isFollowUp?: boolean
  seasonYear?: number
  seasonName?: string
}>()

const ruleDilemma = computed(() =>
  props.mode === 'rules' ? (props.dilemma as RuleDilemma | null) : null,
)

const portrait = computed(() =>
  ruleDilemma.value ? getAdvisorPortrait(ruleDilemma.value.speaker) : '👤',
)

const sceneTitle = computed(() =>
  ruleDilemma.value ? SCENE_META[ruleDilemma.value.scene].title : '',
)
</script>

<template>
  <Transition name="card-deal" mode="out-in">
    <article
      v-if="dilemma"
      :key="mode === 'rules' ? cardKey : dilemma.speaker"
      class="dilemma-card"
      :class="{ 'is-followup': isFollowUp, 'mode-rules': mode === 'rules' }"
    >
      <div v-if="mode === 'rules'" class="card-meta">
        <span v-if="seasonYear" class="season">
          Год {{ seasonYear }} · {{ seasonName }}
        </span>
        <span v-if="isFollowUp" class="followup-badge">Продолжение</span>
        <span v-if="sceneTitle" class="scene-tag">{{ sceneTitle }}</span>
      </div>

      <div v-if="mode === 'rules'" class="advisor-row">
        <div class="advisor-portrait">{{ portrait }}</div>
        <header>
          <span class="speaker">{{ dilemma.speaker }}</span>
          <span class="role">{{ dilemma.role }}</span>
        </header>
      </div>

      <header v-else>
        <span class="speaker">{{ dilemma.speaker }}</span>
        <span class="role">{{ dilemma.role }}</span>
      </header>

      <p class="dilemma-text">
        {{ mode === 'ai' ? (dilemma as AiTurn).situation : (dilemma as RuleDilemma).text }}
      </p>
      <p v-if="isProcessing" class="processing">
        {{ mode === 'ai' ? 'ИИ творит следующую главу…' : 'Гонец уже в пути…' }}
      </p>
    </article>
  </Transition>
</template>
