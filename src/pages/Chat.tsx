import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api, type Subject, type MediaItem } from '../api'
import { Send, AlertCircle, BookMarked, FileText, Image as ImageIcon } from 'lucide-react'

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

const messageVariants = {
  hidden: { opacity: 0, x: -20, scale: 0.95 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.5
    }
  }
}

const citationVariants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: "auto",
    transition: {
      duration: 0.3
    }
  }
}

// Typing indicator component
function TypingIndicator() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 p-4 bg-emerald-50 rounded-lg"
    >
      <span className="text-sm text-emerald-700 font-medium">AI is thinking</span>
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-2 h-2 bg-emerald-600 rounded-full"
            animate={{
              y: [0, -6, 0],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}

export default function Chat() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<string | null>(null)
  const [citations, setCitations] = useState<{ text: string; source: string; media?: MediaItem[] }[]>([])
  const [media, setMedia] = useState<MediaItem[]>([])
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.getSubjects().then(setSubjects).catch((e) => setErr(e.message))
  }, [])

  const ask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    setLoading(true)
    setErr(null)
    setAnswer(null)
    setCitations([])
    setMedia([])
    try {
      const res = await api.chat(question.trim(), subjectId === '' ? undefined : Number(subjectId))
      setAnswer(res.answer)
      setCitations(res.citations)
      setMedia(res.media || [])
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to get answer. Please try again.')
    } finally {
      setLoading(false)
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Ask Questions</h1>
        <p className="text-slate-600">
          Ask questions based on your uploaded materials. Answers are grounded in your content with source citations.
        </p>
      </motion.div>

      {/* Error Message */}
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chat Area */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-2 space-y-6"
        >
          {/* Query Form */}
          <motion.form 
            onSubmit={ask} 
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
            whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
            transition={{ duration: 0.3 }}
          >
            {/* Subject Selector */}
            <motion.div 
              className="mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Subject (Optional)
              </label>
              <motion.select
                whileFocus={{ scale: 1.01 }}
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all text-sm"
              >
                <option value="">All subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </motion.select>
            </motion.div>

            {/* Question Textarea */}
            <motion.div 
              className="mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Your Question
              </label>
              <motion.textarea
                whileFocus={{ scale: 1.01 }}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What is normalization in DBMS? Explain 1NF, 2NF, 3NF..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all resize-none"
              />
            </motion.div>

            <motion.button
              type="submit"
              disabled={loading || !question.trim()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:shadow-md"
            >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Thinking...
                  </motion.div>
                ) : (
                  <motion.div
                    key="ask"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Ask
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </motion.form>

          {/* Loading Indicator */}
          <AnimatePresence>
            {loading && !answer && (
              <TypingIndicator />
            )}
          </AnimatePresence>

          {/* Answer Section */}
          <AnimatePresence>
            {answer && (
              <motion.div 
                variants={messageVariants}
                initial="hidden"
                animate="visible"
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-4">
                  <motion.div 
                    className="p-2 bg-emerald-100 rounded-lg"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    <BookMarked className="w-5 h-5 text-emerald-600" />
                  </motion.div>
                  <h2 className="text-lg font-semibold text-slate-900">Answer</h2>
                </div>
                <div className="prose prose-sm max-w-none">
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-slate-700 leading-relaxed whitespace-pre-wrap"
                  >
                    {answer}
                  </motion.p>
                </div>

                {/* Media displayed from answer */}
                <AnimatePresence>
                  {media.length > 0 && (
                    <motion.div 
                      variants={citationVariants}
                      initial="hidden"
                      animate="visible"
                      className="mt-6 pt-6 border-t border-slate-200"
                    >
                      <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-slate-600" />
                        Referenced Materials
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {media.map((m, i) => (
                          <motion.div 
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            whileHover={{ scale: 1.02, y: -2 }}
                            className="flex flex-col gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200"
                          >
                            <div className="flex items-center gap-2">
                              <ImageIcon className="w-4 h-4 text-slate-500" />
                              <span className="text-xs font-medium text-slate-600">{m.type}</span>
                              {m.page_number && (
                                <span className="text-xs text-slate-500">Page {m.page_number}</span>
                              )}
                            </div>
                            <motion.img
                              src={`/api/media/${m.id}/${m.filename}`}
                              alt={m.filename}
                              className="w-full h-auto rounded-lg border border-slate-200 bg-white"
                              whileHover={{ scale: 1.05 }}
                              transition={{ duration: 0.3 }}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = 'none'
                              }}
                            />
                            <p className="text-xs text-slate-500 break-all">{m.filename}</p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Citations */}
                <AnimatePresence>
                  {citations.length > 0 && (
                    <motion.div 
                      variants={citationVariants}
                      initial="hidden"
                      animate="visible"
                      className="mt-6 pt-6 border-t border-slate-200"
                    >
                      <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-600" />
                        Sources
                      </h3>
                      <ul className="space-y-4">
                        {citations.map((c, i) => (
                          <motion.li 
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="flex flex-col gap-2"
                          >
                            <div className="flex gap-3">
                              <motion.span 
                                className="inline-flex items-center justify-center w-6 h-6 text-xs font-semibold bg-slate-100 text-slate-600 rounded-full flex-shrink-0"
                                whileHover={{ scale: 1.2, backgroundColor: "#10b981", color: "#fff" }}
                              >
                                {i + 1}
                              </motion.span>
                              <div className="flex-1">
                                <p className="text-sm text-slate-600 font-medium">{c.source}</p>
                                {c.text && (
                                  <motion.p 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-xs text-slate-500 mt-1 italic"
                                  >
                                    "{c.text}"
                                  </motion.p>
                                )}
                              </div>
                            </div>
                            {c.media && c.media.length > 0 && (
                              <div className="ml-9 flex gap-2 flex-wrap">
                                {c.media.map((m, mi) => (
                                  <motion.a
                                    key={mi}
                                    href={`/api/media/${m.id}/${m.filename}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ scale: 1.05 }}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded border border-blue-200 hover:bg-blue-100 transition-colors"
                                  >
                                    <ImageIcon className="w-3 h-3" />
                                    {m.type}
                                  </motion.a>
                                ))}
                              </div>
                            )}
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Sidebar - Question Examples */}
        <motion.div 
          variants={itemVariants}
          className="lg:col-span-1"
        >
          <motion.div 
            className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl border border-slate-200 p-6 sticky top-24"
            whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <motion.span 
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-lg"
              >
                💡
              </motion.span>
              Example Questions
            </h3>
            <ul className="space-y-3">
              {[
                'What are the key concepts from Unit 1?',
                'Explain normalization in database design',
                'What are the important points from the syllabus?',
                'Compare and contrast topics from notes',
                'What questions might appear in exam?',
              ].map((q, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ 
                    scale: 1.02, 
                    x: 5,
                    backgroundColor: "#ecfdf5",
                    borderColor: "#10b981"
                  }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setQuestion(q)
                  }}
                  className="block w-full text-left px-3 py-2 rounded-lg bg-white border border-transparent text-sm text-slate-700 hover:text-slate-900 transition-all cursor-pointer"
                >
                  {q}
                </motion.button>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  )
}
