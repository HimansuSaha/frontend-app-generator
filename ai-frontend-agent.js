#!/usr/bin/env node

/**
 * AI Agent for Frontend-Only Application Generation
 * 
 * This script analyzes user requirements and automatically generates
 * complete frontend applications without any backend dependencies.
 */

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Application capability assessment
const FRONTEND_ONLY_CAPABILITIES = {
  suitable: [
    'todo', 'task management', 'note taking', 'blog', 'portfolio', 
    'dashboard', 'content management', 'document editor', 'image gallery',
    'calendar', 'expense tracker', 'recipe manager', 'bookmark manager',
    'password manager', 'habit tracker', 'workout tracker', 'reading list',
    'inventory management', 'customer relationship management', 'crm',
    'project management', 'time tracker', 'invoice generator', 
    'personal finance', 'budgeting', 'shopping list', 'meal planner',
    'weather app', 'news reader', 'social media dashboard', 'analytics dashboard',
    'ecommerce catalog', 'product showcase', 'event planning', 'booking system'
  ],
  requiresBackend: [
    'payment processing', 'email sending', 'sms notifications', 
    'real-time multiplayer', 'video conferencing', 'live chat with strangers',
    'complex server computations', 'machine learning training',
    'batch processing', 'scheduled tasks', 'webhook handling',
    'third-party api integration', 'server-side rendering for SEO',
    'complex authentication systems', 'audit logging',
    'advanced security features', 'data synchronization across devices',
    'push notifications', 'background job processing'
  ]
};

// Template configurations
const APP_TEMPLATES = {
  'personal-productivity': {
    collections: ['tasks', 'categories', 'projects'],
    features: ['CRUD operations', 'categorization', 'filtering', 'search'],
    components: ['TaskList', 'TaskForm', 'CategoryManager', 'Dashboard'],
    fileStorage: false
  },
  'content-management': {
    collections: ['posts', 'categories', 'media'],
    features: ['rich text editing', 'media upload', 'SEO optimization', 'drafts'],
    components: ['PostEditor', 'PostList', 'MediaLibrary', 'SEOSettings'],
    fileStorage: true
  },
  'data-visualization': {
    collections: ['datasets', 'charts', 'dashboards'],
    features: ['data import', 'chart creation', 'dashboard building', 'export'],
    components: ['ChartBuilder', 'DataTable', 'Dashboard', 'DataImport'],
    fileStorage: true
  },
  'social-platform': {
    collections: ['posts', 'users', 'comments', 'likes'],
    features: ['user profiles', 'social interactions', 'content sharing', 'notifications'],
    components: ['Feed', 'Profile', 'PostCreator', 'SocialInteractions'],
    fileStorage: true
  },
  'ecommerce': {
    collections: ['products', 'orders', 'customers', 'categories'],
    features: ['product catalog', 'shopping cart', 'order management', 'customer profiles'],
    components: ['ProductCatalog', 'ShoppingCart', 'OrderHistory', 'CustomerDashboard'],
    fileStorage: true,
    warning: 'Payment processing requires backend integration'
  }
};

class FrontendAgentGenerator {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  async askQuestion(question) {
    return new Promise(resolve => {
      this.rl.question(question, resolve);
    });
  }

  // Analyze user requirements using NLP-like keyword matching
  analyzeRequirements(description) {
    const words = description.toLowerCase().split(/\s+/);
    const analysis = {
      isFrontendOnly: true,
      confidence: 0,
      suggestedTemplate: null,
      requiredFeatures: [],
      backendReasons: [],
      collections: [],
      components: []
    };

    // Check for backend requirements
    for (const requirement of FRONTEND_ONLY_CAPABILITIES.requiresBackend) {
      const keywords = requirement.split(' ');
      if (keywords.some(keyword => words.includes(keyword))) {
        analysis.isFrontendOnly = false;
        analysis.backendReasons.push(requirement);
      }
    }

    // Determine template based on keywords
    if (words.some(w => ['todo', 'task', 'productivity', 'reminder'].includes(w))) {
      analysis.suggestedTemplate = 'personal-productivity';
      analysis.confidence = 0.9;
    } else if (words.some(w => ['blog', 'cms', 'content', 'article', 'post'].includes(w))) {
      analysis.suggestedTemplate = 'content-management';
      analysis.confidence = 0.8;
    } else if (words.some(w => ['dashboard', 'analytics', 'chart', 'visualization'].includes(w))) {
      analysis.suggestedTemplate = 'data-visualization';
      analysis.confidence = 0.8;
    } else if (words.some(w => ['social', 'community', 'network', 'feed'].includes(w))) {
      analysis.suggestedTemplate = 'social-platform';
      analysis.confidence = 0.7;
    } else if (words.some(w => ['shop', 'store', 'ecommerce', 'product', 'catalog'].includes(w))) {
      analysis.suggestedTemplate = 'ecommerce';
      analysis.confidence = 0.7;
    } else {
      analysis.suggestedTemplate = 'personal-productivity'; // Default
      analysis.confidence = 0.5;
    }

    // Extract features
    const featureKeywords = {
      'user authentication': ['login', 'register', 'auth', 'user'],
      'file upload': ['upload', 'file', 'image', 'document'],
      'search functionality': ['search', 'find', 'filter'],
      'real-time updates': ['real-time', 'live', 'sync'],
      'data visualization': ['chart', 'graph', 'visualization', 'dashboard'],
      'categorization': ['category', 'tag', 'organize', 'group'],
      'notifications': ['notification', 'alert', 'reminder'],
      'export/import': ['export', 'import', 'backup', 'restore']
    };

    for (const [feature, keywords] of Object.entries(featureKeywords)) {
      if (keywords.some(keyword => words.includes(keyword))) {
        analysis.requiredFeatures.push(feature);
      }
    }

    return analysis;
  }

  // Generate project structure based on analysis
  generateProjectStructure(analysis, appName) {
    const template = APP_TEMPLATES[analysis.suggestedTemplate];
    const projectName = appName.toLowerCase().replace(/\s+/g, '-');
    
    const structure = {
      name: projectName,
      type: analysis.suggestedTemplate,
      collections: template.collections,
      components: template.components,
      features: [...template.features, ...analysis.requiredFeatures],
      fileStorage: template.fileStorage || analysis.requiredFeatures.includes('file upload'),
      dependencies: this.generateDependencies(analysis, template)
    };

    return structure;
  }

  generateDependencies(analysis, template) {
    const baseDeps = {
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
    };

    // Add feature-specific dependencies
    if (analysis.requiredFeatures.includes('data visualization')) {
      baseDeps['recharts'] = '^2.8.0';
      baseDeps['d3'] = '^7.8.0';
    }

    if (analysis.requiredFeatures.includes('rich text editing')) {
      baseDeps['@tiptap/react'] = '^2.1.0';
      baseDeps['@tiptap/starter-kit'] = '^2.1.0';
    }

    if (analysis.suggestedTemplate === 'ecommerce') {
      baseDeps['use-shopping-cart'] = '^3.1.8';
    }

    return baseDeps;
  }

  // Generate complete application code
  async generateApplication(structure) {
    const projectDir = structure.name;
    
    console.log(`🚀 Generating ${structure.type} application: ${structure.name}`);
    
    // Create project directory
    if (!fs.existsSync(projectDir)) {
      fs.mkdirSync(projectDir);
    }
    
    process.chdir(projectDir);
    
    // Generate package.json
    const packageJson = {
      name: structure.name,
      version: '1.0.0',
      private: true,
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'next lint',
        export: 'next build && next export',
        'deploy:vercel': 'vercel --prod',
        'deploy:firebase': 'npm run export && firebase deploy',
        'deploy:netlify': 'npm run export && netlify deploy --prod --dir=out',
        'build:static': 'cp next.config.static.js next.config.js && npm run export'
      },
      dependencies: structure.dependencies,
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
    
    fs.writeFileSync('package.json', JSON.stringify(packageJson, null, 2));
    
    // Create directory structure
    const dirs = [
      'src/app',
      'src/components/ui',
      'src/contexts',
      'src/lib',
      'src/types',
      'public'
    ];
    
    dirs.forEach(dir => {
      fs.mkdirSync(dir, { recursive: true });
    });
    
    // Generate core files
    this.generateCoreFiles(structure);
    this.generateComponentFiles(structure);
    this.generateConfigFiles(structure);
    
    // Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    
    console.log('✅ Application generated successfully!');
    console.log('\\n📋 Setup Instructions:');
    console.log('1. Create Firebase project and add config to .env.local');
    console.log('2. Enable Google Authentication in Firebase Console');
    console.log('3. Set up Firestore with appropriate security rules');
    if (structure.fileStorage) {
      console.log('4. Enable Google Drive API in Google Cloud Console');
    }
    console.log(`${structure.fileStorage ? '5' : '4'}. Run "npm run dev" to start development`);
    console.log(`${structure.fileStorage ? '6' : '5'}. Deploy using one of the following:`);
    console.log('   • Vercel (recommended): npm run deploy:vercel');
    console.log('   • Firebase Hosting: npm run deploy:firebase');
    console.log('   • Netlify: npm run deploy:netlify');
    console.log('\\n📁 Files created:');
    console.log('   • DEPLOYMENT.md - Detailed deployment instructions');
    console.log('   • vercel.json - Vercel configuration');
    console.log('   • firebase.json - Firebase Hosting configuration');
    console.log('   • netlify.toml - Netlify configuration');
  }

  generateCoreFiles(structure) {
    // Generate types based on collections
    const typesContent = this.generateTypes(structure.collections);
    fs.writeFileSync('src/types/index.ts', typesContent);
    
    // Generate Firebase config
    const firebaseConfig = this.generateFirebaseConfig(structure.fileStorage);
    fs.writeFileSync('src/lib/firebase.ts', firebaseConfig);
    
    // Generate database service
    const databaseService = this.generateDatabaseService();
    fs.writeFileSync('src/lib/database.ts', databaseService);
    
    // Generate main page
    const mainPage = this.generateMainPage(structure);
    fs.writeFileSync('src/app/page.tsx', mainPage);
  }

  generateComponentFiles(structure) {
    // Generate components based on template
    structure.components.forEach(componentName => {
      const componentCode = this.generateComponent(componentName, structure);
      fs.writeFileSync(`src/components/${componentName}.tsx`, componentCode);
    });
    
    // Generate common components
    const commonComponents = ['Layout', 'ErrorBoundary'];
    commonComponents.forEach(componentName => {
      const componentCode = this.generateCommonComponent(componentName);
      fs.writeFileSync(`src/components/${componentName}.tsx`, componentCode);
    });
    
    // Generate Auth context
    const authContext = this.generateAuthContext(structure.fileStorage);
    fs.writeFileSync('src/contexts/AuthContext.tsx', authContext);
  }

  generateConfigFiles(structure) {
    // Generate Next.js config for Vercel (recommended)
    const nextConfigVercel = `/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['lh3.googleusercontent.com', 'drive.google.com']
  },
  experimental: {
    esmExternals: 'loose'
  }
}

module.exports = nextConfig`;
    fs.writeFileSync('next.config.js', nextConfigVercel);
    
    // Generate Vercel config
    const vercelConfig = {
      buildCommand: 'npm run build',
      outputDirectory: '.next',
      framework: 'nextjs',
      functions: {},
      rewrites: [
        {
          source: '/(.*)',
          destination: '/index.html'
        }
      ]
    };
    fs.writeFileSync('vercel.json', JSON.stringify(vercelConfig, null, 2));
    
    // Generate alternative Next.js config for static export (Firebase/Netlify)
    const nextConfigStatic = `/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig`;
    fs.writeFileSync('next.config.static.js', nextConfigStatic);
    
    // Generate Tailwind config
    const tailwindConfig = `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`;
    fs.writeFileSync('tailwind.config.js', tailwindConfig);
    
    // Generate Firebase config
    const firebaseJson = {
      hosting: {
        public: 'out',
        ignore: ['firebase.json', '**/.*', '**/node_modules/**'],
        rewrites: [{ source: '**', destination: '/index.html' }]
      }
    };
    fs.writeFileSync('firebase.json', JSON.stringify(firebaseJson, null, 2));
    
    // Generate Netlify config
    const netlifyConfig = `[build]
  command = "npm run build"
  publish = "out"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;
    fs.writeFileSync('netlify.toml', netlifyConfig);
    
    // Generate environment template
    const envTemplate = `# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
${structure.fileStorage ? 'NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id' : ''}`;
    fs.writeFileSync('.env.local.template', envTemplate);
    
    // Generate deployment instructions
    const deploymentInstructions = `# Deployment Instructions

## Option 1: Vercel (Recommended)
1. Install Vercel CLI: \`npm i -g vercel\`
2. Login: \`vercel login\`
3. Deploy: \`vercel --prod\`
4. Add environment variables in Vercel dashboard

## Option 2: Firebase Hosting
1. Replace next.config.js with next.config.static.js
2. Install Firebase CLI: \`npm i -g firebase-tools\`
3. Login: \`firebase login\`
4. Initialize: \`firebase init hosting\`
5. Deploy: \`npm run build && firebase deploy\`

## Option 3: Netlify
1. Replace next.config.js with next.config.static.js
2. Install Netlify CLI: \`npm i -g netlify-cli\`
3. Login: \`netlify login\`
4. Deploy: \`npm run build && netlify deploy --prod --dir=out\`

## Environment Variables (for all platforms)
Copy .env.local.template to .env.local and fill in your Firebase configuration.
`;
    fs.writeFileSync('DEPLOYMENT.md', deploymentInstructions);
  }

  // Helper methods for generating specific file contents
  generateTypes(collections) {
    let content = `import { Timestamp } from 'firebase/firestore'

export interface BaseDocument {
  id?: string
  userId: string
  createdAt: Timestamp
  updatedAt: Timestamp
}
`;

    collections.forEach(collection => {
      const typeName = collection.charAt(0).toUpperCase() + collection.slice(1, -1); // Remove 's' and capitalize
      content += `
export interface ${typeName} extends BaseDocument {
  title: string
  description?: string
  // Add more fields as needed
}
`;
    });

    return content;
  }

  generateFirebaseConfig(includeGoogleDrive) {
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

${includeGoogleDrive ? `// Add required scopes for Google Drive
googleProvider.addScope('https://www.googleapis.com/auth/drive.file')
googleProvider.addScope('https://www.googleapis.com/auth/drive.readonly')` : ''}`;
  }

  generateDatabaseService() {
    return `import {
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
import { BaseDocument } from '@/types'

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
}`;
  }

  generateMainPage(structure) {
    const mainComponent = structure.components[0] || 'MainContent';
    return `'use client'
import { AuthProvider } from '@/contexts/AuthContext'
import { Layout } from '@/components/Layout'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ${mainComponent} } from '@/components/${mainComponent}'

export default function Home() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Layout>
          <${mainComponent} />
        </Layout>
      </AuthProvider>
    </ErrorBoundary>
  )
}`;
  }

  generateComponent(componentName, structure) {
    // Generate basic component structure
    return `'use client'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export const ${componentName} = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      // Load data here
      setLoading(false)
    }
  }, [user])

  if (loading) {
    return <div className="flex justify-center py-8">Loading...</div>
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">${componentName.replace(/([A-Z])/g, ' $1').trim()}</h1>
      {/* Component content here */}
    </div>
  )
}`;
  }

  generateCommonComponent(componentName) {
    if (componentName === 'Layout') {
      return `'use client'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { LogOut, User } from 'lucide-react'

interface LayoutProps {
  children: React.ReactNode
}

export const Layout = ({ children }: LayoutProps) => {
  const { user, logout, signInWithGoogle } = useAuth()

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-center mb-6">Welcome</h1>
          <Button onClick={signInWithGoogle} className="w-full">
            Sign in with Google
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Your App</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span className="text-sm text-gray-700">{user.displayName}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  )
}`;
    }

    if (componentName === 'ErrorBoundary') {
      return `'use client'
import React from 'react'

interface Props {
  children: React.ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(_: Error): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}`;
    }

    return '';
  }

  generateAuthContext(includeGoogleDrive) {
    return `'use client'
import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'

interface AuthContextType {
  user: User | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  ${includeGoogleDrive ? 'accessToken: string | null' : ''}
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  ${includeGoogleDrive ? 'const [accessToken, setAccessToken] = useState<string | null>(null)' : ''}

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
      ${includeGoogleDrive ? `if (user) {
        user.getIdToken().then(token => setAccessToken(token))
      } else {
        setAccessToken(null)
      }` : ''}
    })
    return unsubscribe
  }, [])

  const signInWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      ${includeGoogleDrive ? `const token = await result.user.getIdToken()
      setAccessToken(token)` : ''}
    } catch (error) {
      console.error('Sign in error:', error)
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
      ${includeGoogleDrive ? 'setAccessToken(null)' : ''}
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      signInWithGoogle, 
      logout${includeGoogleDrive ? ', accessToken' : ''} 
    }}>
      {children}
    </AuthContext.Provider>
  )
}`;
  }

  async run() {
    console.log('🤖 Frontend-Only Application Generator');
    console.log('=====================================\\n');
    
    const appDescription = await this.askQuestion(
      'Describe the application you want to create: '
    );
    
    const appName = await this.askQuestion(
      'What would you like to name your application? '
    );
    
    console.log('\\n🔍 Analyzing requirements...');
    const analysis = this.analyzeRequirements(appDescription);
    
    if (!analysis.isFrontendOnly) {
      console.log('\\n❌ Backend Required');
      console.log('The following features require backend implementation:');
      analysis.backendReasons.forEach(reason => {
        console.log(`  • ${reason}`);
      });
      
      const proceed = await this.askQuestion(
        '\\nWould you like to continue with a frontend-only version (y/n)? '
      );
      
      if (proceed.toLowerCase() !== 'y') {
        console.log('Application generation cancelled.');
        this.rl.close();
        return;
      }
    }
    
    console.log('\\n✅ Frontend-Only Capable');
    console.log(`Template: ${analysis.suggestedTemplate}`);
    console.log(`Confidence: ${(analysis.confidence * 100).toFixed(0)}%`);
    console.log(`Features: ${analysis.requiredFeatures.join(', ')}`);
    
    const structure = this.generateProjectStructure(analysis, appName);
    
    console.log('\\n📋 Project Structure:');
    console.log(`Collections: ${structure.collections.join(', ')}`);
    console.log(`Components: ${structure.components.join(', ')}`);
    console.log(`File Storage: ${structure.fileStorage ? 'Yes' : 'No'}`);
    
    const confirm = await this.askQuestion(
      '\\nProceed with generation (y/n)? '
    );
    
    if (confirm.toLowerCase() === 'y') {
      await this.generateApplication(structure);
    } else {
      console.log('Application generation cancelled.');
    }
    
    this.rl.close();
  }
}

// Run the agent
if (require.main === module) {
  const agent = new FrontendAgentGenerator();
  agent.run().catch(console.error);
}

module.exports = FrontendAgentGenerator;
