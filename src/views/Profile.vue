<template>
  <AppLayout>
    <div class="profile-page">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card class="info-card">
            <div class="user-info">
              <el-avatar :size="80" :src="userStore.userInfo?.avatar">
                <el-icon size="40"><User /></el-icon>
              </el-avatar>
              <h2 class="user-nickname">{{ userStore.userInfo?.nickname }}</h2>
              <p class="user-username">@{{ userStore.userInfo?.username }}</p>
              <p class="user-bio" v-if="userStore.userInfo?.bio">
                {{ userStore.userInfo?.bio }}
              </p>
              <p class="user-join-time">
                加入于 {{ userStore.userInfo?.createdAt }}
              </p>
            </div>
            
            <el-divider />
            
            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-value">12</span>
                <span class="stat-label">帖子</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">156</span>
                <span class="stat-label">获赞</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">89</span>
                <span class="stat-label">关注</span>
              </div>
            </div>
          </el-card>
          
          <el-card class="menu-card" style="margin-top: 20px">
            <el-menu
              :default-active="activeMenu"
              background-color="#fff"
              text-color="#333"
              active-text-color="#409eff"
            >
              <el-menu-item index="posts">
                <el-icon><Document /></el-icon>
                <span>我的帖子</span>
              </el-menu-item>
              <el-menu-item index="comments">
                <el-icon><ChatDotRound /></el-icon>
                <span>我的评论</span>
              </el-menu-item>
              <el-menu-item index="likes">
                <el-icon><ThumbUp /></el-icon>
                <span>我的点赞</span>
              </el-menu-item>
              <el-menu-item index="following">
                <el-icon><Star /></el-icon>
                <span>我的关注</span>
              </el-menu-item>
              <el-menu-item index="drafts">
                <el-icon><Edit /></el-icon>
                <span>草稿箱</span>
              </el-menu-item>
              <el-menu-item index="settings">
                <el-icon><Setting /></el-icon>
                <span>账号设置</span>
              </el-menu-item>
            </el-menu>
          </el-card>
        </el-col>
        
        <el-col :span="16">
          <el-card class="content-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">我的帖子</span>
                <el-button type="primary" size="small" @click="goCreatePost">
                  <el-icon><Edit /></el-icon>
                  发布新帖
                </el-button>
              </div>
            </template>
            
            <div class="post-list">
              <div
                v-for="post in userPosts"
                :key="post.id"
                class="post-item"
                @click="goToDetail(post.id)"
              >
                <div class="post-left">
                  <el-tag
                    :type="getTagType(post.type)"
                    size="small"
                    effect="plain"
                  >
                    {{ post.typeName }}
                  </el-tag>
                  <h3 class="post-title">{{ post.title }}</h3>
                </div>
                <div class="post-right">
                  <div class="post-time">{{ post.createdAt }}</div>
                  <div class="post-stats">
                    <span class="stat-item">
                      <el-icon><View /></el-icon>
                      {{ post.viewCount }}
                    </span>
                    <span class="stat-item">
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
              
              <el-empty v-if="userPosts.length === 0" description="暂无帖子" />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { mockApi } from '@/api/mock'
import AppLayout from '@/components/AppLayout.vue'

const router = useRouter()
const userStore = useUserStore()

onMounted(() => {
  userStore.initUser()
})

const activeMenu = ref('posts')
const userPosts = ref([])

const loadUserPosts = async () => {
  try {
    const result = await mockApi.getPosts()
    userPosts.value = result.list.slice(0, 3)
  } catch (error) {
    console.error('加载用户帖子失败', error)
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

const goCreatePost = () => {
  router.push('/posts/create')
}

const goToDetail = (postId) => {
  router.push(`/posts/${postId}`)
}

onMounted(() => {
  loadUserPosts()
})
</script>

<style scoped lang="scss">
.profile-page {
  max-width: 1200px;
}

.info-card,
.menu-card,
.content-card {
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.user-info {
  text-align: center;
  padding: 20px 0;
  
  .user-nickname {
    margin: 16px 0 4px;
    font-size: 20px;
    font-weight: 600;
    color: #303133;
  }
  
  .user-username {
    margin: 0 0 12px;
    font-size: 14px;
    color: #909399;
  }
  
  .user-bio {
    margin: 8px 0;
    font-size: 14px;
    color: #606266;
    line-height: 1.6;
  }
  
  .user-join-time {
    margin: 8px 0 0;
    font-size: 12px;
    color: #909399;
  }
}

.user-stats {
  display: flex;
  justify-content: space-around;
  
  .stat-item {
    text-align: center;
    
    .stat-value {
      display: block;
      font-size: 20px;
      font-weight: 600;
      color: #409eff;
    }
    
    .stat-label {
      display: block;
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }
  }
}

.menu-card {
  :deep(.el-menu) {
    border-right: none;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .card-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }
}

.post-list {
  .post-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;
    transition: background 0.2s;
    
    &:last-child {
      border-bottom: none;
    }
    
    &:hover {
      background: #fafafa;
      margin: 0 -16px;
      padding: 16px;
    }
  }
  
  .post-left {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 12px;
    
    .post-title {
      margin: 0;
      font-size: 15px;
      font-weight: 500;
      color: #303133;
      
      &:hover {
        color: #409eff;
      }
    }
  }
  
  .post-right {
    flex-shrink: 0;
    text-align: right;
    
    .post-time {
      font-size: 12px;
      color: #909399;
      margin-bottom: 4px;
    }
    
    .post-stats {
      display: flex;
      gap: 16px;
      
      .stat-item {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 12px;
        color: #909399;
      }
    }
  }
}
</style>
