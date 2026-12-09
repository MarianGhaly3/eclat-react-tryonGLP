import { useEffect, useState } from 'react'

/**
 * Like useState, but the value is saved in localStorage.
 * Falls back to plain memory if the browser blocks storage.
 */
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage is blocked: the value simply stays in memory */
    }
  }, [key, value])

  return [value, setValue]
}
