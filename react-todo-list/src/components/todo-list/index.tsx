import { useState } from 'react'
import { Pagination, message } from 'antd'
import { useTodoList, type Todo } from './useTodoList'
import { formatTime } from '../../utils'

const pageSize = 8

interface EditingState {
  id: number
  text: string
}

type InputType = 'add' | 'edit'

const TodoList = () => {
  const { todos, addTask, editTask, toggleComplete, removeTask, hasTask } = useTodoList()
  const [input, setInput] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [messageApi, contextHolder] = message.useMessage();
  const [editing, setEditing] = useState<EditingState | null>(null)

  const handleEdit = (todo: Todo) => {
    setEditing({ id: todo.id, text: todo.text })
  }

  const handleSave = (id: number) => {
    if (!editing) return
    const text = editing.text.trim()
    if (!text) {
      messageApi.error('任务内容不能为空')
      return
    }
    if (hasTask(text)) {
      messageApi.error('任务已存在')
      return
    }
    editTask(id, text)
    setEditing(null)
    messageApi.success('编辑成功')
  }

  const handleCancel = () => {
    setEditing(null)
  }

  const handleAdd = () => {
    const text = input.trim()
    if(hasTask(text)) {
      messageApi.error('任务已存在')
      return
    }
    addTask(text)
    setInput('')
    setCurrentPage(1) // 添加新任务后回到第一页
  }

  const handleToggle = (id: number) => {
    toggleComplete(id)
  }

  const handleDelete = (id: number) => {
    const newTodos = removeTask(id)
    // 如果当前页没有数据了，回到上一页
    const maxPage = Math.ceil(newTodos.length / pageSize)
    if (currentPage > maxPage && maxPage > 0) {
      setCurrentPage(maxPage)
    }
  }

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>, 
    type: InputType,
    id?: number
  ) => {
    if (e.key === 'Enter') {
      if (type === 'add') {
        handleAdd()
      } else if (type === 'edit' && id !== undefined) {
        handleSave(id)
      }
    } else if (e.key === 'Escape' && type === 'edit') {
      handleCancel()
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
      {contextHolder}
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        📝 Todo List
      </h1>
      
      {/* 输入区域 */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => handleKeyDown(e, 'add')}
          placeholder="添加新任务..."
          className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-gray-700 placeholder-gray-400"
        />
        <button
          onClick={handleAdd}
          className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all font-medium shadow-md hover:shadow-lg"
        >
          添加
        </button>
      </div>

      {/* 任务列表 */}
      {todos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg">还没有任务，开始添加吧！</p>
        </div>
      ) : (
        <>
          <ul className="space-y-2">
            {todos
              .slice((currentPage - 1) * pageSize, currentPage * pageSize)
              .map((todo) => (
                <li
                  key={todo.id}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-all ${
                    todo.completed
                      ? 'bg-gray-50 border-gray-200'
                      : 'bg-white border-gray-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggle(todo.id)}
                    disabled={editing?.id === todo.id}
                    className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <div className="flex-1 flex flex-col gap-1">
                    {editing?.id === todo.id ? (
                      <input
                        type="text"
                        value={editing.text}
                        onChange={(e) => setEditing({ ...editing, text: e.target.value })}
                        onKeyDown={(e) => handleKeyDown(e, 'edit', todo.id)}
                        autoFocus
                        className="px-2 py-1 border-2 border-indigo-500 rounded focus:outline-none focus:ring-2 focus:ring-indigo-200 text-gray-800"
                      />
                    ) : (
                      <span
                        className={`text-gray-700 ${
                          todo.completed
                            ? 'line-through text-gray-400'
                            : 'text-gray-800'
                        }`}
                      >
                        {todo.text}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {formatTime(todo.createdAt)}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {editing?.id === todo.id ? (
                      <>
                        <button
                          onClick={() => handleSave(todo.id)}
                          className="px-3 py-1.5 text-sm text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md transition-all font-medium"
                        >
                          保存
                        </button>
                        <button
                          onClick={handleCancel}
                          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-md transition-all font-medium"
                        >
                          取消
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(todo)}
                          className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-all font-medium"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(todo.id)}
                          className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-all font-medium"
                        >
                          删除
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}
          </ul>
          
          {/* 分页组件 */}
          {todos.length > pageSize && (
            <div className="mt-6 flex justify-center">
              <Pagination
                current={currentPage}
                total={todos.length}
                pageSize={pageSize}
                onChange={(page) => setCurrentPage(page)}
              />
            </div>
          )}
        </>
      )}

      {/* 统计信息 */}
      {todos.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200 flex justify-between text-sm text-gray-500">
          <span>总计: {todos.length} 个任务</span>
          <span>已完成: {todos.filter(t => t.completed).length} 个</span>
        </div>
      )}
    </div>
  )
}

export default TodoList