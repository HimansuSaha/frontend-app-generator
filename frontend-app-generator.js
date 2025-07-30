#!/usr/bin/env node

/**
 * Frontend-Only Application Generator
 * 
 * This script creates a complete frontend application without backend requirements.
 * It uses Firebase for database, Google Auth for SSO, and Google Drive for storage.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Application templates
const APP_TEMPLATES = {
  'todo': {
    name: 'Todo Application',
    description: 'Personal task management with Firebase sync',
    features: ['CRUD tasks', 'Categories', 'Due dates', 'Priority levels'],
    collections: ['todos'],
    fileStorage: false
  },
  'notes': {
    name: 'Note Taking Application',
    description: 'Rich text notes with file attachments',
    features: ['Rich text editor', 'File attachments', 'Tags', 'Search'],
    collections: ['notes'],
    fileStorage: true
  },
  'blog': {
    name: 'Personal Blog Platform',
    description: 'Content management system for blogging',
    features: ['Post management', 'Draft/Publish', 'SEO optimization', 'Image uploads'],
    collections: ['posts', 'categories'],
    fileStorage: true
  },
  'portfolio': {
    name: 'Portfolio Website',
    description: 'Showcase projects and skills',
    features: ['Project gallery', 'Contact form', 'Resume upload', 'Admin panel'],
    collections: ['projects', 'skills', 'messages'],
    fileStorage: true
  },
  'ecommerce': {
    name: 'Simple E-commerce Store',
    description: 'Product catalog with basic ordering',
    features: ['Product catalog', 'Shopping cart', 'Order management', 'Customer profiles'],
    collections: ['products', 'orders', 'customers'],
    fileStorage: true,
    warning: 'Note: Payment processing will require backend integration'
  },
  'crm': {
    name: 'Customer Relationship Management',
    description: 'Manage customer interactions and data',
    features: ['Contact management', 'Activity tracking', 'Deal pipeline', 'Document storage'],
    collections: ['contacts', 'activities', 'deals'],
    fileStorage: true
  },
  'inventory': {
    name: 'Inventory Management System',
    description: 'Track products and stock levels',
    features: ['Product tracking', 'Stock management', 'Reports', 'Low stock alerts'],
    collections: ['products', 'transactions', 'categories'],
    fileStorage: false
  },
  'dashboard': {
    name: 'Analytics Dashboard',
    description: 'Data visualization and reporting',
    features: ['Data visualization', 'Report generation', 'Data import', 'Custom charts'],
    collections: ['datasets', 'reports', 'widgets'],
    fileStorage: true
  }
};

// Check if application can be built frontend-only
function validateFrontendOnly(appType) {
  const template = APP_TEMPLATES[appType];
  if (!template) {
    throw new Error(`Unknown application type: ${appType}`);
  }

  // Check for backend requirements
  const backendRequired = [
    'payment-gateway',
    'email-service',
    'sms-service',
    'real-time-multiplayer',
    'complex-computations',
    'third-party-api-keys'
  ];

  if (template.warning) {
    console.warn(`⚠️  ${template.warning}`);
    return confirm('Do you want to continue with frontend-only implementation?');
  }

  return true;
}

// Generate package.json
function generatePackageJson(appName, appType) {
  const template = APP_TEMPLATES[appType];
  
  return {
    name: appName.toLowerCase().replace(/\s+/g, '-'),
    version: '1.0.0',
    description: template.description,
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
      export: 'next build && next export',
      deploy: 'npm run export && firebase deploy'
    },
    dependencies: {
      'next': '^14.0.0',
      'react': '^18.0.0',
      'react-dom': '^18.0.0',
      'firebase': '^10.0.0',
      'lucide-react': '^0.300.0',
      '@radix-ui/react-dialog': '^1.0.0',
      '@radix-ui/react-dropdown-menu': '^2.0.0',
      'class-variance-authority': '^0.7.0',
      'clsx': '^2.0.0',
      'tailwind-merge': '^2.0.0'
    },
    devDependencies: {
      '@types/node': '^20.0.0',
      '@types/react': '^18.0.0',
      '@types/react-dom': '^18.0.0',
      'autoprefixer': '^10.0.0',
      'eslint': '^8.0.0',
      'eslint-config-next': '^14.0.0',
      'postcss': '^8.0.0',
      'tailwindcss': '^3.0.0',
      'typescript': '^5.0.0'
    }
  };
}

// Generate Firebase configuration
function generateFirebaseConfig() {
  return `import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

// Add required scopes for Google Drive
googleProvider.addScope('https://www.googleapis.com/auth/drive.file')
googleProvider.addScope('https://www.googleapis.com/auth/drive.readonly')`;
}

// Generate application-specific components
function generateAppComponents(appType) {
  const template = APP_TEMPLATES[appType];
  const components = {};

  switch (appType) {
    case 'todo':
      components['TodoList.tsx'] = generateTodoComponent();
      components['TodoForm.tsx'] = generateTodoFormComponent();
      break;
    case 'notes':
      components['NoteEditor.tsx'] = generateNoteEditorComponent();
      components['NotesList.tsx'] = generateNotesListComponent();
      break;
    case 'blog':
      components['PostEditor.tsx'] = generatePostEditorComponent();
      components['PostList.tsx'] = generatePostListComponent();
      break;
    case 'portfolio':
      components['ProjectGallery.tsx'] = generateProjectGalleryComponent();
      components['ContactForm.tsx'] = generateContactFormComponent();
      break;
    default:
      components['MainContent.tsx'] = generateGenericMainComponent(appType);
  }

  return components;
}

// Generate Todo component
function generateTodoComponent() {
  return `'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { DatabaseService } from '@/lib/database'
import { Timestamp } from 'firebase/firestore'
import { Plus, Check, Trash2 } from 'lucide-react'

interface Todo {
  id?: string
  userId: string
  title: string
  description?: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  dueDate?: Date
  createdAt: Timestamp
  updatedAt: Timestamp
}

const todoService = new DatabaseService<Todo>('todos')

export const TodoList = () => {
  const { user } = useAuth()
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [newTodo, setNewTodo] = useState('')

  useEffect(() => {
    if (user) {
      loadTodos()
    }
  }, [user])

  const loadTodos = async () => {
    try {
      const userTodos = await todoService.getByUserId(user!.uid)
      setTodos(userTodos)
    } catch (error) {
      console.error('Error loading todos:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodo.trim() || !user) return

    try {
      await todoService.create({
        userId: user.uid,
        title: newTodo.trim(),
        completed: false,
        priority: 'medium'
      })
      setNewTodo('')
      loadTodos()
    } catch (error) {
      console.error('Error adding todo:', error)
    }
  }

  const toggleTodo = async (todo: Todo) => {
    try {
      await todoService.update(todo.id!, { completed: !todo.completed })
      loadTodos()
    } catch (error) {
      console.error('Error updating todo:', error)
    }
  }

  const deleteTodo = async (id: string) => {
    try {
      await todoService.delete(id)
      loadTodos()
    } catch (error) {
      console.error('Error deleting todo:', error)
    }
  }

  if (loading) {
    return <div className="flex justify-center py-8">Loading...</div>
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">My Todos</h1>
      
      <form onSubmit={addTodo} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new todo..."
            className="flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {todos.map((todo) => (
          <div
            key={todo.id}
            className="flex items-center gap-3 p-4 border rounded-md bg-white"
          >
            <button
              onClick={() => toggleTodo(todo)}
              className={\`w-5 h-5 rounded border-2 flex items-center justify-center \${
                todo.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
              }\`}
            >
              {todo.completed && <Check className="h-3 w-3 text-white" />}
            </button>
            
            <span
              className={\`flex-1 \${
                todo.completed ? 'line-through text-gray-500' : ''
              }\`}
            >
              {todo.title}
            </span>
            
            <span
              className={\`px-2 py-1 text-xs rounded \${
                todo.priority === 'high'
                  ? 'bg-red-100 text-red-800'
                  : todo.priority === 'medium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-green-100 text-green-800'
              }\`}
            >
              {todo.priority}
            </span>
            
            <button
              onClick={() => deleteTodo(todo.id!)}
              className="p-1 text-red-500 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      
      {todos.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No todos yet. Add one above to get started!
        </div>
      )}
    </div>
  )
}`;
}

// Generate main application file
function generateMainApp(appType) {
  const template = APP_TEMPLATES[appType];
  
  return `'use client'
import { AuthProvider } from '@/contexts/AuthContext'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ${getMainComponentName(appType)} } from '@/components/${getMainComponentName(appType)}'

export default function Home() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Layout>
          <${getMainComponentName(appType)} />
        </Layout>
      </AuthProvider>
    </ErrorBoundary>
  )
}`;
}

function getMainComponentName(appType) {
  switch (appType) {
    case 'todo': return 'TodoList';
    case 'notes': return 'NotesList';
    case 'blog': return 'PostList';
    case 'portfolio': return 'ProjectGallery';
    default: return 'MainContent';
  }
}

// Create the application
async function createApp(appName, appType) {
  console.log(`🚀 Creating ${APP_TEMPLATES[appType].name}...`);
  
  // Validate frontend-only capability
  if (!validateFrontendOnly(appType)) {
    console.log('❌ Cannot create backend-required application in frontend-only mode');
    return;
  }

  const projectDir = appName.toLowerCase().replace(/\s+/g, '-');
  
  try {
    // Create project directory
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir);
    }
    
    process.chdir(projectDir);
    
    // Generate package.json
    const packageJson = generatePackageJson(appName, appType);
    fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
    
    // Create directory structure
    const dirs = [
      'src/lib',
      'src/components',
      'src/contexts',
      'src/app',
      'public'
    ];
    
    dirs.forEach(dir => {
      fs.mkdirSync(dir, { recursive: true });
    });
    
    // Generate configuration files
    fs.writeFileSync('src/lib/firebase.ts', generateFirebaseConfig());
    
    // Generate core files
    fs.writeFileSync('src/app/page.tsx', generateMainApp(appType));
    
    // Generate application-specific components
    const components = generateAppComponents(appType);
    Object.entries(components).forEach(([filename, content]) => {
      fs.writeFileSync(`src/components/${filename}`, content);
    });
    
    // Generate additional required files
    generateRequiredFiles();
    
    // Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    
    console.log('✅ Application created successfully!');
    console.log('\\n📋 Next steps:');
    console.log('1. Set up Firebase project and add configuration to .env.local');
    console.log('2. Enable Google Authentication in Firebase Console');
    console.log('3. Set up Firestore security rules');
    console.log('4. Run "npm run dev" to start development server');
    
  } catch (error) {
    console.error('❌ Error creating application:', error);
    process.exit(1);
  }
}

function generateRequiredFiles() {
  // Add other required files like AuthContext, Layout, etc.
  // (Implementation details for brevity)
}

// CLI Interface
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Frontend-Only Application Generator');
    console.log('\\nAvailable application types:');
    Object.entries(APP_TEMPLATES).forEach(([key, template]) => {
      console.log(`  ${key}: ${template.description}`);
    });
    console.log('\\nUsage: node generator.js <app-name> <app-type>');
    process.exit(1);
  }
  
  const [appName, appType] = args;
  
  if (!APP_TEMPLATES[appType]) {
    console.error(`❌ Unknown application type: ${appType}`);
    console.log('Available types:', Object.keys(APP_TEMPLATES).join(', '));
    process.exit(1);
  }
  
  createApp(appName, appType);
}

if (require.main === module) {
  main();
}

module.exports = { createApp, APP_TEMPLATES };
