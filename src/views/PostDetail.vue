<template>
  <AppLayout>
    <div class="post-detail-page" v-loading="loading">
      <div class="post-content" v-if="post">
        <div class="post-header">
          <div class="post-left">
            <el-avatar
              v-if="!post.isAnonymous"
              :src="post.user.avatar"
              :size="56"
              class="author-avatar"
            >
              <el-icon><User /></el-icon>
            </el-avatar>
            <el-avatar
              v-else
              :size="56"
              class="author-avatar anonymous"
            >
              <el-icon><UserFilled /></el-icon>
            </el-avatar>
          </div>
          
          <div class="post-center">
            <div class="post-meta">
              <span class="author-name">
                {{ post.isAnonymous ? '匿名用户' : post.user.nickname }}
              </span>
              <span class="post-time">{{ post.createdAt }}</span>
              <el-tag
                :type="getTagType(post.type)"
                size="small"
                effect="plain"
              >
                {{ post.typeName }}
              </el-tag>
              <el-tag
                v-if="post.isAnonymous"
                type="info"
                size="small"
                effect="plain"
              >
                匿名
              </el-tag>
            </div>
            <div class="post-stats">
              <span class="stat-item">
                <el-icon><View /></el-icon>
                {{ post.viewCount }} 浏览
              </span>
              <span class="stat-item">
                <el-icon><ChatDotRound /></el-icon>
                {{ post.commentCount }} 评论
              </span>
            </div>
          </div>
        </div>
        
        <h1 class="post-title">{{ post.title }}</h1>
        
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
        
        <div class="post-body">
          <div class="markdown-content" v-html="renderedContent"></div>
        </div>
        
        <div class="post-actions">
          <div class="action-left">
            <el-button
              :type="post.isLiked ? 'danger' : 'default'"
              :icon="post.isLiked ? 'ThumbUpFilled' : 'ThumbUp'"
              @click="handleLike"
            >
              {{ post.likeCount }}
            </el-button>
            <el-button
              :type="post.isFollowed ? 'warning' : 'default'"
              :icon="post.isFollowed ? 'StarFilled' : 'Star'"
              @click="handleFollow"
            >
              {{ post.isFollowed ? '已关注' : '关注' }}
            </el-button>
          </div>
          <div class="action-right">
            <el-button icon="Share" @click="handleShare">分享</el-button>
            <el-dropdown trigger="click" @command="handleCommand">
              <el-button icon="MoreFilled" />
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="report">
                    <el-icon><Warning /></el-icon>
                    举报
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </div>
      
      <div class="comment-section">
        <div class="section-header">
          <h3 class="section-title">全部评论 ({{ comments.length }})</h3>
        </div>
        
        <div class="comment-input">
          <div class="input-header">
            <span class="input-title">发表评论</span>
            <div class="input-options">
              <el-checkbox v-model="commentForm.isAuthorOnly">仅楼主可见</el-checkbox>
            </div>
          </div>
          
          <RichEditor
            v-model="commentForm.content"
            placeholder="请输入评论内容..."
            :with-mentions="true"
          />
          
          <div class="input-footer">
            <span v-if="replyTo" class="reply-hint">
              正在回复 @{{ replyTo.user.nickname }}
              <el-button link type="primary" @click="cancelReply">取消回复</el-button>
            </span>
            <el-button
              type="primary"
              :loading="submitting"
              @click="submitComment"
            >
              发表评论
            </el-button>
          </div>
        </div>
        
        <div class="comment-list">
          <div
            v-for="comment in comments"
            :key="comment.id"
            class="comment-item"
          >
            <div class="comment-left">
              <el-avatar :src="comment.user.avatar" :size="40">
                <el-icon><User /></el-icon>
              </el-avatar>
            </div>
            
            <div class="comment-center">
              <div class="comment-header">
                <span class="comment-author">{{ comment.user.nickname }}</span>
                <span class="comment-time">{{ comment.createdAt }}</span>
                <el-tag
                  v-if="comment.isAuthorOnly"
                  type="warning"
                  size="small"
                  effect="plain"
                >
                  仅楼主可见
                </el-tag>
              </div>
              
              <div class="comment-body">
                <div class="markdown-content" v-html="renderCommentContent(comment.content)"></div>
              </div>
              
              <div class="comment-actions">
                <el-button
                  link
                  :type="comment.isLiked ? 'danger' : 'default'"
                  @click="toggleCommentLike(comment)"
                >
                  <el-icon :size="16"><ThumbUp /></el-icon>
                  {{ comment.likeCount }}
                </el-button>
                <el-button link @click="startReply(comment)">
                  <el-icon :size="16"><ChatDotRound /></el-icon>
                  回复
                </el-button>
              </div>
              
              <div class="reply-list" v-if="comment.replies && comment.replies.length > 0">
                <div
                  v-for="reply in comment.replies"
                  :key="reply.id"
                  class="reply-item"
                >
                  <el-avatar :src="reply.user.avatar" :size="32">
                    <el-icon><User /></el-icon>
                  </el-avatar>
                  <div class="reply-content">
                    <span class="reply-author">{{ reply.user.nickname }}</span>
                    <span class="reply-time">{{ reply.createdAt }}</span>
                    <div class="reply-text">{{ reply.content }}</div>
                    <div class="reply-actions">
                      <el-button
                        link
                        :type="reply.isLiked ? 'danger' : 'default'"
                        size="small"
                        @click="toggleCommentLike(reply)"
                      >
                        <el-icon :size="14"><ThumbUp /></el-icon>
                        {{ reply.likeCount }}
                      </el-button>
                      <el-button link size="small" @click="startReply(reply)">
                        回复
                      </el-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <el-empty v-if="comments.length === 0" description="暂无评论，快来发表第一条评论吧" />
        </div>
      </div>
      
      <el-dialog
        v-model="showReportDialog"
        title="举报"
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
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { mockApi } from '@/api/mock'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { ElMessage } from 'element-plus'
import AppLayout from '@/components/AppLayout.vue'
import RichEditor from '@/components/RichEditor.vue'

const route = useRoute()
const userStore = useUserStore()

onMounted(() => {
  userStore.initUser()
})

const loading = ref(false)
const post = ref(null)
const comments = ref([])
const submitting = ref(false)
const showReportDialog = ref(false)
const replyTo = ref(null)

const commentForm = ref({
  content: '',
  isAuthorOnly: false
})

const reportForm = ref({
  reason: '',
  description: ''
})

const renderedContent = computed(() => {
  if (!post.value) return ''
  const html = marked.parse(post.value.content || '')
  return DOMPurify.sanitize(html)
})

const renderCommentContent = (content) => {
  if (!content) return ''
  const html = marked.parse(content || '')
  return DOMPurify.sanitize(html)
}

const getTagType = (type) => {
  const types = {
    question: 'danger',
    article: 'success',
    discussion: 'warning'
  }
  return types[type] || 'info'
}

const loadPost = async () => {
  loading.value = true
  try {
    const postId = route.params.id
    post.value = await mockApi.getPostById(postId)
    comments.value = await mockApi.getComments(postId)
  } catch (error) {
    ElMessage.error('加载帖子失败')
  } finally {
    loading.value = false
  }
}

const handleLike = async () => {
  try {
    const result = await mockApi.toggleLike(post.value.id)
    post.value.isLiked = result.isLiked
    post.value.likeCount = result.likeCount
    ElMessage.success(result.isLiked ? '已点赞' : '已取消点赞')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleFollow = async () => {
  try {
    const result = await mockApi.toggleFollow(post.value.id)
    post.value.isFollowed = result.isFollowed
    ElMessage.success(result.isFollowed ? '已关注' : '已取消关注')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleShare = async () => {
  try {
    await mockApi.sharePost(post.value.id)
    ElMessage.success('分享链接已复制到剪贴板')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleCommand = (command) => {
  if (command === 'report') {
    showReportDialog.value = true
  }
}

const submitReport = async () => {
  if (!reportForm.value.reason) {
    ElMessage.warning('请选择举报原因')
    return
  }
  
  try {
    await mockApi.reportPost({
      postId: post.value.id,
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

const toggleCommentLike = (comment) => {
  comment.isLiked = !comment.isLiked
  comment.likeCount += comment.isLiked ? 1 : -1
}

const startReply = (comment) => {
  replyTo.value = comment
  commentForm.value.content = `@${comment.user.nickname} `
}

const cancelReply = () => {
  replyTo.value = null
  commentForm.value.content = ''
}

const submitComment = async () => {
  if (!commentForm.value.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  
  submitting.value = true
  
  try {
    const commentData = {
      postId: post.value.id,
      userId: userStore.userInfo?.id || 1,
      content: commentForm.value.content,
      isAuthorOnly: commentForm.value.isAuthorOnly
    }
    
    if (replyTo.value) {
      commentData.parentId = replyTo.value.id
    }
    
    const newComment = await mockApi.createComment(commentData)
    
    if (replyTo.value) {
      const parentComment = comments.value.find(c => c.id === replyTo.value.id)
      if (parentComment) {
        parentComment.replies = parentComment.replies || []
        parentComment.replies.push(newComment)
        parentComment.replyCount++
      }
    } else {
      comments.value.unshift(newComment)
      post.value.commentCount++
    }
    
    commentForm.value = {
      content: '',
      isAuthorOnly: false
    }
    replyTo.value = null
    
    ElMessage.success('评论发表成功')
  } catch (error) {
    ElMessage.error('发表评论失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadPost()
})
</script>

<style scoped lang="scss">
.post-detail-page {
  max-width: 900px;
}

.post-content {
  background: #fff;
  border-radius: 4px;
  padding: 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.post-header {
  display: flex;
  margin-bottom: 20px;
}

.post-left {
  margin-right: 16px;
}

.author-avatar {
  &.anonymous {
    background: #e4e7ed;
    color: #909399;
  }
}

.post-center {
  flex: 1;
  
  .post-meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
    
    .author-name {
      font-size: 16px;
      font-weight: 600;
      color: #303133;
    }
    
    .post-time {
      font-size: 14px;
      color: #909399;
    }
  }
  
  .post-stats {
    display: flex;
    gap: 16px;
    font-size: 13px;
    color: #909399;
    
    .stat-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }
}

.post-title {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 16px;
  line-height: 1.4;
}

.post-tags {
  margin-bottom: 20px;
  
  .tag-item {
    margin-right: 8px;
  }
}

.post-body {
  margin-bottom: 24px;
}

.post-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  
  .action-left,
  .action-right {
    display: flex;
    gap: 12px;
  }
}

.comment-section {
  background: #fff;
  border-radius: 4px;
  padding: 24px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.section-header {
  margin-bottom: 20px;
  
  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0;
  }
}

.comment-input {
  margin-bottom: 32px;
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
  
  .input-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    
    .input-title {
      font-weight: 600;
      color: #303133;
    }
  }
  
  .input-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    
    .reply-hint {
      font-size: 14px;
      color: #606266;
    }
  }
}

.comment-list {
  .comment-item {
    display: flex;
    padding: 20px 0;
    border-bottom: 1px solid #f0f0f0;
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .comment-left {
    margin-right: 12px;
    flex-shrink: 0;
  }
  
  .comment-center {
    flex: 1;
    min-width: 0;
  }
  
  .comment-header {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 8px;
    
    .comment-author {
      font-weight: 600;
      color: #303133;
    }
    
    .comment-time {
      font-size: 13px;
      color: #909399;
    }
  }
  
  .comment-body {
    margin-bottom: 12px;
    line-height: 1.8;
    color: #606266;
  }
  
  .comment-actions {
    display: flex;
    gap: 16px;
  }
}

.reply-list {
  margin-top: 16px;
  padding-left: 16px;
  border-left: 2px solid #e4e7ed;
  
  .reply-item {
    display: flex;
    margin-bottom: 16px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .el-avatar {
      margin-right: 12px;
      flex-shrink: 0;
    }
    
    .reply-content {
      flex: 1;
      
      .reply-author {
        font-weight: 600;
        color: #303133;
        margin-right: 8px;
      }
      
      .reply-time {
        font-size: 12px;
        color: #909399;
      }
      
      .reply-text {
        margin: 8px 0;
        color: #606266;
        line-height: 1.6;
      }
      
      .reply-actions {
        display: flex;
        gap: 12px;
      }
    }
  }
}

.markdown-content {
  line-height: 1.8;
  color: #606266;
  
  h1, h2, h3, h4, h5, h6 {
    margin: 16px 0 8px;
    font-weight: 600;
    color: #303133;
  }
  
  h1 { font-size: 20px; }
  h2 { font-size: 18px; }
  h3 { font-size: 16px; }
  
  p {
    margin: 8px 0;
  }
  
  blockquote {
    margin: 8px 0;
    padding: 8px 16px;
    background: #f5f7fa;
    border-left: 4px solid #409eff;
  }
  
  code {
    padding: 2px 6px;
    background: #f5f7fa;
    border-radius: 4px;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 13px;
    color: #e96900;
  }
  
  pre {
    margin: 8px 0;
    padding: 12px;
    background: #282c34;
    border-radius: 4px;
    overflow-x: auto;
    
    code {
      background: none;
      color: #abb2bf;
    }
  }
  
  ul, ol {
    margin: 8px 0;
    padding-left: 24px;
    
    li {
      margin: 4px 0;
    }
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0;
    
    th, td {
      padding: 8px 12px;
      border: 1px solid #dcdfe6;
      text-align: left;
    }
    
    th {
      background: #f5f7fa;
      font-weight: 600;
    }
  }
  
  a {
    color: #409eff;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  img {
    max-width: 100%;
    border-radius: 4px;
  }
}
</style>
