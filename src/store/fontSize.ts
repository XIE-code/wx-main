// store/fontSize.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'

export type FontSize = 'small' | 'medium' | 'large'

export const useFontSizeStore = defineStore('fontSize', () => {
  const currentSize = ref<FontSize>('medium')

  // 字体大小映射
  const fontSizeMap: Record<FontSize, number> = {
    small: 12,
    medium: 14,
    large: 16,
  }

  // 获取当前字体大小（px）
  const getCurrentSize = () => fontSizeMap[currentSize.value]

  // 设置字体大小
  const setFontSize = (size: FontSize) => {
    currentSize.value = size
    // 保存到本地存储
    uni.setStorageSync('fontSize', size)
    // 应用到根元素
    applyFontSize(size)
  }

  // 应用字体大小到根元素
  const applyFontSize = (size: FontSize) => {
    const baseSize = fontSizeMap[size]
    // 设置根元素的字体大小
    document.documentElement.style.fontSize = `${baseSize}px`
    // 或者使用 CSS 变量
    document.documentElement.style.setProperty('--font-size-base', `${baseSize}px`)
  }

  // 初始化加载存储的字体大小
  const initFontSize = () => {
    const saved = uni.getStorageSync('fontSize') as FontSize
    if (saved && fontSizeMap[saved]) {
      currentSize.value = saved
      applyFontSize(saved)
    } else {
      applyFontSize('medium')
    }
  }

  return {
    currentSize,
    getCurrentSize,
    setFontSize,
    initFontSize,
    fontSizeMap,
  }
})
