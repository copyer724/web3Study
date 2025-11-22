import { useState, useEffect } from 'react'

export interface Todo {
  id: number
  text: string
  completed: boolean
  createdAt: number
}

const STORAGE_KEY = 'todo-list-cache'

const loadTodosFromCache = (): Todo[] => {
  try {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (cached) {
      return JSON.parse(cached)
    }
  } catch (error) {
    console.error('Failed to load todos from cache:', error)
  }
  return []
}

const saveTodosToCache = (todos: Todo[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch (error) {
    console.error('Failed to save todos to cache:', error)
  }
}

export const useTodoList = () => {
  const [todos, setTodos] = useState<Todo[]>(loadTodosFromCache)

  useEffect(() => {
    saveTodosToCache(todos)
  }, [todos])

  const addTask = (text: string) => {
    const newTodo: Todo = { 
      id: Date.now(), 
      text, 
      completed: false, 
      createdAt: Date.now() 
    }
    setTodos([newTodo, ...todos])
  }

  const editTask = (id: number, text: string) => {
    setTodos(todos.map(todo => todo.id === id ? { ...todo, text } : todo))
  }

  const toggleComplete = (id: number) => {
    setTodos(todos.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo))
  }

  const removeTask = (id: number) => {
    const newTodos = todos.filter(todo => todo.id !== id)
    setTodos(newTodos)
    return newTodos
  }

  const hasTask = (text: string) => {
    if(!text) return false
    return todos.some(todo => todo.text === text)
  }

  return {
    todos,
    addTask,
    editTask,
    toggleComplete,
    removeTask,
    hasTask
  }
}