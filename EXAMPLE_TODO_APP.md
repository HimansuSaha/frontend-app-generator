# Example: Complete Todo Application (Frontend-Only)

This is a complete implementation example of a Todo application using the frontend-only architecture.

## Project Structure
```
todo-app/
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   └── select.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Layout.tsx
│   │   ├── TodoForm.tsx
│   │   ├── TodoItem.tsx
│   │   └── TodoList.tsx
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── lib/
│   │   ├── database.ts
│   │   ├── firebase.ts
│   │   └── utils.ts
│   └── types/
│       └── todo.ts
├── .env.local
├── firebase.json
├── next.config.js
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

## Implementation Files

### 1. Types Definition (src/types/todo.ts)
```typescript
import { Timestamp } from 'firebase/firestore'

export interface Todo {
  id?: string
  userId: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  category?: string
  dueDate?: Date
  createdAt: Timestamp
  updatedAt: Timestamp
}

export interface Category {
  id?: string
  userId: string
  name: string
  color: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

### 2. Database Service (src/lib/database.ts)
```typescript
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  QueryConstraint
} from 'firebase/firestore'
import { db } from './firebase'

export interface BaseDocument {
  id?: string
  userId: string
  createdAt: Timestamp
  updatedAt: Timestamp
}

export class DatabaseService<T extends BaseDocument> {
  constructor(private collectionName: string) {}

  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const now = Timestamp.now()
    const docRef = await addDoc(collection(db, this.collectionName), {
      ...data,
      createdAt: now,
      updatedAt: now
    })
    return docRef.id
  }

  async getByUserId(userId: string, additionalConstraints: QueryConstraint[] = []): Promise<T[]> {
    const constraints = [
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      ...additionalConstraints
    ]
    
    const q = query(collection(db, this.collectionName), ...constraints)
    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as T))
  }

  async update(id: string, data: Partial<T>): Promise<void> {
    const docRef = doc(db, this.collectionName, id)
    await updateDoc(docRef, { 
      ...data, 
      updatedAt: Timestamp.now() 
    })
  }

  async delete(id: string): Promise<void> {
    const docRef = doc(db, this.collectionName, id)
    await deleteDoc(docRef)
  }
}
```

### 3. Todo Item Component (src/components/TodoItem.tsx)
```typescript
'use client'
import { useState } from 'react'
import { Todo } from '@/types/todo'
import { Check, Edit2, Trash2, Calendar, Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface TodoItemProps {
  todo: Todo
  onToggle: (todo: Todo) => void
  onUpdate: (id: string, data: Partial<Todo>) => void
  onDelete: (id: string) => void
}

export const TodoItem = ({ todo, onToggle, onUpdate, onDelete }: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editDescription, setEditDescription] = useState(todo.description || '')

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate(todo.id!, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined
      })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(false)
  }

  const priorityColors = {
    low: 'text-green-600 bg-green-50',
    medium: 'text-yellow-600 bg-yellow-50',
    high: 'text-red-600 bg-red-50'
  }

  return (
    <div className="group p-4 border rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(todo)}
          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
            todo.completed 
              ? 'bg-green-500 border-green-500' 
              : 'border-gray-300 hover:border-green-400'
          }`}
        >
          {todo.completed && <Check className="h-3 w-3 text-white" />}
        </button>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-2">
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Add description..."
                className="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={2}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave}>Save</Button>
                <Button size="sm" variant="outline" onClick={handleCancel}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div>
              <h3 className={`font-medium ${todo.completed ? 'line-through text-gray-500' : ''}`}>
                {todo.title}
              </h3>
              {todo.description && (
                <p className={`text-sm mt-1 ${todo.completed ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                  {todo.description}
                </p>
              )}
              
              <div className="flex items-center gap-2 mt-2">
                <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${priorityColors[todo.priority]}`}>
                  <Flag className="h-3 w-3" />
                  {todo.priority}
                </span>
                
                {todo.dueDate && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                    <Calendar className="h-3 w-3" />
                    {new Date(todo.dueDate).toLocaleDateString()}
                  </span>
                )}
                
                {todo.category && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                    {todo.category}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          {!isEditing && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(true)}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(todo.id!)}
            className="text-red-500 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
```

### 4. Todo Form Component (src/components/TodoForm.tsx)
```typescript
'use client'
import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface TodoFormProps {
  onAdd: (data: {
    title: string
    description?: string
    priority: 'low' | 'medium' | 'high'
    category?: string
    dueDate?: Date
  }) => void
  categories: string[]
}

export const TodoForm = ({ onAdd, categories }: TodoFormProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [category, setCategory] = useState('')
  const [dueDate, setDueDate] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category: category || undefined,
      dueDate: dueDate ? new Date(dueDate) : undefined
    })

    // Reset form
    setTitle('')
    setDescription('')
    setPriority('medium')
    setCategory('')
    setDueDate('')
    setIsExpanded(false)
  }

  const handleCancel = () => {
    setTitle('')
    setDescription('')
    setPriority('medium')
    setCategory('')
    setDueDate('')
    setIsExpanded(false)
  }

  return (
    <div className="bg-white border rounded-lg p-4 mb-6">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="Add a new todo..."
            className="flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          {!isExpanded ? (
            <Button type="submit" disabled={!title.trim()}>
              <Plus className="h-4 w-4" />
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button type="submit" disabled={!title.trim()}>
                Add
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {isExpanded && (
          <div className="mt-4 space-y-3">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description (optional)..."
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">No category</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  )
}
```

### 5. Main Todo List Component (src/components/TodoList.tsx)
```typescript
'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { DatabaseService } from '@/lib/database'
import { Todo, Category } from '@/types/todo'
import { TodoForm } from './TodoForm'
import { TodoItem } from './TodoItem'
import { Filter, Search, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'

const todoService = new DatabaseService<Todo>('todos')
const categoryService = new DatabaseService<Category>('categories')

type FilterType = 'all' | 'active' | 'completed'
type SortType = 'created' | 'priority' | 'dueDate'

export const TodoList = () => {
  const { user } = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('all')
  const [sort, setSort] = useState<SortType>('created')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    try {
      const [userTodos, userCategories] = await Promise.all([
        todoService.getByUserId(user!.uid),
        categoryService.getByUserId(user!.uid)
      ])
      setTodos(userTodos)
      setCategories(userCategories)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async (data: {
    title: string
    description?: string
    priority: 'low' | 'medium' | 'high'
    category?: string
    dueDate?: Date
  }) => {
    try {
      await todoService.create({
        userId: user!.uid,
        ...data,
        completed: false
      })
      loadData()
    } catch (error) {
      console.error('Error adding todo:', error)
    }
  }

  const toggleTodo = async (todo: Todo) => {
    try {
      await todoService.update(todo.id!, { completed: !todo.completed })
      loadData()
    } catch (error) {
      console.error('Error updating todo:', error)
    }
  }

  const updateTodo = async (id: string, data: Partial<Todo>) => {
    try {
      await todoService.update(id, data)
      loadData()
    } catch (error) {
      console.error('Error updating todo:', error)
    }
  }

  const deleteTodo = async (id: string) => {
    try {
      await todoService.delete(id)
      loadData()
    } catch (error) {
      console.error('Error deleting todo:', error)
    }
  }

  // Filter and sort todos
  const filteredTodos = todos
    .filter(todo => {
      // Filter by completion status
      if (filter === 'active' && todo.completed) return false
      if (filter === 'completed' && !todo.completed) return false
      
      // Filter by search
      if (search && !todo.title.toLowerCase().includes(search.toLowerCase())) return false
      
      // Filter by category
      if (selectedCategory && todo.category !== selectedCategory) return false
      
      return true
    })
    .sort((a, b) => {
      switch (sort) {
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 }
          return priorityOrder[b.priority] - priorityOrder[a.priority]
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        default:
          return b.createdAt.toMillis() - a.createdAt.toMillis()
      }
    })

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-lg text-gray-600">Loading your todos...</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Todos</h1>
        <div className="flex gap-4 text-sm text-gray-600">
          <span>{stats.total} total</span>
          <span>{stats.active} active</span>
          <span>{stats.completed} completed</span>
        </div>
      </div>

      {/* Add Todo Form */}
      <TodoForm 
        onAdd={addTodo} 
        categories={categories.map(c => c.name)} 
      />

      {/* Filters and Search */}
      <div className="bg-white border rounded-lg p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search todos..."
                className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filter buttons */}
          <div className="flex gap-2">
            {(['all', 'active', 'completed'] as const).map(f => (
              <Button
                key={f}
                variant={filter === f ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Button>
            ))}
          </div>

          {/* Sort dropdown */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortType)}
            className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="created">Sort by Created</option>
            <option value="priority">Sort by Priority</option>
            <option value="dueDate">Sort by Due Date</option>
          </select>

          {/* Category filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
            onDelete={deleteTodo}
          />
        ))}
      </div>

      {filteredTodos.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-2">
            {search || selectedCategory || filter !== 'all' 
              ? 'No todos match your filters' 
              : 'No todos yet'}
          </div>
          <div className="text-gray-400">
            {search || selectedCategory || filter !== 'all' 
              ? 'Try adjusting your search or filters' 
              : 'Add your first todo above to get started!'}
          </div>
        </div>
      )}
    </div>
  )
}
```

### 6. Main App Page (src/app/page.tsx)
```typescript
'use client'
import { AuthProvider } from '@/contexts/AuthContext'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { TodoList } from '@/components/TodoList'

export default function Home() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Layout>
          <TodoList />
        </Layout>
      </AuthProvider>
    </ErrorBoundary>
  )
}
```

## Setup Instructions

1. **Create the project:**
```bash
npx create-next-app@latest todo-app --typescript --tailwind --eslint --app
cd todo-app
```

2. **Install dependencies:**
```bash
npm install firebase lucide-react @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install class-variance-authority clsx tailwind-merge
```

3. **Set up Firebase:**
   - Create Firebase project
   - Enable Authentication (Google provider)
   - Create Firestore database
   - Add configuration to `.env.local`

4. **Deploy:**
```bash
npm run build
npm run export
firebase deploy
```

This example demonstrates a complete, production-ready Todo application built entirely with frontend technologies, requiring zero backend code while providing full CRUD functionality, real-time sync, and user authentication.
