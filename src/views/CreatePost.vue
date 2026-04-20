<template>
  <AppLayout>
    <div class="create-post-page">
      <el-card class="create-post-card">
        <template #header>
          <div class="card-header">
            <h2 class="page-title">发布新帖</h2>
          </div>
        </template>
        
        <el-form
          ref="postFormRef"
          :model="postForm"
          :rules="postRules"
          label-position="top"
        >
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="帖子类型" prop="type">
                <el-select v-model="postForm.type" placeholder="请选择帖子类型" style="width: 100%">
                  <el-option label="问答" value="question">
                    <template #default>
                      <span><el-icon><QuestionFilled /></el-icon> 问答</span>
                    </template>
                  </el-option>
                  <el-option label="文章" value="article">
                    <template #default>
                      <span><el-icon><Reading /></el-icon> 文章</span>
                    </template>
                  </el-option>
                  <el-option label="讨论" value="discussion">
                    <template #default>
                      <span><el-icon><ChatLineRound /></el-icon> 讨论</span>
                    </template>
                  </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标签">
                <el-select
                  v-model="postForm.tags"
                  multiple
                  filterable
                  allow-create
                  default-first-option
                  placeholder="选择或输入标签"
                  style="width: 100%"
                >
                  <el-option
                    v-for="tag in hotTags"
                    :key="tag"
                    :label="tag"
                    :value="tag"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          
          <el-form-item label="标题" prop="title">
            <el-input
              v-model="postForm.title"
              placeholder="请输入帖子标题"
              size="large"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>
          
          <el-form-item label="正文" prop="content">
            <RichEditor
              v-model="postForm.content"
              placeholder="请输入帖子内容，支持Markdown格式..."
            />
          </el-form-item>
          
          <el-form-item>
            <div class="action-bar">
              <div class="options">
                <el-checkbox v-model="postForm.isAnonymous">
                  <el-icon><Hide /></el-icon>
                  匿名发布
                </el-checkbox>
                <el-tooltip content="匿名发布后，您的身份信息将不会显示" placement="top">
                  <el-icon class="hint-icon"><InfoFilled /></el-icon>
                </el-tooltip>
              </div>
              <div class="buttons">
                <el-button @click="saveDraft">保存草稿</el-button>
                <el-button type="primary" :loading="submitting" @click="submitPost">
                  发布帖子
                </el-button>
              </div>
            </div>
          </el-form-item>
        </el-form>
      </el-card>
      
      <el-dialog
        v-model="showSuccessDialog"
        title="发布成功"
        width="400px"
      >
        <div class="success-content">
          <el-icon class="success-icon"><CircleCheck /></el-icon>
          <p>您的帖子已成功发布！</p>
        </div>
        <template #footer>
          <el-button @click="showSuccessDialog = false">关闭</el-button>
          <el-button type="primary" @click="goToPosts">查看帖子列表</el-button>
        </template>
      </el-dialog>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { mockApi } from '@/api/mock'
import { ElMessage } from 'element-plus'
import AppLayout from '@/components/AppLayout.vue'
import RichEditor from '@/components/RichEditor.vue'

const router = useRouter()
const userStore = useUserStore()

onMounted(() => {
  userStore.initUser()
})

const postFormRef = ref(null)
const submitting = ref(false)
const showSuccessDialog = ref(false)

const hotTags = ['Vue3', 'React', 'TypeScript', '前端', '后端', 'AI', '性能优化', '技术趋势', '职业发展']

const postForm = reactive({
  type: '',
  title: '',
  content: '',
  tags: [],
  isAnonymous: false
})

const postRules = {
  type: [
    { required: true, message: '请选择帖子类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入帖子标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度为5-100个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入帖子内容', trigger: 'blur' },
    { min: 10, message: '内容长度不能少于10个字符', trigger: 'blur' }
  ]
}

const saveDraft = () => {
  const draft = {
    ...postForm,
    savedAt: new Date().toISOString()
  }
  localStorage.setItem('postDraft', JSON.stringify(draft))
  ElMessage.success('草稿已保存')
}

const loadDraft = () => {
  const draft = localStorage.getItem('postDraft')
  if (draft) {
    const parsed = JSON.parse(draft)
    Object.assign(postForm, parsed)
  }
}

const submitPost = async () => {
  const valid = await postFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  submitting.value = true
  
  try {
    await mockApi.createPost({
      userId: userStore.userInfo?.id || 1,
      type: postForm.type,
      title: postForm.title,
      content: postForm.content,
      tags: postForm.tags,
      isAnonymous: postForm.isAnonymous
    })
    
    submitting.value = false
    localStorage.removeItem('postDraft')
    showSuccessDialog.value = true
  } catch (error) {
    submitting.value = false
    ElMessage.error('发布失败，请重试')
  }
}

const goToPosts = () => {
  showSuccessDialog.value = false
  router.push('/posts')
}

onMounted(() => {
  loadDraft()
})
</script>

<style scoped lang="scss">
.create-post-page {
  max-width: 900px;
}

.create-post-card {
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .page-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }
  }
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  
  .options {
    display: flex;
    align-items: center;
    gap: 8px;
    
    .hint-icon {
      color: #909399;
      cursor: pointer;
    }
  }
  
  .buttons {
    display: flex;
    gap: 12px;
  }
}

.success-content {
  text-align: center;
  padding: 20px 0;
  
  .success-icon {
    font-size: 64px;
    color: #67c23a;
    margin-bottom: 16px;
  }
  
  p {
    font-size: 16px;
    color: #303133;
  }
}
</style>
