import * as PIXI from 'pixi.js'
import CourseCard from '../components/CourseCard'
import bgImg from '../../assets/bg.png'
import unitImg from '../../assets/unit.png'
import daoduImg from '../../assets/daodu.png'
import mybookImg from '../../assets/mybook.png'
import weekImg from '../../assets/week.png'

export default class CourseListScene extends PIXI.Container {
    constructor(app) {
        super()
        this.app = app
        this.cards = []
        this.animationFrameId = null
        this.resizeHandler = () => this._layout()
        this._create()
        this._layout()
        window.addEventListener('resize', this.resizeHandler)
    }

    _create() {
        // 背景
        const bg = PIXI.Sprite.from(bgImg)
        bg.width = window.innerWidth
        bg.height = window.innerHeight
        this.addChild(bg)

        // 标题
        const title = PIXI.Sprite.from(unitImg)
        title.x = (window.innerWidth - 490) / 2
        title.y = 30
        title.width = 490
        title.height = 100
        this.addChild(title)

        this._createUnitBg()

        // 横向滚动容器
        this.scrollContainer = new PIXI.Container()
        this.addChild(this.scrollContainer)

        // === ✅ 创建遮罩 ===
        const mask = new PIXI.Graphics()
        const leftMargin = 70 // 左侧距离
        const rightMargin = 20 // 右侧可以自己调整
        const top = 0
        const height = window.innerHeight

        mask.beginFill(0xffffff)
        mask.drawRect(leftMargin, top, window.innerWidth - leftMargin - rightMargin, height)
        mask.endFill()

        this.addChild(mask)
        this.scrollContainer.mask = mask

        const demoCourses = [
            { id: 0, name: '', img: daoduImg, height: 470},
            { id: 1, name: '', img: weekImg, height: 460},
            { id: 2, name: '第1节 未开始', current: true },
            { id: 3, name: '第2节 未开始' },
            { id: 4, name: '第3节 未开始' },
            { id: 5, name: '第4节 未开始' },
            { id: 6, name: '第5节 未开始' },
        ]

        const CARD_WIDTH = 300
        const CARD_GAP = 100
        const scrollStartX = CARD_GAP

        demoCourses.forEach((course, i) => {
            const card = new CourseCard(this.app, course)
            card.x = i * CARD_WIDTH
            card.y = 20
            this.scrollContainer.addChild(card)
            this.cards.push(card)
        })

        this.scrollContainer.x = scrollStartX
        this.scrollStartX = scrollStartX

        this._initScroll()
    }

    _createUnitBg () {
        const x = 70
        const w = window.innerWidth - 70
        const h = 500
        const radius = 24
        const radius2 = 33
        const topY = window.innerHeight / 2 - 220

        // 阴影层（深棕色，左侧圆角）
        const shadow = new PIXI.Graphics()
        shadow.y = topY + 10 // 下移营造阴影感
        shadow.beginFill(0x9d4e23)
        // 手动画：左上、左下圆角，右侧直角
        shadow.moveTo(x + radius2, 0)
        shadow.lineTo(x + w, 0)
        shadow.lineTo(x + w, h)
        shadow.lineTo(x + radius2, h)
        shadow.quadraticCurveTo(x, h, x, h - radius2)
        shadow.lineTo(x, radius2)
        shadow.quadraticCurveTo(x, 0, x + radius2, 0)
        shadow.endFill()
        shadow.alpha = 0.6 // 半透明，柔和阴影
        this.addChild(shadow)

        // 白色卡片主体（无边框）
        const bgunit = new PIXI.Graphics()
        bgunit.y = topY
        bgunit.beginFill(0xffffff)
        bgunit.moveTo(x + radius, 0)
        bgunit.lineTo(x + w, 0)
        bgunit.lineTo(x + w, h)
        bgunit.lineTo(x + radius, h)
        bgunit.quadraticCurveTo(x, h, x, h - radius)
        bgunit.lineTo(x, radius)
        bgunit.quadraticCurveTo(x, 0, x + radius, 0)
        bgunit.endFill()
        this.addChild(bgunit)

        // 确保白卡片在阴影上层
        this.setChildIndex(bgunit, this.getChildIndex(shadow) + 1)

    }



    _layout() {
        const centerY = window.innerHeight / 2 - 200
        this.scrollContainer.y = centerY
    }

    _initScroll() {
        let dragging = false
        let startX = 0
        let lastX = 0
        let velocity = 0
        let offsetX = this.scrollStartX
        let lastMoveTime = 0

        const CARD_WIDTH = 340
        const totalWidth = this.cards.length * CARD_WIDTH

        const leftMargin = 70
        const rightMargin = 20
        const visibleWidth = window.innerWidth - leftMargin - rightMargin

        const maxX = this.scrollStartX
        const minX = this.scrollStartX - (totalWidth - visibleWidth)

        const updateScroll = () => {
            if (!dragging) {
                // 惯性滑动
                offsetX += velocity
                // 指数衰减，让速度自然减小
                velocity *= 0.92  

                // 边界回弹（缓动效果）
                if (offsetX < minX) {
                    const diff = minX - offsetX
                    offsetX += diff * 0.15
                    velocity = 0
                } else if (offsetX > maxX) {
                    const diff = maxX - offsetX
                    offsetX += diff * 0.15
                    velocity = 0
                }

                this.scrollContainer.x = offsetX
            }
            this.animationFrameId = requestAnimationFrame(updateScroll)
        }

        updateScroll()

        this.scrollContainer.eventMode = 'static'
        this.scrollContainer.cursor = 'grab'

        this.scrollContainer.on('pointerdown', (e) => {
            dragging = true
            this.scrollContainer.cursor = 'grabbing'
            startX = e.global.x - offsetX
            lastX = e.global.x
            velocity = 0
            lastMoveTime = Date.now()
        })

        this.scrollContainer.on('pointermove', (e) => {
            if (!dragging) return
            const now = Date.now()
            const currentX = e.global.x
            const dx = currentX - lastX
            const dt = now - lastMoveTime

            velocity = dx / (dt || 1) * 0.8 // 平滑速度系数
            offsetX = currentX - startX

            // 边界限制
            if (offsetX > maxX) offsetX = maxX
            if (offsetX < minX) offsetX = minX

            this.scrollContainer.x = offsetX
            lastX = currentX
            lastMoveTime = now
        })

        this.scrollContainer.on('pointerup', () => {
            dragging = false
            this.scrollContainer.cursor = 'grab'
        })

        this.scrollContainer.on('pointerupoutside', () => {
            dragging = false
            this.scrollContainer.cursor = 'grab'
        })
    }

    destroy(options) {
        // 停止动画循环
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId)
            this.animationFrameId = null
        }
        
        // 移除窗口大小调整监听器
        if (this.resizeHandler) {
            window.removeEventListener('resize', this.resizeHandler)
            this.resizeHandler = null
        }
        
        // 清理卡片
        if (this.cards) {
            this.cards.forEach(card => {
                if (card && typeof card.destroy === 'function') {
                    card.destroy({ children: true })
                }
            })
            this.cards = []
        }
        
        // 移除滚动容器的事件监听器
        if (this.scrollContainer) {
            this.scrollContainer.removeAllListeners()
        }
        
        // 调用父类的销毁方法
        super.destroy(options)
    }

}
