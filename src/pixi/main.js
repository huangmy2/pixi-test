// src/pixi/main.js
import * as PIXI from 'pixi.js'
import { gsap } from 'gsap'
import CourseListScene from './scenes/CourseListScene'
import CourseDetailScene from './scenes/CourseDetailScene'

export function createPixiApp(canvas) {
  const app = new PIXI.Application({
    view: canvas,
    resizeTo: window,
    backgroundColor: 0xf7f7f7,
    antialias: true,
    resolution: window.devicePixelRatio || 1,
  })

  app.currentScene = null

  app.changeScene = (sceneName, data) => {
    // 新场景
    let newScene
    console.log(sceneName)
    if (sceneName === 'courseList') {
      newScene = new CourseListScene(app)
    } else if (sceneName === 'courseDetail') {
      newScene = new CourseDetailScene(app, data)
    }

    // ✅ 如果有旧场景，执行翻页动画
    if (app.currentScene) {
      const oldScene = app.currentScene

      // 翻页动画：缩小到 0（像翻过去）
      gsap.to(oldScene.scale, {
        x: 0,
        duration: 0.4,
        ease: 'power2.in',
        onComplete: () => {
          // 移除旧场景并清理资源
          if (oldScene.parent) {
            app.stage.removeChild(oldScene)
          }
          // 确保场景的 destroy 方法被调用
          if (typeof oldScene.destroy === 'function') {
            oldScene.destroy({ children: true, texture: false, baseTexture: false })
          }
          
          app.currentScene = newScene
          newScene.scale.x = 0 // 从 0 开始
          app.stage.addChild(newScene)

          // 翻到新页：scale 从 0 → 1
          gsap.to(newScene.scale, {
            x: 1,
            duration: 0.4,
            ease: 'power2.out',
          })
        },
      })
    } else {
      // 没有旧场景（第一次加载）
      app.currentScene = newScene
      app.stage.addChild(newScene)
    }
  }

  app.changeScene('courseList')
  return app
}
