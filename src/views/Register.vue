<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-header">
        <el-icon class="logo-icon"><ChatDotRound /></el-icon>
        <h1 class="title">创建账号</h1>
        <p class="subtitle">加入Symphony论坛，开始你的知识分享之旅</p>
      </div>
      
      <el-card class="register-card">
        <el-form
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          class="register-form"
          label-position="top"
        >
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="用户名" prop="username">
                <el-input
                  v-model="registerForm.username"
                  placeholder="请输入用户名"
                  prefix-icon="User"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="昵称" prop="nickname">
                <el-input
                  v-model="registerForm.nickname"
                  placeholder="请输入昵称"
                  prefix-icon="UserFilled"
                />
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="邮箱" prop="email">
                <el-input
                  v-model="registerForm.email"
                  type="email"
                  placeholder="请输入邮箱地址"
                  prefix-icon="Message"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="邀请码（选填）" prop="inviteCode">
                <el-input
                  v-model="registerForm.inviteCode"
                  placeholder="如有邀请码请填写"
                  prefix-icon="Ticket"
                >
                  <template #append>
                    <el-button @click="toggleInviteHint">
                      <el-icon><QuestionFilled /></el-icon>
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="密码" prop="password">
                <el-input
                  v-model="registerForm.password"
                  type="password"
                  placeholder="请输入密码"
                  prefix-icon="Lock"
                  show-password
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input
                  v-model="registerForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入密码"
                  prefix-icon="Lock"
                  show-password
                />
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item>
            <el-checkbox v-model="registerForm.agreed">
              我已阅读并同意
              <a href="#" class="agreement-link">《用户协议》</a>
              和
              <a href="#" class="agreement-link">《隐私政策》</a>
            </el-checkbox>
          </el-form-item>
          
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              class="register-btn"
              @click="handleRegister"
            >
              立即注册
            </el-button>
          </el-form-item>
          
          <div class="login-link">
            已有账号？
            <router-link to="/login">立即登录</router-link>
          </div>
        </el-form>
        
        <el-dialog
          v-model="showInviteHint"
          title="邀请码说明"
          width="400px"
        >
          <div class="invite-hint-content">
            <p>邀请码是社区为老用户邀请新用户而设立的机制。</p>
            <p>当前有效的测试邀请码：</p>
            <el-tag style="margin: 8px 8px 8px 0">SYMPHONY2024</el-tag>
            <el-tag style="margin: 8px 8px 8px 0">WELCOME123</el-tag>
            <el-tag style="margin: 8px 8px 8px 0">HELLO456</el-tag>
            <p style="margin-top: 16px; color: #909399; font-size: 12px">
              提示：即使没有邀请码也可以注册，邀请码仅用于获得额外奖励。
            </p>
          </div>
        </el-dialog>
      </el-card>
      
      <div class="register-footer">
        <p>© 2024 Symphony论坛. All rights reserved.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const registerFormRef = ref(null)
const showInviteHint = ref(false)

const registerForm = reactive({
  username: '',
  nickname: '',
  email: '',
  password: '',
  confirmPassword: '',
  inviteCode: '',
  agreed: false
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const validateAgreed = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请阅读并同意用户协议'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度为3-20个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度为2-20个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为6-20个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  agreed: [
    { validator: validateAgreed, trigger: 'change' }
  ]
}

const toggleInviteHint = () => {
  showInviteHint.value = !showInviteHint.value
}

const handleRegister = async () => {
  const valid = await registerFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  
  const result = await userStore.register({
    username: registerForm.username,
    nickname: registerForm.nickname,
    email: registerForm.email,
    password: registerForm.password,
    inviteCode: registerForm.inviteCode
  })
  
  loading.value = false
  
  if (result.success) {
    ElMessage.success('注册成功，请登录')
    router.push('/login')
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<style scoped lang="scss">
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.register-container {
  width: 100%;
  max-width: 640px;
}

.register-header {
  text-align: center;
  margin-bottom: 24px;
  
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

.register-card {
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

.register-form {
  padding: 8px 0;
  
  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #303133;
  }
  
  .register-btn {
    width: 100%;
    font-weight: 500;
  }
  
  .login-link {
    text-align: center;
    font-size: 14px;
    color: #606266;
    
    a {
      color: #409eff;
      text-decoration: none;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
}

.agreement-link {
  color: #409eff;
  text-decoration: none;
  
  &:hover {
    text-decoration: underline;
  }
}

.invite-hint-content {
  line-height: 1.8;
  
  p {
    margin: 8px 0;
    color: #606266;
  }
}

.register-footer {
  text-align: center;
  margin-top: 24px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
}
</style>
