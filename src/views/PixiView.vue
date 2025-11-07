<template>
  <div class="pixi-container">
    <canvas ref="pixiCanvas"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { createPixiApp } from '@/pixi/main'

const pixiCanvas = ref(null)
let pixiApp = null

onMounted(() => {
  if (pixiCanvas.value) {
    pixiApp = createPixiApp(pixiCanvas.value)
  } else {
    console.error('canvas 未准备好')
  }
})

onUnmounted(() => {
  if (pixiApp) {
    // 销毁当前场景
    if (pixiApp.currentScene) {
      pixiApp.stage.removeChild(pixiApp.currentScene)
      if (typeof pixiApp.currentScene.destroy === 'function') {
        pixiApp.currentScene.destroy({ children: true })
      }
      pixiApp.currentScene = null
    }
    // 销毁应用实例
    pixiApp.destroy(true, {
      children: true,
      texture: true,
      baseTexture: true
    })
    pixiApp = null
  }
})
</script>

<style>
.pixi-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
