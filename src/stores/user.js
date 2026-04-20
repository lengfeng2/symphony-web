import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { mockApi } from '@/api/mock'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref(null)
  const token = ref(localStorage.getItem('token') || '')

  const isLoggedIn = computed(() => !!token.value)
  const userInfo = computed(() => currentUser.value)

  async function login(username, password) {
    try {
      const response = await mockApi.login(username, password)
      token.value = response.token
      currentUser.value = response.user
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.user))
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  async function register(userData) {
    try {
      const response = await mockApi.register(userData)
      return { success: true, message: '注册成功' }
    } catch (error) {
      return { success: false, message: error.message }
    }
  }

  function logout() {
    token.value = ''
    currentUser.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function initUser() {
    const savedUser = localStorage.getItem('user')
    if (savedUser && token.value) {
      currentUser.value = JSON.parse(savedUser)
    }
  }

  return {
    currentUser,
    token,
    isLoggedIn,
    userInfo,
    login,
    register,
    logout,
    initUser
  }
})
