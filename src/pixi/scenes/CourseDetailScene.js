// src/pixi/scenes/CourseDetailScene.js
import * as PIXI from 'pixi.js'

export default class CourseDetailScene extends PIXI.Container {
  constructor(app, course) {
    super()
    this.app = app
    this.course = course
    this._create()
  }

  _create() {
    // ✅ v7 写法：第一个参数是字符串，第二个参数是样式对象
    const title = new PIXI.Text(
      `课程详情：${this.course.name}`,
      { fontSize: 40, fill: 0x333333 }
    )
    title.x = 100
    title.y = 100
    this.addChild(title)

    // 返回按钮
    const back = new PIXI.Text(
      '← 返回',
      { fontSize: 30, fill: 0x007aff }
    )
    back.x = 100
    back.y = 200
    back.interactive = true
    back.buttonMode = true
    back.on('pointertap', () => {
      this.app.changeScene('courseList') // ✅ 直接切换场景（v7 推荐）
    })
    this.addChild(back)
  }
}
