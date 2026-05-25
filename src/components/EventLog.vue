<script setup lang="ts">
import type { LogEntry } from '../types/game'

defineProps<{
  entries: LogEntry[]
}>()
</script>

<template>
  <section class="event-log">
    <h2>Хроника двора</h2>
    <ul>
      <li
        v-for="entry in entries"
        :key="entry.id"
        :class="[entry.type, entry.quality ? `q-${entry.quality}` : '']"
      >
        <span v-if="entry.speaker" class="speaker">{{ entry.speaker }}:</span>
        {{ entry.text }}
      </li>
    </ul>
    <p v-if="!entries.length" class="empty">Событий пока нет.</p>
  </section>
</template>
