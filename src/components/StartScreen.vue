<script setup lang="ts">
defineProps<{
  aiEnabled: boolean
}>()

defineEmits<{
  start: []
}>()
</script>

<template>
  <section class="start-screen">
    <p class="eyebrow">Стратегия · Симулятор королевства</p>
    <h1>Король и советник</h1>
    <p class="lead">
      NPC приносят дилеммы — засуха, война, голод. Отвечайте голосом или текстом.
      Игра разберёт приказ и изменит судьбу королевства.
    </p>
    <ul class="features">
      <li>Быстрые приказы — кнопки всегда срабатывают</li>
      <li>Голос и текст с подсказками к каждой ситуации</li>
      <li>
        {{
          aiEnabled
            ? 'ИИ + умный разбор по контексту'
            : 'Разбор по контексту ситуации (ключ OpenAI — опционально)'
        }}
      </li>
      <li>14 типов событий, без повторов подряд</li>
    </ul>
    <button type="button" class="btn-primary" @click="$emit('start')">
      Взойти на трон
    </button>
  </section>
</template>
