import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api, type Subject } from '../api'
import { Plus, Trash2, BookOpen, AlertCircle, CheckCircle } from 'lucide-react'

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4
    }
  }
}

const cardVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.4
    }
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: 0.3
    }
  }
}

export default function SubjectManager() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [name, setName] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const load = () => api.getSubjects().then(setSubjects).catch((e) => setErr(e.message))

  useEffect(() => {
    load()
  }, [])

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setErr(null)
    setSuccessMsg(null)
    try {
      await api.createSubject(name.trim())
      setName('')
      setSuccessMsg(`Subject "${name.trim()}" created successfully!`)
      await load()
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to create subject')
    } finally {
      setLoading(false)
    }
  }

  const remove = async (id: number, subjectName: string) => {
    if (!confirm(`Delete "${subjectName}" and all its materials?`)) return
    setErr(null)
    setDeletingId(id)
    try {
      await api.deleteSubject(id)
      setSuccessMsg(`Subject deleted successfully`)
      await load()
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to delete subject')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Subject Manager</h1>
        <p className="text-slate-600">Create and manage your subjects. Upload materials for each one.</p>
      </motion.div>

      {/* Messages */}
      <AnimatePresence>
        {err && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="rounded-lg bg-red-50 border border-red-200 p-4 flex gap-3 items-start"
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-700 text-sm">{err}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex gap-3 items-start"
          >
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
              className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 mt-0.5"
            >
              <CheckCircle className="w-3 h-3" />
            </motion.div>
            <div>
              <p className="text-emerald-800 font-medium">Success</p>
              <p className="text-emerald-700 text-sm">{successMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Subject Form */}
      <motion.form 
        variants={itemVariants}
        onSubmit={create} 
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
        whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <motion.div
            whileHover={{ rotate: 90 }}
            transition={{ duration: 0.2 }}
          >
            <Plus className="w-5 h-5" />
          </motion.div>
          Add New Subject
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <motion.input
            whileFocus={{ scale: 1.01 }}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Subject name (e.g., DBMS, OS, CN)"
            className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
          />
          <motion.button
            type="submit"
            disabled={loading || !name.trim()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:shadow-md"
          >
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.span
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Creating...
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Add Subject
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </motion.form>

      {/* Subjects List */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Your Subjects ({subjects.length})
        </h2>
        {subjects.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-lg border-2 border-dashed border-slate-300 p-12 text-center"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            </motion.div>
            <p className="text-slate-600 font-medium mb-1">No subjects yet</p>
            <p className="text-slate-500 text-sm">Add your first subject above to get started</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence>
              {subjects.map((s, index) => (
                <motion.div
                  key={s.id}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ 
                    y: -5, 
                    boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.1)",
                    borderColor: "#10b981"
                  }}
                  className="bg-white rounded-xl border border-slate-200 p-6 transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <motion.div 
                      className="p-2 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <BookOpen className="w-5 h-5 text-emerald-600" />
                    </motion.div>
                    <motion.button
                      onClick={() => remove(s.id, s.name)}
                      disabled={deletingId === s.id}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all disabled:opacity-50"
                      title="Delete subject"
                    >
                      <AnimatePresence mode="wait">
                        {deletingId === s.id ? (
                          <motion.div
                            key="deleting"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full"
                          />
                        ) : (
                          <motion.div key="trash">
                            <Trash2 className="w-4 h-4" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{s.name}</h3>
                  {s.units.length > 0 ? (
                    <div>
                      <p className="text-sm text-slate-600 mb-2 font-medium">Units:</p>
                      <div className="flex flex-wrap gap-2">
                        {s.units.map((u, ui) => (
                          <motion.span
                            key={u.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: ui * 0.05 }}
                            whileHover={{ scale: 1.05 }}
                            className="inline-block px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-full"
                          >
                            {u.name}
                          </motion.span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No units parsed yet. Upload a syllabus to create units.</p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
