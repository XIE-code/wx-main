/**
 * 轻量首字母转换：满足列表分组与排序使用
 */

const boundaries = [
  '阿', '芭', '擦', '搭', '蛾', '发', '噶', '哈', '击', '喀', '垃', '妈', '拿',
  '哦', '啪', '期', '然', '撒', '塌', '挖', '昔', '压', '匝',
]
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function getInitial(ch: string): string {
  const code = ch.charCodeAt(0)
  if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
    return ch[0].toUpperCase()
  }
  for (let i = boundaries.length - 1; i >= 0; i--) {
    if (ch.localeCompare(boundaries[i], 'zh-Hans-CN-u-co-pinyin') >= 0) {
      return letters[i]
    }
  }
  return '#'
}

export function makePy(str: string) {
  if (typeof str !== 'string') throw new Error('makePy 参数必须为字符串')
  const py = Array.from(str).map((ch) => getInitial(ch)).join('')
  // 与旧逻辑保持兼容：返回可 toString 的对象（数组）
  return [py]
}
