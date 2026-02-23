import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api, type Subject, type AnalyticsResponse } from '../api'
import { TrendingDown, AlertCircle, Target, CheckCircle, BookOpen } from 'lucide-react'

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
  hidden: { opacity: 0, scale: 0.95, x: -20 },
  visible: {
    opacity: 1,
    scale: 1,
    x: 0,
    transition: {
      duration: 0.5
    }
  }
}

const statVariants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5
    }
  }
}

export default function WeakAreas() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => {
    api.getSubjects().then(setSubjects).catch((e) => setErr(e.message))
  }, [])

  useEffect(() => {
    api.getAnalytics(subjectId === '' ? undefined : Number(subjectId)).then(setData).catch((e) => setErr(e.message))
  }, [subjectId])

  if (err)
    return (
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="rounded-lg bg-red-50 border border-red-200 p-4 flex gap-3 items-start"
      >
        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-red-800 font-medium">Error loading weak areas</p>
          <p className="text-red-700 text-sm">{err}</p>
        </div>
      </motion.div>
    )

  const weakTopics = data?.weak_topics || []
  const hasWeakAreas = weakTopics.length > 0

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
          <motion.div
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <TrendingDown className="w-8 h-8 text-orange-600" />
          </motion.div>
          Weak Areas & Performance
        </h1>
        <p className="text-slate-600">
          Track topics where you need more practice based on exam performance.
        </p>
      </motion.div>

      {/* Subject Filter */}
      <motion.div 
        variants={itemVariants}
        className="bg-white rounded-xl border border-slate-200 p-4"
        whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
        transition={{ duration: 0.3 }}
      >
        <label className="block text-sm font-semibold text-slate-900 mb-2">Filter by Subject</label>
        <motion.select
          whileFocus={{ scale: 1.01 }}
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value === '' ? '' : Number(e.target.value))}
          className="w-full md:w-64 px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </motion.select>
      </motion.div>

      {/* Revision Suggestion */}
      <AnimatePresence>
        {data?.revision_suggestion && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-6"
          >
            <div className="flex gap-4">
              <motion.div 
                className="p-3 bg-amber-100 rounded-lg h-fit"
                whileHover={{ scale: 1.1, rotate: 10 }}
              >
                <Target className="w-6 h-6 text-amber-600" />
              </motion.div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  >
                    📌
                  </motion.span>
                  Revision Recommendation
                </h3>
                <p className="text-amber-800">{data.revision_suggestion}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {!hasWeakAreas ? (
          <motion.div 
            key="no-weak-areas"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center py-16 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-dashed border-emerald-200"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            >
              <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-2xl font-bold text-emerald-900 mb-2"
            >
              Great Job! 🎉
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-emerald-800 mb-2"
            >
              No weak areas detected yet.
            </motion.p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-emerald-700 text-sm"
            >
              Complete more exams to identify topics that need more practice.
            </motion.p>
          </motion.div>
        ) : (
          <motion.div 
            key="weak-areas"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <motion.h2 
              variants={itemVariants}
              className="text-xl font-bold text-slate-900 flex items-center gap-2"
            >
              <motion.span 
                className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {weakTopics.length}
              </motion.span>
              Topics to Revise
            </motion.h2>

            <div className="space-y-3">
              <AnimatePresence>
                {weakTopics.map((topic, idx) => {
                  const difficultyLevel =
                    topic.failure_count >= 3 ? 'high' : topic.failure_count === 2 ? 'medium' : 'low'
                  const difficultyConfig = {
                    high: {
                      bg: 'bg-red-50',
                      border: 'border-red-200',
                      badge: 'bg-red-100 text-red-700',
                      label: 'High Priority',
                      pulse: true,
                    },
                    medium: {
                      bg: 'bg-amber-50',
                      border: 'border-amber-200',
                      badge: 'bg-amber-100 text-amber-700',
                      label: 'Medium Priority',
                      pulse: false,
                    },
                    low: {
                      bg: 'bg-yellow-50',
                      border: 'border-yellow-200',
                      badge: 'bg-yellow-100 text-yellow-700',
                      label: 'Low Priority',
                      pulse: false,
                    },
                  }

                  const config = difficultyConfig[difficultyLevel]

                  return (
                    <motion.div
                      key={idx}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ 
                        y: -3, 
                        boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)",
                        scale: 1.01
                      }}
                      className={`rounded-lg border p-5 transition-all ${config.bg} ${config.border}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-slate-900 text-lg">{idx + 1}. {topic.topic}</h3>
                            <motion.span 
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.badge}`}
                              animate={config.pulse ? { scale: [1, 1.05, 1] } : {}}
                              transition={{ duration: 1.5, repeat: Infinity }}
                            >
                              {config.label}
                            </motion.span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                            <motion.div
                              whileHover={{ scale: 1.05 }}
                            >
                              <p className="text-slate-500 text-xs uppercase font-semibold mb-1">Failures</p>
                              <p className="font-bold text-lg text-slate-800">{topic.failure_count}</p>
                            </motion.div>
                            {topic.subject_id && (
                              <motion.div
                                whileHover={{ scale: 1.05 }}
                              >
                                <p className="text-slate-500 text-xs uppercase font-semibold mb-1">Subject ID</p>
                                <p className="font-mono text-sm text-slate-700">{topic.subject_id}</p>
                              </motion.div>
                            )}
                          </div>
                        </div>

                        {/* Progress Indicator */}
                        <div className="text-center">
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                            className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-lg ${config.badge}`}
                          >
                            {topic.failure_count}
                          </motion.div>
                          <p className="text-xs text-slate-600 mt-2">failures</p>
                        </div>
                      </div>

                      {/* Improvement Tips */}
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ delay: 0.3 }}
                        className="mt-4 pt-4 border-t border-slate-300 border-opacity-40"
                      >
                        <p className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                          <motion.span
                            animate={{ rotate: [0, 15, -15, 0] }}
                            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                          >
                            💡
                          </motion.span>
                          Suggestions:
                        </p>
                        <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                          <motion.li
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                          >
                            Review your notes and syllabus for this topic
                          </motion.li>
                          <motion.li
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                          >
                            Check the related content from uploaded materials
                          </motion.li>
                          <motion.li
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 }}
                          >
                            Practice more questions from this topic
                          </motion.li>
                          <motion.li
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.7 }}
                          >
                            Ask clarifying questions in Chat mode
                          </motion.li>
                        </ul>
                      </motion.div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics Summary */}
      <AnimatePresence>
        {data && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 p-6"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              Summary Statistics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div 
                variants={statVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="text-center p-4 bg-slate-50 rounded-lg"
              >
                <motion.p 
                  className="text-3xl font-bold text-emerald-600"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  {data.total_subjects}
                </motion.p>
                <p className="text-slate-600 text-sm mt-1">Subjects</p>
              </motion.div>
              <motion.div 
                variants={statVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="text-center p-4 bg-slate-50 rounded-lg"
              >
                <motion.p 
                  className="text-3xl font-bold text-emerald-600"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
                >
                  {data.total_attempts}
                </motion.p>
                <p className="text-slate-600 text-sm mt-1">Exam Attempts</p>
              </motion.div>
              <motion.div 
                variants={statVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.3 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="text-center p-4 bg-slate-50 rounded-lg"
              >
                <motion.p 
                  className="text-3xl font-bold text-orange-600"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.4 }}
                >
                  {weakTopics.length}
                </motion.p>
                <p className="text-slate-600 text-sm mt-1">Weak Topics</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
