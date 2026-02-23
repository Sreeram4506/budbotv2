import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import {
  BookOpen,
  BarChart3,
  Upload,
  MessageSquare,
  FileText,
  TrendingDown,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Dashboard from './pages/Dashboard'
import SubjectManager from './pages/SubjectManager'
import UploadPage from './pages/Upload'
import Chat from './pages/Chat'
import ExamMode from './pages/ExamMode'
import WeakAreas from './pages/WeakAreas'

const nav = [
  { path: '/', label: 'Dashboard', icon: BarChart3 },
  { path: '/subjects', label: 'Subjects', icon: BookOpen },
  { path: '/upload', label: 'Upload', icon: Upload },
  { path: '/chat', label: 'Chat', icon: MessageSquare },
  { path: '/exam', label: 'Exam', icon: FileText },
  { path: '/weak', label: 'Weak Areas', icon: TrendingDown },
]

// Animation variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
}


const logoVariants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.05,
    rotate: [0, -5, 5, 0],
    transition: { duration: 0.5 }
  }
}

function Layout() {
  const loc = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="sticky top-0 z-50 bg-white border-b border-slate-200/50 backdrop-blur-xl bg-white/95"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <motion.div
              variants={logoVariants}
              initial="initial"
              whileHover="hover"
            >
              <Link
                to="/"
                className="flex items-center gap-2 group"
              >
                <motion.div 
                  className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg group-hover:shadow-lg group-hover:shadow-emerald-500/20 transition-all"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <BookOpen className="w-5 h-5 text-white" />
                </motion.div>
                <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  Budbot
                </span>
              </Link>
            </motion.div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {nav.map(({ path, label, icon: Icon }, index) => {
                const isActive = loc.pathname === path
                return (
                  <motion.div
                    key={path}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.3 }}
                  >
                    <Link
                      to={path}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all relative group ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: 10 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <Icon className="w-4 h-4" />
                      </motion.div>
                      <span>{label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute inset-0 bg-emerald-50 rounded-lg -z-10"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  </motion.div>
                )
              })}
            </nav>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait">
                {mobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-5 h-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="md:hidden border-t border-slate-200 overflow-hidden"
              >
                <div className="py-3 space-y-1">
                  {nav.map(({ path, label, icon: Icon }, index) => {
                    const isActive = loc.pathname === path
                    return (
                      <motion.div
                        key={path}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Link
                          to={path}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          <motion.div
                            whileHover={{ scale: 1.2 }}
                            transition={{ type: "spring", stiffness: 400 }}
                          >
                            <Icon className="w-4 h-4" />
                          </motion.div>
                          <span>{label}</span>
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={loc.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            <Routes location={loc} key={loc.pathname}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/subjects" element={<SubjectManager />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/exam" element={<ExamMode />} />
              <Route path="/weak" element={<WeakAreas />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
