<template>
  <div id="app">
    <Navigation />
    <main>
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import Navigation from '@/components/Navigation.vue'
</script>

<style>
#app {
  @apply min-h-screen bg-gray-50;
}

main {
  @apply flex-1;
}
</style>