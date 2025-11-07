import * as PIXI from 'pixi.js'
import bookImg from '../../assets/book.png'
import currentImg from '../../assets/current.png'

export default class CourseCard extends PIXI.Container {
    constructor(app, course) {
        super()
        this.app = app
        this.course = course
        this._width = 260
        this._height = 400
        this.glowAnimationId = null
        this.glowSprite = null
        this.glowContainer = null
        this.glowGraphics = null
        this._build()
    }

    _build() {
        const w = this._width
        const h = this._height
        const imgHeight = this.course.height || 280
        const imgY = this.course.img ? 0 : 120

        // ✅ 圆角遮罩（只影响图片，不影响阴影）
        if (!this.course.img) {
            this._buildRightShadow(this, {
                x: 10,
                y: imgY,
                width: w,
                height: imgHeight,
                extend: 5,
                radiusRight: 30,
                color: 0xf2f2f4,
                alpha: 1
            })

        }

        // ✅ 图片
        const img = PIXI.Sprite.from(this.course.img || bookImg)
        img.width = w
        img.height = imgHeight
        img.y = imgY
        this.addChild(img)
        if (!this.course.img) {
            // 给图片加圆角 mask
            this._buildMask(img, {
                parent: this,
                x: 0,
                y: imgY,
                width: w,
                height: imgHeight,
                radiusLeft: 10,
                radiusRight: 30
            })

        }

        // ✅ 顶部 current 标签
        if (this.course.current) {
            const current = PIXI.Sprite.from(currentImg)
            current.width = 200
            current.height = 80
            current.x = (w - current.width) / 2   // 水平居中
            current.y = imgY - 100                     // 放在图片顶部，不影响图片位置
            this.addChild(current)
            // 图片左上方位置添加光晕
            this._addGlowGradient(this, 68, 27, 8, 18, 0.025)  // speed 越大越快




        }

        // ✅ 底部文字栏
        if (this.course.name) {
            const TITLE_HEIGHT = 50
            const titleBg = new PIXI.Graphics()
            titleBg.beginFill(0x000000, 0.5)
            titleBg.drawRect(0, imgY + imgHeight - TITLE_HEIGHT, w, TITLE_HEIGHT)
            titleBg.endFill()
            this.addChild(titleBg)

            const title = new PIXI.Text(this.course.name, {
                fontFamily: 'Arial',
                fontSize: 20,
                fill: 0xffffff,
            })
            title.x = 10
            title.y = imgY + imgHeight - TITLE_HEIGHT + (TITLE_HEIGHT - title.height) / 2
            this.addChild(title)
        }

        // ✅ 点击 / 拖动判断
        this.interactive = true
        this.cursor = 'pointer'
        let startX = 0, startY = 0, isDragging = false

        this.on('pointerdown', (e) => {
            const pos = e.data.global
            startX = pos.x
            startY = pos.y
            isDragging = false
        })

        this.on('pointermove', (e) => {
            if (e.data.buttons === 0) return
            const pos = e.data.global
            const dx = Math.abs(pos.x - startX)
            const dy = Math.abs(pos.y - startY)
            if (dx > 5 || dy > 5) isDragging = true
        })

        this.on('pointerup', () => {
            if (!isDragging) this.app.changeScene('courseDetail', this.course)
        })
    }
    /**
     * 通用圆角 mask 构建方法
     * @param {PIXI.Sprite|PIXI.Graphics} target - 需要裁剪的元素
     * @param {object} options
     *    parent: PIXI.Container, 添加 mask 的父容器
     *    x: number, 相对父容器的 x
     *    y: number, 相对父容器的 y
     *    width: number, 目标宽度
     *    height: number, 目标高度
     *    radiusLeft: number, 左侧上下圆角
     *    radiusRight: number, 右侧上下圆角
     * @returns {PIXI.Graphics} 返回 mask 对象
     */
    _buildMask(target, {
        parent,
        x = 0,
        y = 0,
        width,
        height,
        radiusLeft = 10,
        radiusRight = 30
        }) {
        const mask = new PIXI.Graphics()
        mask.beginFill(0xffffff)

        // 左上
        mask.moveTo(x, y + radiusLeft)
        mask.quadraticCurveTo(x, y, x + radiusLeft, y)
        // 右上
        mask.lineTo(x + width - radiusRight, y)
        mask.quadraticCurveTo(x + width, y, x + width, y + radiusRight)
        // 右下
        mask.lineTo(x + width, y + height - radiusRight)
        mask.quadraticCurveTo(x + width, y + height, x + width - radiusRight, y + height)
        // 左下
        mask.lineTo(x + radiusLeft, y + height)
        mask.quadraticCurveTo(x, y + height, x, y + height - radiusLeft)
        mask.closePath()
        mask.endFill()

        parent.addChild(mask)
        target.mask = mask
        return mask
    }

    /**
     * 构建右侧阴影
     * @param {PIXI.Container} parent - 父容器
     * @param {object} options
     *    x: 阴影起点 x，相对父容器
     *    y: 阴影起点 y
     *    width: 阴影宽度（图片宽度）
     *    height: 阴影高度
     *    extend: 阴影右侧延伸像素
     *    radiusRight: 阴影右侧圆角
     *    color: 阴影颜色
     *    alpha: 阴影透明度
     */
    _buildRightShadow(parent, { x, y, width, height, extend = 10, radiusRight = 30, color = 0xf2f2f4, alpha = 1 }) {
        const shadow = new PIXI.Graphics()
        shadow.beginFill(color, alpha)

        // 左上
        shadow.moveTo(x, y)
        // 右上
        shadow.lineTo(x + width, y)
        // 右侧圆角（arcTo）
        shadow.arcTo(x + width + extend, y, x + width + extend, y + radiusRight, radiusRight)
        // 右下
        shadow.lineTo(x + width + extend, y + height - radiusRight)
        // 右下圆角
        shadow.arcTo(x + width + extend, y + height, x + width, y + height, radiusRight)
        // 左下
        shadow.lineTo(x, y + height)
        // 闭合
        shadow.closePath()

        shadow.endFill()
        parent.addChild(shadow)

        return shadow
    }
/**
 * 添加循环渐变光晕（中间深边缘浅，带呼吸效果）
 * @param {PIXI.Container} parent - 父容器
 * @param {number} x - 光晕初始x
 * @param {number} y - 光晕初始y
 * @param {number} minRadius - 光晕最小半径
 * @param {number} maxRadius - 光晕最大半径
 * @param {number} speed - 动画速度，数值越大越快
 * @param {number} color - 光晕颜色，默认金色
 */
_addGlowGradient(parent, x, y, minRadius = 8, maxRadius = 18, speed = 0.02, color = 0xf6df82) {
    // 创建渐变光晕容器
    const glowContainer = new PIXI.Container()
    glowContainer.x = x
    glowContainer.y = y
    parent.addChild(glowContainer)

    // 使用Canvas创建径向渐变纹理
    const createGradientTexture = (radius) => {
        const size = Math.ceil(radius * 2.5) // 确保纹理足够大
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        
        const centerX = size / 2
        const centerY = size / 2
        
        // 创建径向渐变（从中心到边缘）
        const gradient = ctx.createRadialGradient(
            centerX, centerY, 0,           // 内圆（中心点，半径为0）
            centerX, centerY, radius       // 外圆（中心点，半径为radius）
        )
        
        // 提取颜色分量
        const r = (color >> 16) & 0xFF
        const g = (color >> 8) & 0xFF
        const b = color & 0xFF
        
        // 设置渐变：中心深色（不透明），边缘浅色（透明）
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.9)`)      // 中心：深色，不透明
        gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.5)`)   // 中间：中等透明度
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)       // 边缘：完全透明
        
        // 绘制渐变圆形
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
        ctx.fill()
        
        // 将Canvas转换为PixiJS纹理
        const texture = PIXI.Texture.from(canvas)
        return texture
    }

    // 初始半径
    let currentRadius = minRadius
    const initialTexture = createGradientTexture(currentRadius)
    this.glowSprite = new PIXI.Sprite(initialTexture)
    this.glowSprite.anchor.set(0.5)
    this.glowSprite.x = 0
    this.glowSprite.y = 0
    glowContainer.addChild(this.glowSprite)

    // 缩放动画循环（呼吸效果）
    let growing = true
    let scale = 1

    const animate = () => {
        if (this.glowAnimationId === null) return // 已停止
        
        // 更新半径
        if (growing) {
            scale += speed
            if (scale >= maxRadius / minRadius) {
                growing = false
            }
        } else {
            scale -= speed
            if (scale <= 1) {
                growing = true
            }
        }
        
        // 更新当前半径
        currentRadius = minRadius * scale
        
        // 创建新的渐变纹理
        const newTexture = createGradientTexture(currentRadius)
        
        // 更新精灵的纹理
        if (this.glowSprite.texture) {
            this.glowSprite.texture.destroy(true)
        }
        this.glowSprite.texture = newTexture
        
        this.glowAnimationId = requestAnimationFrame(animate)
    }
    
    // 保存引用以便清理
    this.glowContainer = glowContainer
    this.glowAnimationId = requestAnimationFrame(animate)

    return glowContainer
}

destroy(options) {
    // 停止光晕动画
    if (this.glowAnimationId !== null) {
        cancelAnimationFrame(this.glowAnimationId)
        this.glowAnimationId = null
    }
    
    // 清理光晕容器和图形
    if (this.glowContainer && this.glowContainer.parent) {
        this.glowContainer.parent.removeChild(this.glowContainer)
        if (typeof this.glowContainer.destroy === 'function') {
            this.glowContainer.destroy({ children: true })
        }
        this.glowContainer = null
    }
    
    if (this.glowGraphics && typeof this.glowGraphics.destroy === 'function') {
        this.glowGraphics.destroy()
        this.glowGraphics = null
    }
    
    // 兼容旧版本的光晕精灵清理
    if (this.glowSprite && this.glowSprite.parent) {
        this.glowSprite.parent.removeChild(this.glowSprite)
        if (typeof this.glowSprite.destroy === 'function') {
            this.glowSprite.destroy()
        }
        this.glowSprite = null
    }
    
    // 移除所有事件监听器
    this.removeAllListeners()
    
    // 调用父类的销毁方法
    super.destroy(options)
}


}
