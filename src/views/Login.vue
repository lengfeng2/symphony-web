<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <el-icon class="logo-icon"><ChatDotRound /></el-icon>
        <h1 class="title">Symphony论坛</h1>
        <p class="subtitle">内容讨论与知识问答社区</p>
      </div>
      
      <el-card class="login-card">
        <el-tabs v-model="activeTab" type="card">
          <el-tab-pane label="账号登录" name="account">
            <el-form
              ref="loginFormRef"
              :model="loginForm"
              :rules="loginRules"
              class="login-form"
            >
              <el-form-item prop="username">
                <el-input
                  v-model="loginForm.username"
                  placeholder="请输入用户名"
                  prefix-icon="User"
                  size="large"
                />
              </el-form-item>
              <el-form-item prop="password">
                <el-input
                  v-model="loginForm.password"
                  type="password"
                  placeholder="请输入密码"
                  prefix-icon="Lock"
                  size="large"
                  show-password
                  @keyup.enter="handleLogin"
                />
              </el-form-item>
              <el-form-item>
                <el-checkbox v-model="loginForm.rememberMe">记住我</el-checkbox>
                <router-link to="/register" class="forgot-password">没有账号？立即注册</router-link>
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  :loading="loading"
                  class="login-btn"
                  @click="handleLogin"
                >
                  登录
                </el-button>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
        
        <el-divider>测试账号</el-divider>
        <div class="test-accounts">
          <p>管理员: admin / 123456</p>
          <p>普通用户: user1 / 123456</p>
          <p>普通用户: user2 / 123456</p>
        </div>
      </el-card>
      
      <div class="login-footer">
        <p>© 2024 Symphony论坛. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

onMounted(() => {
  userStore.initUser()
  if (userStore.isLoggedIn) {
    router.push('/posts')
  }
})

const activeTab = ref('account')
const loading = ref(false)
const loginFormRef = ref(null)

const loginForm = reactive({
  username: '',
  password: '',
  rememberMe: false
})

const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ]
}

const handleLogin = async () => {
  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  const result = await userStore.login(loginForm.username, loginForm.password)
  loading.value = false
  
  if (result.success) {
    ElMessage.success('登录成功')
    const redirect = route.query.redirect || '/posts'
    router.push(redirect)
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  width: 100%;
  max-width: 480px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
  
  .logo-icon {
    font-size: 48px;
    color: #fff;
  }
  
  .title {
    font-size: 28px;
    font-weight: 700;
    color: #fff;
    margin: 16px 0 8px;
  }
  
  .subtitle {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);
  }
}

.login-card {
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  
  :deep(.el-tabs__header) {
    margin: 0;
  }
  
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
  
  :deep(.el-tabs--card > .el-tabs__header) {
    border-bottom: none;
  }
  
  :deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
    border: none;
    background: #fafafa;
    font-size: 14px;
    font-weight: 500;
    
    &.is-active {
      background: #fff;
      border-bottom: none;
      color: #409eff;
    }
  }
}

.login-form {
  padding: 24px 0;
  
  :deep(.el-form-item) {
    margin-bottom: 20px;
  }
  
  .forgot-password {
    float: right;
    font-size: 14px;
    color: #409eff;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  .login-btn {
    width: 100%;
    font-weight: 500;
  }
}

.test-accounts {
  text-align: center;
  font-size: 12px;
  color: #909399;
  
  p {
    margin: 4px 0;
  }
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
</style>
