// stores/user.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const username = ref<string>('')
  const hasEnteredName = ref<boolean>(false)

  const setUsername = (name: string) => {
    username.value = name
    hasEnteredName.value = true
  }

  const clearUsername = () => {
    username.value = ''
    hasEnteredName.value = false
  }

  return {
    username,
    hasEnteredName,
    setUsername,
    clearUsername
  }
})
