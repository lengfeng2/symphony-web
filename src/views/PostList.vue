<template>
  <AppLayout>
    <div class="post-list-page">
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">{{ pageTitle }}</h2>
        </div>
        <div class="header-right">
          <el-radio-group v-model="sortType" size="small" @change="handleSortChange">
            <el-radio-button value="hot">热门</el-radio-button>
            <el-radio-button value="latest">最新</el-radio-button>
          </el-radio-group>
        </div>
      </div>
      
      <div class="type-tabs">
        <el-tabs v-model="activeType" @tab-click="handleTypeChange">
          <el-tab-pane label="全部" name="all" />
          <el-tab-pane label="问答" name="question">
            <template #label>
              <span><el-icon><QuestionFilled /></el-icon> 问答</span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="文章" name="article">
            <template #label>
              <span><el-icon><Reading /></el-icon> 文章</span>
            </template>
          </el-tab-pane>
          <el-tab-pane label="讨论" name="discussion">
            <template #label>
              <span><el-icon><ChatLineRound /></el-icon> 讨论</span>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <div class="post-list" v-loading="loading">
        <div
          v-for="post in posts"
          :key="post.id"
          class="post-item"
          @click="goToDetail(post.id)"
        >
          <div class="post-left">
            <el-avatar
              v-if="!post.isAnonymous"
              :src="post.user.avatar"
              :size="48"
              class="author-avatar"
            >
              <el-icon><User /></el-icon>
            </el-avatar>
            <el-avatar
              v-else
              :size="48"
              class="author-avatar anonymous"
            >
              <el-icon><UserFilled /></el-icon>
            </el-avatar>
          </div>
          
          <div class="post-center">
            <div class="post-header">
              <el-tag
                :type="getTagType(post.type)"
                size="small"
                effect="plain"
              >
                {{ post.typeName }}
              </el-tag>
              <h3 class="post-title">{{ post.title }}</h3>
              <el-tag
                v-if="post.isAnonymous"
                type="info"
                size="small"
                effect="plain"
              >
                匿名
              </el-tag>
            </div>
            
            <div class="post-tags">
              <el-tag
                v-for="tag in post.tags"
                :key="tag"
                size="small"
                effect="plain"
                class="tag-item"
              >
                {{ tag }}
              </el-tag>
            </div>
            
            <div class="post-meta">
              <span class="author-name">
                {{ post.isAnonymous ? '匿名用户' : post.user.nickname }}
              </span>
              <span class="post-time">{{ post.createdAt }}</span>
              <div class="post-stats">
                <span class="stat-item">
                  <el-icon><View /></el-icon>
                  {{ post.viewCount }}
                </span>
                <span class="stat-item" :class="{ liked: post.isLiked }">
                  <el-icon><ThumbUp /></el-icon>
                  {{ post.likeCount }}
                </span>
                <span class="stat-item">
                  <el-icon><ChatDotRound /></el-icon>
                  {{ post.commentCount }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="post-right">
            <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, post)">
              <el-button link>
                <el-icon><MoreFilled /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="follow">
                    <el-icon><Star /></el-icon>
                    {{ post.isFollowed ? '取消关注' : '关注帖子' }}
                  </el-dropdown-item>
                  <el-dropdown-item command="share">
                    <el-icon><Share /></el-icon>
                    分享
                  </el-dropdown-item>
                  <el-dropdown-item command="report">
                    <el-icon><Warning /></el-icon>
                    举报
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
        
        <el-empty v-if="posts.length === 0 && !loading" description="暂无帖子" />
        
        <div class="pagination-wrapper" v-if="total > 0">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="total"
            layout="prev, pager, next"
            @current-change="handlePageChange"
          />
        </div>
      </div>
      
      <el-dialog
        v-model="showReportDialog"
        title="举报帖子"
        width="400px"
      >
        <el-form :model="reportForm" label-position="top">
          <el-form-item label="举报原因">
            <el-select v-model="reportForm.reason" placeholder="请选择举报原因" style="width: 100%">
              <el-option label="广告垃圾" value="spam" />
              <el-option label="违规内容" value="violation" />
              <el-option label="侵权内容" value="infringement" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-form-item>
          <el-form-item label="详细描述">
            <el-input
              v-model="reportForm.description"
              type="textarea"
              :rows="3"
              placeholder="请详细描述举报原因（选填）"
            />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showReportDialog = false">取消</el-button>
          <el-button type="primary" @click="submitReport">提交举报</el-button>
        </template>
      </el-dialog>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { mockApi } from '@/api/mock'
import { ElMessage, ElMessageBox } from 'element-plus'
import AppLayout from '@/components/AppLayout.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

onMounted(() => {
  userStore.initUser()
})

const loading = ref(false)
const posts = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const activeType = ref('all')
const sortType = ref('hot')
const currentPost = ref(null)
const showReportDialog = ref(false)

const reportForm = ref({
  reason: '',
  description: ''
})

const pageTitle = computed(() => {
  if (route.query.keyword) {
    return `搜索: "${route.query.keyword}"`
  }
  if (route.query.tag) {
    return `标签: ${route.query.tag}`
  }
  return '全部帖子'
})

watch(() => route.query, () => {
  loadPosts()
}, { immediate: true })

const loadPosts = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      sort: sortType.value
    }
    
    if (activeType.value !== 'all') {
      params.type = activeType.value
    }
    
    if (route.query.type) {
      params.type = route.query.type
      activeType.value = route.query.type
    }
    
    if (route.query.keyword) {
      params.keyword = route.query.keyword
    }
    
    if (route.query.tag) {
      params.keyword = route.query.tag
    }
    
    const result = await mockApi.getPosts(params)
    posts.value = result.list
    total.value = result.total
  } catch (error) {
    ElMessage.error('加载帖子失败')
  } finally {
    loading.value = false
  }
}

const getTagType = (type) => {
  const types = {
    question: 'danger',
    article: 'success',
    discussion: 'warning'
  }
  return types[type] || 'info'
}

const goToDetail = (postId) => {
  router.push(`/posts/${postId}`)
}

const handleTypeChange = () => {
  currentPage.value = 1
  loadPosts()
}

const handleSortChange = () => {
  currentPage.value = 1
  loadPosts()
}

const handlePageChange = () => {
  loadPosts()
}

const handleCommand = async (command, post) => {
  currentPost.value = post
  
  switch (command) {
    case 'follow':
      try {
        const result = await mockApi.toggleFollow(post.id)
        post.isFollowed = result.isFollowed
        ElMessage.success(result.isFollowed ? '已关注' : '已取消关注')
      } catch (error) {
        ElMessage.error('操作失败')
      }
      break
    case 'share':
      try {
        await mockApi.sharePost(post.id)
        ElMessage.success('分享链接已复制到剪贴板')
      } catch (error) {
        ElMessage.error('操作失败')
      }
      break
    case 'report':
      showReportDialog.value = true
      break
  }
}

const submitReport = async () => {
  if (!reportForm.value.reason) {
    ElMessage.warning('请选择举报原因')
    return
  }
  
  try {
    await mockApi.reportPost({
      postId: currentPost.value.id,
      reason: reportForm.value.reason,
      description: reportForm.value.description
    })
    ElMessage.success('举报已提交，我们会尽快处理')
    showReportDialog.value = false
    reportForm.value = { reason: '', description: '' }
  } catch (error) {
    ElMessage.error('提交举报失败')
  }
}
</script>

<style scoped lang="scss">
.post-list-page {
  max-width: 900px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
  }
}

.type-tabs {
  background: #fff;
  border-radius: 4px;
  margin-bottom: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  
  :deep(.el-tabs__header) {
    margin: 0 16px;
  }
  
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
}

.post-list {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.post-item {
  display: flex;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:hover {
    background: #fafafa;
  }
}

.post-left {
  margin-right: 16px;
  flex-shrink: 0;
  
  .author-avatar {
    cursor: pointer;
    
    &.anonymous {
      background: #e4e7ed;
      color: #909399;
    }
  }
}

.post-center {
  flex: 1;
  min-width: 0;
}

.post-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  
  .post-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    
    &:hover {
      color: #409eff;
    }
  }
}

.post-tags {
  margin-bottom: 12px;
  
  .tag-item {
    margin-right: 8px;
    cursor: pointer;
  }
}

.post-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #909399;
  
  .author-name {
    color: #606266;
    font-weight: 500;
  }
  
  .post-stats {
    display: flex;
    gap: 16px;
    margin-left: auto;
    
    .stat-item {
      display: flex;
      align-items: center;
      gap: 4px;
      
      &.liked {
        color: #f56c6c;
      }
      
      .el-icon {
        font-size: 14px;
      }
    }
  }
}

.post-right {
  flex-shrink: 0;
  margin-left: 12px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding: 20px;
  border-top: 1px solid #f0f0f0;
}
</style>
