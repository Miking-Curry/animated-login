<script setup lang="ts">
interface Props {
  type: string
}

const props = defineProps<Props>()
</script>

<template>
  <svg :class="props.type" viewBox="0 0 1024 1024" width="16" height="16">
    <path d="M896 544v128H128V544h768z m0-320v128H128V224h768z" fill="currentColor" />
  </svg>
</template>

<style scoped>
[icon-feishu] {
  display: inline-block;
  width: 16px;
  height: 16px;
  vertical-align: -0.15em;
}
</style>
