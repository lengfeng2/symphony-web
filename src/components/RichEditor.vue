<template>
  <div class="rich-editor">
    <div class="editor-toolbar">
      <el-tooltip content="粗体" placement="top">
        <el-button link @click="insertMarkdown('**', '**')">
          <el-icon><Bold /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="斜体" placement="top">
        <el-button link @click="insertMarkdown('*', '*')">
          <el-icon><Italic /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="删除线" placement="top">
        <el-button link @click="insertMarkdown('~~', '~~')">
          <el-icon><Strikethrough /></el-icon>
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="标题" placement="top">
        <el-dropdown trigger="click" @command="(cmd) => insertMarkdown(cmd + ' ', '')">
          <el-button link>
            <el-icon><Heading /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="#">H1</el-dropdown-item>
              <el-dropdown-item command="##">H2</el-dropdown-item>
              <el-dropdown-item command="###">H3</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-tooltip>
      <el-tooltip content="引用" placement="top">
        <el-button link @click="insertMarkdown('> ', '')">
          <el-icon><Quote /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="代码块" placement="top">
        <el-button link @click="insertMarkdown('\n```javascript\n', '\n```\n')">
          <el-icon><Code /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="行内代码" placement="top">
        <el-button link @click="insertMarkdown('`', '`')">
          <el-icon><DocumentCopy /></el-icon>
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="无序列表" placement="top">
        <el-button link @click="insertMarkdown('- ', '')">
          <el-icon><List /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="有序列表" placement="top">
        <el-button link @click="insertMarkdown('1. ', '')">
          <el-icon><Operation /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="任务列表" placement="top">
        <el-button link @click="insertMarkdown('- [ ] ', '')">
          <el-icon><CheckBox /></el-icon>
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="链接" placement="top">
        <el-button link @click="insertMarkdown('[链接文字](', ')')">
          <el-icon><Link /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="图片" placement="top">
        <el-button link @click="insertMarkdown('![图片描述](', ')')">
          <el-icon><Picture /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="表格" placement="top">
        <el-button link @click="insertTable">
          <el-icon><Grid /></el-icon>
        </el-button>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="表情" placement="top">
        <el-popover placement="bottom" trigger="click" :width="320">
          <template #reference>
            <el-button link>
              <el-icon><ChatDotRound /></el-icon>
            </el-button>
          </template>
          <div class="emoji-picker">
            <span
              v-for="emoji in emojiList"
              :key="emoji"
              class="emoji-item"
              @click="insertEmoji(emoji)"
            >
              {{ emoji }}
            </span>
          </div>
        </el-popover>
      </el-tooltip>
      <el-tooltip content="上传文件" placement="top">
        <el-upload
          :auto-upload="true"
          :show-file-list="false"
          :on-change="handleFileChange"
          :before-upload="beforeUpload"
          accept="image/*,.pdf,.doc,.docx"
        >
          <el-button link>
            <el-icon><Upload /></el-icon>
          </el-button>
        </el-upload>
      </el-tooltip>
      <el-divider direction="vertical" />
      <el-tooltip content="@提及用户" placement="top">
        <el-dropdown trigger="click" @command="insertMention">
          <el-button link>
            <el-icon><User /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item
                v-for="user in availableUsers"
                :key="user.id"
                :command="user"
              >
                <el-avatar :size="20" :src="user.avatar">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <span style="margin-left: 8px">{{ user.nickname }}</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-tooltip>
    </div>
    
    <div class="editor-body">
      <div class="editor-tabs">
        <el-tabs v-model="activeTab" type="card">
          <el-tab-pane label="编辑" name="edit">
            <el-input
              v-model="innerValue"
              type="textarea"
              :rows="12"
              :placeholder="placeholder"
              class="editor-textarea"
              ref="textareaRef"
              @input="handleInput"
            />
          </el-tab-pane>
          <el-tab-pane label="预览" name="preview">
            <div class="preview-content" v-html="renderedContent"></div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    
    <div class="editor-footer">
      <span class="word-count">字数: {{ innerValue.length }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { mockApi } from '@/api/mock'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: '请输入内容...'
  },
  withMentions: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['update:modelValue'])

const innerValue = ref(props.modelValue)
const activeTab = ref('edit')
const textareaRef = ref(null)
const availableUsers = ref([])

const emojiList = [
  '😊', '😂', '🤣', '😍', '🥰', '😘', '😜', '🤔', '😎', '🥳',
  '👍', '👎', '👏', '🙏', '💪', '🎉', '🔥', '❤️', '💯', '✨',
  '🚀', '💡', '🎯', '📌', '📝', '💬', '🔍', '⚡', '🌟', '🏆',
  '🐛', '🔧', '⚙️', '🛠️', '📚', '🎓', '💰', '🎨', '🎵', '🎬'
]

const renderedContent = computed(() => {
  const html = marked.parse(innerValue.value || '')
  return DOMPurify.sanitize(html)
})

watch(() => props.modelValue, (newVal) => {
  innerValue.value = newVal
})

watch(innerValue, (newVal) => {
  emit('update:modelValue', newVal)
})

onMounted(async () => {
  if (props.withMentions) {
    const users = await mockApi.getUsers()
    availableUsers.value = users
  }
})

const handleInput = () => {
  emit('update:modelValue', innerValue.value)
}

const insertMarkdown = (before, after) => {
  const textarea = textareaRef.value?.textarea
  if (!textarea) return
  
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = innerValue.value.substring(start, end)
  const newText = before + selectedText + after
  
  innerValue.value = innerValue.value.substring(0, start) + newText + innerValue.value.substring(end)
  
  setTimeout(() => {
    const newCursorPos = start + before.length + selectedText.length
    textarea.focus()
    textarea.setSelectionRange(newCursorPos, newCursorPos)
  }, 0)
}

const insertTable = () => {
  const table = `\n| 表头1 | 表头2 | 表头3 |\n| --- | --- | --- |\n| 内容1 | 内容2 | 内容3 |\n| 内容4 | 内容5 | 内容6 |\n`
  insertMarkdown(table, '')
}

const insertEmoji = (emoji) => {
  insertMarkdown(emoji, '')
}

const insertMention = (user) => {
  insertMarkdown(`@${user.nickname} `, '')
}

const handleFileChange = (file) => {
  if (file.raw.type.startsWith('image/')) {
    insertMarkdown(`![${file.name}](`, ')')
  } else {
    insertMarkdown(`[${file.name}](`, ')')
  }
}

const beforeUpload = (file) => {
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过 10MB!')
    return false
  }
  return true
}

defineExpose({
  getValue: () => innerValue.value,
  setValue: (value) => {
    innerValue.value = value
  },
  focus: () => {
    textareaRef.value?.textarea?.focus()
  }
})
</script>

<style scoped lang="scss">
.rich-editor {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
}

.editor-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  border-bottom: 1px solid #dcdfe6;
  background: #fafafa;
  flex-wrap: wrap;
  
  .el-divider--vertical {
    height: 20px;
    margin: 0 4px;
  }
  
  .el-button--text {
    padding: 4px 8px;
    
    .el-icon {
      font-size: 18px;
      color: #606266;
    }
    
    &:hover .el-icon {
      color: #409eff;
    }
  }
}

.emoji-picker {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  max-height: 200px;
  overflow-y: auto;
  
  .emoji-item {
    font-size: 20px;
    padding: 4px;
    cursor: pointer;
    text-align: center;
    border-radius: 4px;
    
    &:hover {
      background: #f0f0f0;
    }
  }
}

.editor-textarea {
  border: none;
  border-radius: 0;
  
  :deep(textarea) {
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 14px;
    line-height: 1.6;
    padding: 12px;
    resize: none;
  }
}

.preview-content {
  padding: 12px;
  min-height: 300px;
  line-height: 1.8;
  
  h1, h2, h3, h4, h5, h6 {
    margin: 16px 0 8px;
    font-weight: 600;
    color: #303133;
  }
  
  h1 { font-size: 24px; }
  h2 { font-size: 20px; }
  h3 { font-size: 18px; }
  
  p {
    margin: 8px 0;
    color: #606266;
  }
  
  blockquote {
    margin: 8px 0;
    padding: 8px 16px;
    background: #f5f7fa;
    border-left: 4px solid #409eff;
    color: #606266;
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
      color: #606266;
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

.editor-footer {
  padding: 8px 12px;
  border-top: 1px solid #dcdfe6;
  background: #fafafa;
  text-align: right;
  
  .word-count {
    font-size: 12px;
    color: #909399;
  }
}

:deep(.el-tabs--card > .el-tabs__header) {
  border-bottom: none;
  margin: 0;
}

:deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
  border: none;
  background: #fafafa;
  
  &.is-active {
    background: #fff;
    border-bottom: none;
  }
}
</style>
