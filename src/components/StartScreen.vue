<script setup lang="ts">
defineProps<{
  aiEnabled: boolean
}>()

defineEmits<{
  startRules: []
  startAi: []
}>()
</script>

<template>
  <section class="start-screen">
    <p class="eyebrow">Стратегия · Симулятор королевства</p>
    <h1>Король и советник</h1>
    <p class="lead">Два режима — строгий совет без ИИ или живой двор под управлением ИИ.</p>

    <div class="mode-cards">
      <article class="mode-card mode-rules">
        <h2>Совет короны</h2>
        <p>Без ИИ. Только выбор из трёх приказов: мудрый, опасный и спорный.</p>
        <ul>
          <li>Как Reigns: стрелки последствий на каждом выборе</li>
          <li>Цепочки событий — решение отзывается через 1 ход</li>
          <li>Серии мудрых решений, звук, драма итога</li>
        </ul>
        <button type="button" class="btn-primary" @click="$emit('startRules')">
          Играть по правилам
        </button>
      </article>

      <article class="mode-card mode-ai" :class="{ disabled: !aiEnabled }">
        <h2>Живой двор <span v-if="aiEnabled" class="badge">ИИ</span></h2>
        <p v-if="aiEnabled">
          Полностью ИИ: уникальные ситуации, свободные приказы голосом и текстом.
        </p>
        <p v-else class="mode-locked">
          Нужен <code>VITE_OPENAI_API_KEY</code> в файле <code>.env</code>
        </p>
        <ul v-if="aiEnabled">
          <li>Каждый ход — новая история</li>
          <li>ИИ меняет показатели и сюжет</li>
          <li>Голос и текст</li>
        </ul>
        <button
          type="button"
          class="btn-primary btn-ai"
          :disabled="!aiEnabled"
          @click="$emit('startAi')"
        >
          Играть с ИИ
        </button>
      </article>
    </div>
  </section>
</template>
