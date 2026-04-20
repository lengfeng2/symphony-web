const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const mockUsers = [
  {
    id: 1,
    username: 'admin',
    password: '123456',
    email: 'admin@example.com',
    avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
    nickname: '管理员',
    bio: '这是一个测试用户',
    createdAt: '2024-01-01'
  },
  {
    id: 2,
    username: 'user1',
    password: '123456',
    email: 'user1@example.com',
    avatar: 'https://fuss10.elemecdn.com/e/5d/4a731a90594a4af544c0c25941171jpeg.jpeg',
    nickname: '技术爱好者',
    bio: '热爱编程，分享知识',
    createdAt: '2024-01-15'
  },
  {
    id: 3,
    username: 'user2',
    password: '123456',
    email: 'user2@example.com',
    avatar: 'https://fuss10.elemecdn.com/a/3f/3302e58f9a181d2509f3dc0fa68b0jpeg.jpeg',
    nickname: '设计师',
    bio: 'UI/UX设计爱好者',
    createdAt: '2024-02-01'
  }
]

const mockPosts = [
  {
    id: 1,
    userId: 2,
    user: mockUsers[1],
    type: 'question',
    typeName: '问答',
    title: 'Vue3中如何正确使用Pinia进行状态管理？',
    content: `## 问题描述\n\n我正在学习Vue3，想了解一下如何正确使用Pinia进行状态管理。有几个问题想请教大家：\n\n### 1. 如何创建一个Pinia Store？\n\n### 2. 如何在组件中使用Store？\n\n### 3. 有什么最佳实践吗？\n\n希望有经验的同学能够分享一下！`,
    tags: ['Vue3', 'Pinia', '状态管理', '前端'],
    isAnonymous: false,
    viewCount: 1256,
    likeCount: 89,
    commentCount: 23,
    shareCount: 15,
    isLiked: false,
    isFollowed: false,
    createdAt: '2024-04-15 10:30:00',
    updatedAt: '2024-04-15 10:30:00'
  },
  {
    id: 2,
    userId: 3,
    user: mockUsers[2],
    type: 'discussion',
    typeName: '讨论',
    title: '大家觉得AI辅助编程对开发者的影响是什么？',
    content: `## 话题背景\n\n最近AI辅助编程工具越来越普及，比如GitHub Copilot、Cursor、Trae等等。这些工具确实提高了开发效率，但也带来了一些讨论。\n\n### 我的看法\n\n1. **积极方面**：\n   - 提高开发效率，减少重复劳动\n   - 帮助学习新技术\n   - 辅助代码审查\n\n2. **担忧方面**：\n   - 过度依赖可能降低编程能力\n   - 代码质量和安全性问题\n   - 可能影响初级开发者的成长\n\n大家怎么看？欢迎分享你的观点！`,
    tags: ['AI', '编程工具', '职业发展', '技术趋势'],
    isAnonymous: false,
    viewCount: 2345,
    likeCount: 156,
    commentCount: 67,
    shareCount: 34,
    isLiked: false,
    isFollowed: false,
    createdAt: '2024-04-14 15:20:00',
    updatedAt: '2024-04-14 15:20:00'
  },
  {
    id: 3,
    userId: 1,
    user: mockUsers[0],
    type: 'article',
    typeName: '文章',
    title: '【深度】TypeScript高级类型技巧完全指南',
    content: `## 前言\n\nTypeScript的类型系统非常强大，掌握高级类型技巧可以让你的代码更加类型安全和可维护。本文将介绍一些实用的高级类型技巧。\n\n## 1. 条件类型\n\n条件类型的语法类似于三元表达式：\n\n\`\`\`typescript\ntype IsString<T> = T extends string ? true : false\n\`\`\`\n\n## 2. 映射类型\n\n映射类型可以基于旧类型创建新类型：\n\n\`\`\`typescript\ntype Readonly<T> = {\n  readonly [P in keyof T]: T[P]\n}\n\`\`\`\n\n## 3. 模板字面量类型\n\nTS 4.1引入的强大特性：\n\n\`\`\`typescript\ntype EventName<T extends string> = \`on\${Capitalize<T>}\`\n\`\`\`\n\n## 总结\n\n掌握这些高级类型技巧，你的TypeScript代码会更加健壮和专业！`,
    tags: ['TypeScript', '前端', '类型系统', '教程'],
    isAnonymous: false,
    viewCount: 3567,
    likeCount: 234,
    commentCount: 45,
    shareCount: 89,
    isLiked: false,
    isFollowed: false,
    createdAt: '2024-04-13 09:15:00',
    updatedAt: '2024-04-13 09:15:00'
  },
  {
    id: 4,
    userId: 2,
    user: mockUsers[1],
    type: 'question',
    typeName: '问答',
    title: '如何优化React应用的性能？有哪些常见的优化策略？',
    content: `## 问题\n\n最近在做一个大型React项目，发现页面有点卡顿，想请教一下大家有哪些常用的性能优化策略？\n\n### 具体场景\n\n- 列表渲染时的性能问题\n- 组件不必要的重渲染\n- 状态管理带来的性能问题\n\n希望大家能分享一些实际项目中的经验！`,
    tags: ['React', '性能优化', '前端'],
    isAnonymous: true,
    viewCount: 876,
    likeCount: 45,
    commentCount: 12,
    shareCount: 8,
    isLiked: false,
    isFollowed: false,
    createdAt: '2024-04-12 14:45:00',
    updatedAt: '2024-04-12 14:45:00'
  },
  {
    id: 5,
    userId: 3,
    user: mockUsers[2],
    type: 'discussion',
    typeName: '讨论',
    title: '2024年前端开发者应该学习哪些技术栈？',
    content: `## 话题\n\n新的一年开始了，想和大家讨论一下2024年前端开发者应该学习哪些技术？\n\n### 我认为的趋势\n\n1. **框架层面**：\n   - React 19的新特性\n   - Vue 3.4+的更新\n   - Next.js、Nuxt等SSR框架\n\n2. **工具链**：\n   - Vite的生态\n   - Biome替代ESLint+Prettier\n\n3. **新趋势**：\n   - AI辅助编程\n   - WebAssembly\n   - RSC（React Server Components）\n\n大家有什么补充或不同的看法吗？`,
    tags: ['前端', '技术趋势', '职业规划', '2024'],
    isAnonymous: false,
    viewCount: 1890,
    likeCount: 123,
    commentCount: 56,
    shareCount: 34,
    isLiked: false,
    isFollowed: false,
    createdAt: '2024-04-11 11:30:00',
    updatedAt: '2024-04-11 11:30:00'
  }
]

const mockComments = [
  {
    id: 1,
    postId: 1,
    userId: 3,
    user: mockUsers[2],
    content: `关于Pinia的使用，我来分享一下我的经验：\n\n### 创建Store\n\n\`\`\`javascript\nimport { defineStore } from 'pinia'\n\nexport const useCounterStore = defineStore('counter', {\n  state: () => ({ count: 0 }),\n  actions: {\n    increment() {\n      this.count++\n    }\n  }\n})\n\`\`\`\n\n### 在组件中使用\n\n\`\`\`javascript\nimport { useCounterStore } from '@/stores/counter'\n\nconst store = useCounterStore()\n\`\`\`\n\n希望对你有帮助！`,
    isAuthorOnly: false,
    isLiked: false,
    likeCount: 12,
    replyCount: 3,
    createdAt: '2024-04-15 11:00:00',
    replies: [
      {
        id: 101,
        parentId: 1,
        userId: 2,
        user: mockUsers[1],
        content: '感谢分享！那组合式API的写法呢？',
        isAuthorOnly: false,
        isLiked: false,
        likeCount: 2,
        replyCount: 0,
        createdAt: '2024-04-15 11:30:00',
        replies: []
      },
      {
        id: 102,
        parentId: 1,
        userId: 1,
        user: mockUsers[0],
        content: '@技术爱好者 组合式API的写法如下：\n\n\`\`\`javascript\nexport const useCounterStore = defineStore(\'counter\', () => {\n  const count = ref(0)\n  const increment = () => count.value++\n  return { count, increment }\n})\n\`\`\`',
        isAuthorOnly: false,
        isLiked: false,
        likeCount: 5,
        replyCount: 0,
        createdAt: '2024-04-15 12:00:00',
        replies: []
      }
    ]
  },
  {
    id: 2,
    postId: 1,
    userId: 1,
    user: mockUsers[0],
    content: `补充一些最佳实践：\n\n1. **合理划分Store**：按功能模块划分，不要把所有状态放一个store里\n2. **使用组合式API**：更灵活，类型推断更好\n3. **持久化存储**：对于需要持久化的数据，可以使用pinia-plugin-persistedstate\n4. **不要直接修改state**：尽量通过actions来修改，便于跟踪状态变化`,
    isAuthorOnly: false,
    isLiked: false,
    likeCount: 25,
    replyCount: 1,
    createdAt: '2024-04-15 13:00:00',
    replies: [
      {
        id: 201,
        parentId: 2,
        userId: 2,
        user: mockUsers[1],
        content: '非常实用！感谢管理员的分享 👍',
        isAuthorOnly: false,
        isLiked: false,
        likeCount: 1,
        replyCount: 0,
        createdAt: '2024-04-15 13:30:00',
        replies: []
      }
    ]
  }
]

const mockFollowings = []

const mockReports = []

export const mockApi = {
  login: async (username, password) => {
    await delay(500)
    const user = mockUsers.find(u => u.username === username && u.password === password)
    if (user) {
      const { password: _, ...userWithoutPassword } = user
      return {
        token: `mock_token_${user.id}`,
        user: userWithoutPassword
      }
    }
    throw new Error('用户名或密码错误')
  },

  register: async (userData) => {
    await delay(500)
    const { username, email, inviteCode } = userData
    
    if (mockUsers.find(u => u.username === username)) {
      throw new Error('用户名已存在')
    }
    
    if (mockUsers.find(u => u.email === email)) {
      throw new Error('邮箱已被注册')
    }
    
    const validInviteCodes = ['SYMPHONY2024', 'WELCOME123', 'HELLO456']
    if (inviteCode && !validInviteCodes.includes(inviteCode)) {
      throw new Error('邀请码无效')
    }
    
    const newUser = {
      id: mockUsers.length + 1,
      username,
      password: userData.password,
      email,
      avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
      nickname: username,
      bio: '',
      createdAt: new Date().toISOString().split('T')[0]
    }
    
    mockUsers.push(newUser)
    return { success: true }
  },

  getPosts: async (params = {}) => {
    await delay(300)
    let posts = [...mockPosts]
    
    if (params.type) {
      posts = posts.filter(p => p.type === params.type)
    }
    
    if (params.keyword) {
      const keyword = params.keyword.toLowerCase()
      posts = posts.filter(p => 
        p.title.toLowerCase().includes(keyword) ||
        p.content.toLowerCase().includes(keyword) ||
        p.tags.some(t => t.toLowerCase().includes(keyword))
      )
    }
    
    if (params.sort === 'hot') {
      posts.sort((a, b) => 
        (b.viewCount * 0.3 + b.likeCount * 0.5 + b.commentCount * 0.2) -
        (a.viewCount * 0.3 + a.likeCount * 0.5 + a.commentCount * 0.2)
      )
    } else if (params.sort === 'latest') {
      posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
    
    const page = params.page || 1
    const pageSize = params.pageSize || 10
    const start = (page - 1) * pageSize
    const end = start + pageSize
    
    return {
      list: posts.slice(start, end),
      total: posts.length,
      page,
      pageSize
    }
  },

  getPostById: async (id) => {
    await delay(200)
    const post = mockPosts.find(p => p.id === parseInt(id))
    if (!post) {
      throw new Error('帖子不存在')
    }
    post.viewCount++
    return post
  },

  createPost: async (postData) => {
    await delay(500)
    const newPost = {
      id: mockPosts.length + 1,
      userId: postData.userId,
      user: mockUsers.find(u => u.id === postData.userId),
      type: postData.type,
      typeName: postData.type === 'question' ? '问答' : postData.type === 'article' ? '文章' : '讨论',
      title: postData.title,
      content: postData.content,
      tags: postData.tags || [],
      isAnonymous: postData.isAnonymous || false,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      isLiked: false,
      isFollowed: false,
      createdAt: new Date().toLocaleString('zh-CN'),
      updatedAt: new Date().toLocaleString('zh-CN')
    }
    mockPosts.unshift(newPost)
    return newPost
  },

  toggleLike: async (postId) => {
    await delay(200)
    const post = mockPosts.find(p => p.id === parseInt(postId))
    if (post) {
      post.isLiked = !post.isLiked
      post.likeCount += post.isLiked ? 1 : -1
      return { isLiked: post.isLiked, likeCount: post.likeCount }
    }
    throw new Error('帖子不存在')
  },

  toggleFollow: async (postId) => {
    await delay(200)
    const post = mockPosts.find(p => p.id === parseInt(postId))
    if (post) {
      post.isFollowed = !post.isFollowed
      if (post.isFollowed) {
        mockFollowings.push({ postId, userId: 1 })
      } else {
        const index = mockFollowings.findIndex(f => f.postId === parseInt(postId))
        if (index > -1) mockFollowings.splice(index, 1)
      }
      return { isFollowed: post.isFollowed }
    }
    throw new Error('帖子不存在')
  },

  getComments: async (postId) => {
    await delay(300)
    return mockComments.filter(c => c.postId === parseInt(postId))
  },

  createComment: async (commentData) => {
    await delay(300)
    const newComment = {
      id: mockComments.length + 100,
      postId: commentData.postId,
      userId: commentData.userId,
      user: mockUsers.find(u => u.id === commentData.userId),
      content: commentData.content,
      isAuthorOnly: commentData.isAuthorOnly || false,
      isLiked: false,
      likeCount: 0,
      replyCount: 0,
      createdAt: new Date().toLocaleString('zh-CN'),
      replies: []
    }
    
    if (commentData.parentId) {
      const parentComment = mockComments.find(c => c.id === commentData.parentId)
      if (parentComment) {
        parentComment.replies.push({
          ...newComment,
          id: parentComment.replies.length + 1000
        })
        parentComment.replyCount++
      }
    } else {
      mockComments.unshift(newComment)
      const post = mockPosts.find(p => p.id === parseInt(commentData.postId))
      if (post) post.commentCount++
    }
    
    return newComment
  },

  reportPost: async (reportData) => {
    await delay(300)
    mockReports.push({
      id: mockReports.length + 1,
      ...reportData,
      createdAt: new Date().toLocaleString('zh-CN')
    })
    return { success: true }
  },

  sharePost: async (postId) => {
    await delay(200)
    const post = mockPosts.find(p => p.id === parseInt(postId))
    if (post) {
      post.shareCount++
      return { shareCount: post.shareCount }
    }
    throw new Error('帖子不存在')
  },

  getUsers: async () => {
    await delay(200)
    return mockUsers.map(u => {
      const { password: _, ...user } = u
      return user
    })
  }
}
