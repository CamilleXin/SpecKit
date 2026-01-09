import { ref, watch, Ref } from 'vue'

export function useLocalStorage<T>(key: string, defaultValue: T): Ref<T> {
  const data = ref<T>(defaultValue) as Ref<T>

  // 从 localStorage 读取初始数据
  const storedValue = localStorage.getItem(key)
  if (storedValue) {
    try {
      data.value = JSON.parse(storedValue)
    } catch (e) {
      console.error('Failed to parse localStorage data:', e)
    }
  }

  // 监听数据变化并保存到 localStorage
  watch(
    data,
    (newValue) => {
      try {
        localStorage.setItem(key, JSON.stringify(newValue))
      } catch (error) {
        console.error('Failed to save to localStorage:', error)
      }
    },
    { deep: true }
  )

  return data
}
