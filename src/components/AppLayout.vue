<template>
  <el-container class="app-container">
    <el-header class="app-header">
      <div class="header-left">
        <router-link to="/posts" class="logo">
          <el-icon class="logo-icon"><ChatDotRound /></el-icon>
          <span class="logo-text">Symphony论坛</span>
        </router-link>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索帖子、标签..."
          class="search-input"
          clearable
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
      <div class="header-right">
        <el-button type="primary" class="create-post-btn" @click="goCreatePost">
          <el-icon><Edit /></el-icon>
          发帖
        </el-button>
        <el-dropdown @command="handleCommand">
          <div class="user-info">
            <el-avatar :src="userStore.userInfo?.avatar" :size="32">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="user-nickname">{{ userStore.userInfo?.nickname }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                个人中心
              </el-dropdown-item>
              <el-dropdown-item command="myPosts">
                <el-icon><Document /></el-icon>
                我的帖子
              </el-dropdown-item>
              <el-dropdown-item command="following">
                <el-icon><Star /></el-icon>
                我的关注
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-container>
      <el-aside width="220px" class="app-aside">
        <el-menu
          :default-active="activeMenu"
          class="aside-menu"
          background-color="#fff"
          text-color="#333"
          active-text-color="#409eff"
          router
        >
          <el-menu-item index="/posts">
            <el-icon><House /></el-icon>
            <span>首页</span>
          </el-menu-item>
          <el-menu-item index="/posts?type=question">
            <el-icon><QuestionFilled /></el-icon>
            <span>问答</span>
          </el-menu-item>
          <el-menu-item index="/posts?type=article">
            <el-icon><Reading /></el-icon>
            <span>文章</span>
          </el-menu-item>
          <el-menu-item index="/posts?type=discussion">
            <el-icon><ChatLineRound /></el-icon>
            <span>讨论</span>
          </el-menu-item>
          <el-sub-menu index="hotTags">
            <template #title>
              <el-icon><PriceTag /></el-icon>
              <span>热门标签</span>
            </template>
            <el-menu-item
              v-for="tag in hotTags"
              :key="tag"
              :index="`/posts?tag=${tag}`"
            >
              {{ tag }}
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-aside>
      <el-main class="app-main">
        <slot></slot>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const searchKeyword = ref('')
const hotTags = ['Vue3', 'React', 'TypeScript', '前端', '后端', 'AI', '性能优化']

const activeMenu = computed(() => {
  const path = route.path
  const type = route.query.type
  const tag = route.query.tag
  
  if (tag) return `/posts?tag=${tag}`
  if (type) return `${path}?type=${type}`
  return path
})

const goCreatePost = () => {
  router.push('/posts/create')
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push(`/posts?keyword=${encodeURIComponent(searchKeyword.value)}`)
  }
}

const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'myPosts':
      router.push('/posts?my=1')
      break
    case 'following':
      router.push('/posts?following=1')
      break
    case 'logout':
      ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        userStore.logout()
        ElMessage.success('已退出登录')
        router.push('/login')
      }).catch(() => {})
      break
  }
}
</script>

<style scoped lang="scss">
.app-container {
  min-height: 100vh;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  color: #333;
  font-weight: 600;
  font-size: 18px;
}

.logo-icon {
  font-size: 24px;
  color: #409eff;
}

.search-input {
  width: 320px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.create-post-btn {
  font-weight: 500;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background 0.2s;
  
  &:hover {
    background: #f5f7fa;
  }
}

.user-nickname {
  font-size: 14px;
  color: #333;
}

.app-aside {
  background: #fff;
  border-right: 1px solid #e4e7ed;
}

.aside-menu {
  border-right: none;
  
  .el-menu-item,
  .el-sub-menu__title {
    height: 48px;
    line-height: 48px;
    font-size: 14px;
  }
  
  .el-menu-item.is-active {
    background: #ecf5ff;
  }
}

.app-main {
  background: #f5f7fa;
  padding: 20px;
}
</style>
