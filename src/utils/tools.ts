/* constant */
import { SERVER_BASEURL } from '@/common/constant'
/* img */
import { imageStatic } from '@/common/static'

/* 提示信息 */
export const uniShowToast = (message: string) => {
  uni.showToast({ title: message, icon: 'none' })
}

/**
 * @function px2rpx
 * 1. 设计稿转换px为rpx
 */
export const px2rpx = (px: number) => {
  return (px / 390) * 750 + 'rpx'
}
export const getMonthDates = (year: number, month: number) => {
  // 定义一周的映射关系
  const weekObj = [
    { idx: 0, week: '周日' },
    { idx: 1, week: '周一' },
    { idx: 2, week: '周二' },
    { idx: 3, week: '周三' },
    { idx: 4, week: '周四' },
    { idx: 5, week: '周五' },
    { idx: 6, week: '周六' },
  ]

  // 获取指定月份的第一天
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  // 获取该月第一天是周几
  const firstDayOfWeek = firstDay.getDay()
  // 计算需要补充的空白天数
  const blankDays = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1
  // 调整日期到该月的第一个周日
  // const startOfMonth = new Date(firstDay)
  // startOfMonth.setDate(firstDay.getDate() - firstDayOfWeek)

  const result: IWeekDate[] = []

  // 复用一个 Date 对象
  // const dayOfMonth = new Date(startOfMonth)

  // 一个月最多 6 行 7 列
  for (let i = 0; i < blankDays; i++) {
    result.push({
      year,
      month: String(month).padStart(2, '0'),
      day: '',
      week: '',
      isEmpty: true,
    })
  }

  // 2. 添加当前月份的日期
  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month - 1, day)
    result.push({
      year,
      month: String(month).padStart(2, '0'),
      day: String(day).padStart(2, '0'),
      week: weekObj[date.getDay()].week,
      isEmpty: false,
    })
  }

  // 3. 补充剩余空白使总数为7的倍数
  const remaining = 7 - (result.length % 7)
  if (remaining < 7) {
    for (let i = 0; i < remaining; i++) {
      result.push({
        year,
        month: String(month).padStart(2, '0'),
        day: '',
        week: '',
        isEmpty: true,
      })
    }
  }

  return result
}

export interface IWeekDate {
  year: number
  month: string
  day: string
  week: string
  isEmpty?: boolean // 新增字段，标识是否为空白占位
}

/**
 * @function getWeekDates 获取本周所有日期
 * 1. 获取当前日期，调整到周一
 * 2. 返回本周的周日历
 */
export const getWeekDates = (date?: Date): IWeekDate[] => {
  // 定义一周的映射关系（周一到周日）
  const weekObj = [
    { idx: 1, week: '周一' },
    { idx: 2, week: '周二' },
    { idx: 3, week: '周三' },
    { idx: 4, week: '周四' },
    { idx: 5, week: '周五' },
    { idx: 6, week: '周六' },
    { idx: 0, week: '周日' },
  ]

  const currentDate = date || new Date()
  const currentDay = currentDate.getDay() // 0是周日，1是周一，...6是周六

  // 计算本周一的日期
  const monday = new Date(currentDate)
  monday.setDate(currentDate.getDate() - (currentDay === 0 ? 6 : currentDay - 1))

  const result: IWeekDate[] = []

  // 生成一周的日期（周一到周日）
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)

    result.push({
      year: day.getFullYear(),
      month: String(day.getMonth() + 1).padStart(2, '0'),
      day: String(day.getDate()).padStart(2, '0'),
      week: weekObj.find((w) => w.idx === day.getDay())?.week || '周日',
    })
  }

  return result
}

/* 蛇形命名转换成驼峰命名 */
export function convertSnakeToCamel(obj: any): any {
  if (typeof obj !== 'object' || obj === null) {
    return obj
  }

  if (Array.isArray(obj)) {
    return obj.map(convertSnakeToCamel)
  }

  return Object.keys(obj).reduce((acc, key) => {
    const camelKey = key.replace(/_([a-z])/g, (match, letter) => letter.toUpperCase())
    acc[camelKey] = convertSnakeToCamel(obj[key])
    return acc
  }, {} as any)
}

/* 获取服务器图片 */
export const getServerImg = (path: string) => {
  return path ? `${SERVER_BASEURL}/${path}` : imageStatic.homeLogo
}

/* 加载服务器图片出错 */
export const handleLoadImgError = (event) => {
  event.target.src = imageStatic.homeLogo
}

// 定义一个函数 isNullOrUndefined，用于判断传入的值是否为 null 或 undefined
export function isNullOrUndefined(value: any): boolean {
  return value === null || value === undefined
}
/**
 * 水印配置接口
 */
export interface WatermarkOptions {
  /** 要添加水印的图片路径 */
  imagePath: string
  /** 水印文本（支持多行） */
  texts?: string[]
  /** 水印位置配置 */
  position?: {
    x?: number
    y?: number
    width?: number
    height?: number
  }
  /** 水印样式 */
  style?: {
    backgroundColor?: string
    textColor?: string
    fontSize?: number
    fontFamily?: string
    padding?: number
    lineHeight?: number
  }
  /** 是否显示时间 */
  showTime?: boolean
  /** 是否显示地址 */
  showAddress?: boolean
  /** 自定义时间格式 */
  timeFormat?: string
  /** 自定义地址 */
  address?: string
  /** Canvas 宽度（默认 400） */
  canvasWidth?: number
  /** Canvas 高度（默认 300） */
  canvasHeight?: number
  /** Canvas ID（默认 watermarkCanvas） */
  canvasId?: string
}

/**
 * 水印结果接口
 */
export interface WatermarkResult {
  /** 带水印的图片临时路径 */
  tempFilePath: string
  /** 原始 Canvas 对象 */
  canvas: any
  /** 上下文 */
  ctx: any
}

/**
 * 绘制水印（微信小程序）
 * @param options 水印配置
 * @returns Promise<WatermarkResult>
 */
export function drawWatermark(options: WatermarkOptions): Promise<WatermarkResult> {
  return new Promise((resolve, reject) => {
    const {
      imagePath,
      texts = [],
      position = {},
      style = {},
      showTime = true,
      showAddress = false,
      timeFormat = 'YYYY-MM-DD HH:mm:ss',
      address = '',
      canvasWidth = 400,
      canvasHeight = 300,
      canvasId = 'watermarkCanvas',
    } = options

    // 默认配置
    const defaultPosition = { x: 0, y: 110, width: 400, height: 50 }
    const defaultStyle = {
      backgroundColor: 'rgba(255, 255, 255, 0.6)',
      textColor: '#000000',
      fontSize: 14,
      fontFamily: 'Arial',
      padding: 5,
      lineHeight: 20,
    }

    const finalPosition = { ...defaultPosition, ...position }
    const finalStyle = { ...defaultStyle, ...style }

    // 获取 Canvas
    const query = wx.createSelectorQuery()
    query
      .select(`#${canvasId}`)
      .fields({ node: true, size: true }, (res) => {
        if (!res) {
          reject(new Error('Canvas 未找到，请确保 Canvas 元素存在且 ID 正确'))
          return
        }

        const canvas = res.node
        const ctx = canvas.getContext('2d')

        // 设置 Canvas 尺寸
        canvas.width = canvasWidth
        canvas.height = canvasHeight

        // 加载图片
        const img = canvas.createImage()
        img.onload = () => {
          try {
            // 1. 绘制原始图片（铺满 Canvas）
            ctx.drawImage(img, 0, 0, canvasWidth, canvasHeight)

            // 2. 绘制水印背景
            const { x, y, width, height } = finalPosition
            ctx.save()
            ctx.fillStyle = finalStyle.backgroundColor || 'rgba(255, 255, 255, 0.6)'
            ctx.fillRect(x, y, width || canvasWidth, height || 50)

            // 3. 绘制水印文本
            const textLines: string[] = []

            // 添加时间
            if (showTime) {
              const now = new Date()
              const formattedTime = timeFormat
                .replace('YYYY', String(now.getFullYear()))
                .replace('MM', String(now.getMonth() + 1).padStart(2, '0'))
                .replace('DD', String(now.getDate()).padStart(2, '0'))
                .replace('HH', String(now.getHours()).padStart(2, '0'))
                .replace('mm', String(now.getMinutes()).padStart(2, '0'))
                .replace('ss', String(now.getSeconds()).padStart(2, '0'))
              textLines.push(formattedTime)
            }

            // 添加地址
            if (showAddress && address) {
              textLines.push(address)
            }

            // 添加自定义文本
            if (texts.length > 0) {
              textLines.push(...texts)
            }

            // 如果没有文本，添加默认文本
            if (textLines.length === 0) {
              textLines.push('签到照片')
            }

            // 绘制文本
            ctx.save()
            ctx.font = `${finalStyle.fontSize || 14}px ${finalStyle.fontFamily || 'Arial'}`
            ctx.fillStyle = finalStyle.textColor || '#000000'
            ctx.textBaseline = 'top'

            const padding = finalStyle.padding || 5
            const lineHeight = finalStyle.lineHeight || 20
            const startY = y + padding

            textLines.forEach((text, index) => {
              const textY = startY + index * lineHeight
              ctx.fillText(text, x + padding, textY)
            })

            ctx.restore()
            ctx.restore()

            // 4. 生成图片
            wx.canvasToTempFilePath({
              canvas,
              success: (result) => {
                resolve({
                  tempFilePath: result.tempFilePath,
                  canvas,
                  ctx,
                })
              },
              fail: (err) => {
                reject(new Error(`生成水印图片失败: ${err.errMsg}`))
              },
            })
          } catch (error) {
            reject(error)
          }
        }

        img.onerror = () => {
          reject(new Error('图片加载失败，请检查图片路径是否正确'))
        }

        img.src = imagePath
      })
      .exec()
  })
}

/**
 * 快速创建带水印的图片（简化版）
 * @param imagePath 图片路径
 * @param options 可选配置
 * @returns Promise<string> 带水印的图片临时路径
 */
export async function addWatermark(
  imagePath: string,
  options?: {
    address?: string
    customTexts?: string[]
    canvasWidth?: number
    canvasHeight?: number
    canvasId?: string
  },
): Promise<string> {
  const result = await drawWatermark({
    imagePath,
    showTime: true,
    showAddress: !!options?.address,
    address: options?.address || '',
    texts: options?.customTexts || [],
    canvasWidth: options?.canvasWidth || 400,
    canvasHeight: options?.canvasHeight || 300,
    canvasId: options?.canvasId || 'watermarkCanvas',
    timeFormat: 'YYYY-MM-DD HH:mm:ss',
  })
  return result.tempFilePath
}

/**
 * 处理拍照并添加水印
 * @param filePath 拍照的临时文件路径
 * @param address 地址信息
 * @param customTexts 自定义文本
 * @returns Promise<string> 带水印的图片路径
 */
export async function processPhotoWithWatermark(
  filePath: string,
  address?: string,
  customTexts?: string[],
): Promise<string> {
  try {
    const watermarkedPath = await addWatermark(filePath, {
      address: address || '未知位置',
      customTexts: customTexts || ['维保签到照片'],
      canvasWidth: 400,
      canvasHeight: 300,
    })
    return watermarkedPath
  } catch (error) {
    console.error('添加水印失败:', error)
    // 如果添加水印失败，返回原图
    return filePath
  }
}
