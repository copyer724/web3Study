// 模拟数据
export interface Article {
  id: string
  title: string
  content: string
  excerpt: string
  author: {
    name: string
    avatar: string
  }
  tags: string[]
  publishTime: string
  readCount: number
  likeCount: number
  commentCount: number
}

export interface Tag {
  name: string
  count: number
}

export interface Author {
  name: string
  avatar: string
  description: string
  followers: number
}

// 博主信息
const blogAuthor = {
  name: '个人博客',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=blog'
}

// 模拟文章数据（所有文章都是博主自己写的）
export const mockArticles: Article[] = [
  {
    id: '1',
    title: '深入理解 React Hooks：useState 和 useEffect 的最佳实践',
    content: '',
    excerpt: 'React Hooks 是 React 16.8 引入的新特性，它让我们可以在函数组件中使用状态和生命周期方法。本文将深入探讨 useState 和 useEffect 的使用技巧和最佳实践...',
    author: blogAuthor,
    tags: ['React', 'Hooks', '前端'],
    publishTime: '2024-01-15',
    readCount: 1234,
    likeCount: 89,
    commentCount: 23
  },
  {
    id: '2',
    title: 'Next.js 14 新特性解析：Server Components 和 App Router',
    content: '',
    excerpt: 'Next.js 14 带来了许多令人兴奋的新特性，其中最引人注目的是 Server Components 和 App Router。本文将详细介绍这些新特性的使用方法和优势...',
    author: blogAuthor,
    tags: ['Next.js', 'React', '全栈'],
    publishTime: '2024-01-14',
    readCount: 2345,
    likeCount: 156,
    commentCount: 45
  },
  {
    id: '3',
    title: 'TypeScript 高级类型：泛型、联合类型和条件类型详解',
    content: '',
    excerpt: 'TypeScript 的类型系统非常强大，泛型、联合类型和条件类型是其中最重要的高级特性。掌握这些特性可以让我们写出更加类型安全和灵活的代码...',
    author: blogAuthor,
    tags: ['TypeScript', '类型系统'],
    publishTime: '2024-01-13',
    readCount: 3456,
    likeCount: 234,
    commentCount: 67
  },
  {
    id: '4',
    title: 'Tailwind CSS 实战：构建现代化的响应式布局',
    content: '',
    excerpt: 'Tailwind CSS 是一个功能强大的实用优先的 CSS 框架。本文将介绍如何使用 Tailwind CSS 快速构建现代化的响应式布局，包括网格系统、响应式设计等...',
    author: blogAuthor,
    tags: ['Tailwind CSS', 'CSS', 'UI'],
    publishTime: '2024-01-12',
    readCount: 4567,
    likeCount: 312,
    commentCount: 89
  },
  {
    id: '5',
    title: 'Node.js 性能优化：从入门到精通',
    content: '',
    excerpt: 'Node.js 的性能优化是一个复杂的话题，涉及到事件循环、内存管理、异步编程等多个方面。本文将深入探讨 Node.js 性能优化的各种技巧和方法...',
    author: blogAuthor,
    tags: ['Node.js', '性能优化', '后端'],
    publishTime: '2024-01-11',
    readCount: 5678,
    likeCount: 445,
    commentCount: 123
  },
  {
    id: '6',
    title: 'Vue 3 Composition API 完全指南',
    content: '',
    excerpt: 'Vue 3 的 Composition API 为我们提供了更灵活的组织组件逻辑的方式。本文将详细介绍 Composition API 的使用方法，包括 setup、ref、reactive 等...',
    author: blogAuthor,
    tags: ['Vue', 'Composition API'],
    publishTime: '2024-01-10',
    readCount: 6789,
    likeCount: 567,
    commentCount: 156
  }
]

// 标签（统计每篇文章的标签）
export const hotTags: Tag[] = [
  { name: 'React', count: 2 },
  { name: 'Vue', count: 1 },
  { name: 'TypeScript', count: 1 },
  { name: 'Next.js', count: 1 },
  { name: 'Node.js', count: 1 },
  { name: '前端', count: 2 },
  { name: '后端', count: 1 },
  { name: '全栈', count: 1 },
  { name: 'Hooks', count: 1 },
  { name: 'CSS', count: 1 },
  { name: 'UI', count: 1 },
  { name: '性能优化', count: 1 },
  { name: '类型系统', count: 1 },
  { name: 'Composition API', count: 1 }
]

