import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api, type Subject, type ExamPaper } from '../api'
import { Clock, CheckCircle, AlertCircle, Trophy, Target } from 'lucide-react'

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

const questionVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.5
    }
  }
}

export default function ExamMode() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [numQuestions, setNumQuestions] = useState(5)
  const [durationMinutes, setDurationMinutes] = useState(30)
  const [paper, setPaper] = useState<ExamPaper | null>(null)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [results, setResults] = useState<Record<number, { score: number; max_marks: number; feedback: string }>>({})
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [submittingId, setSubmittingId] = useState<number | null>(null)

  useEffect(() => {
    api.getSubjects().then(setSubjects).catch((e) => setErr(e.message))
  }, [])

  useEffect(() => {
    if (timeLeft == null || timeLeft <= 0) return
    const t = setInterval(() => setTimeLeft((prev) => (prev != null && prev > 0 ? prev - 1 : 0)), 60_000)
    return () => clearInterval(t)
  }, [timeLeft])

  const start = async (e: React.FormEvent) => {
    e.preventDefault()
    if (subjectId === '') {
      setErr('Please select a subject')
      return
    }
    setLoading(true)
    setErr(null)
    setPaper(null)
    setAnswers({})
    setResults({})
    try {
      const p = await api.startExam(Number(subjectId), numQuestions, durationMinutes)
      setPaper(p)
      setTimeLeft(p.duration_minutes)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to start exam')
    } finally {
      setLoading(false)
    }
  }

  const submitOne = async (qId: number) => {
    const ans = answers[qId]?.trim()
    if (!ans || !paper) return
    setSubmittingId(qId)
    setErr(null)
    try {
      const res = await api.submitAnswer(paper.exam_id, qId, ans)
      setResults((r) => ({ ...r, [qId]: { score: res.score, max_marks: res.max_marks, feedback: res.feedback } }))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to submit answer')
    } finally {
      setSubmittingId(null)
    }
  }

  if (!paper) {
    return (
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8"
      >
        {/* Header */}
        <motion.div variants={itemVariants}>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Exam Mode</h1>
          <p className="text-slate-600">
            Generate a practice paper from your uploaded materials and get instant AI-powered evaluation.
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

        {/* Exam Configuration Form */}
        <motion.form 
          variants={itemVariants}
          onSubmit={start} 
          className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm max-w-2xl"
          whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
          transition={{ duration: 0.3 }}
        >
          <h2 className="text-xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Target className="w-6 h-6 text-emerald-600" />
            </motion.div>
            Configure Your Exam
          </h2>

          <div className="space-y-5">
            {/* Subject Selection */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Select Subject
              </label>
              <motion.select
                whileFocus={{ scale: 1.01 }}
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
              >
                <option value="">Choose a subject...</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </motion.select>
            </motion.div>

            {/* Number of Questions */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Number of Questions
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="number"
                min={1}
                max={30}
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
              />
              <p className="text-sm text-slate-500 mt-1">Recommended: 5-10 questions</p>
            </motion.div>

            {/* Duration */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Duration (minutes)
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="number"
                min={5}
                max={180}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
              />
              <p className="text-sm text-slate-500 mt-1">{Math.ceil(durationMinutes / numQuestions)} min per question</p>
            </motion.div>

            {/* Start Button */}
            <motion.button
              type="submit"
              disabled={loading || subjectId === ''}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full mt-6 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:shadow-md"
            >
              <AnimatePresence mode="wait">
                {loading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                    Starting exam...
                  </motion.div>
                ) : (
                  <motion.span
                    key="start"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    Start Exam
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </motion.form>

        {/* Info Cards */}
        <motion.div 
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {[
            { icon: '📝', title: 'Answer All Questions', description: 'Write detailed answers to practice effectively' },
            { icon: '🤖', title: 'AI Evaluation', description: 'Get instant scoring and detailed feedback' },
            { icon: '📊', title: 'Track Progress', description: 'View analytics and weak areas after exam' },
          ].map((item, index) => (
            <motion.div 
              key={item.title} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              whileHover={{ 
                y: -5, 
                boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)",
                scale: 1.02
              }}
              className="bg-slate-50 rounded-lg border border-slate-200 p-4 text-center"
            >
              <motion.div 
                className="text-3xl mb-2"
                whileHover={{ scale: 1.2, rotate: 10 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                {item.icon}
              </motion.div>
              <h3 className="font-semibold text-slate-900 text-sm mb-1">{item.title}</h3>
              <p className="text-xs text-slate-600">{item.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    )
  }

  // Exam In Progress
  const totalQuestions = paper.questions.length
  const completedQuestions = Object.keys(results).length
  const progressPercent = (completedQuestions / totalQuestions) * 100

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header with Timer */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Exam In Progress</h1>
          <p className="text-sm text-slate-600">Answer each question carefully</p>
        </div>
        <motion.div 
          animate={timeLeft! <= 5 ? { 
            scale: [1, 1.05, 1],
            backgroundColor: ['rgb(254, 242, 242)', 'rgb(254, 226, 226)', 'rgb(254, 242, 242)']
          } : {}}
          transition={{ duration: 1, repeat: Infinity }}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg font-semibold ${
            timeLeft! <= 5 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span>{timeLeft} min left</span>
        </motion.div>
      </motion.div>

      {/* Progress Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl border border-slate-200 p-6"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-slate-900">Progress</p>
          <p className="text-sm text-slate-600">{completedQuestions} of {totalQuestions} answered</p>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full"
          />
        </div>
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
            <p className="text-red-700">{err}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Questions */}
      <div className="space-y-6">
        <AnimatePresence>
          {paper.questions.map((q, idx) => {
            const isAnswered = results[q.id]
            const hasResponse = answers[q.id]?.trim()

            return (
              <motion.div
                key={q.id}
                variants={questionVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: idx * 0.1 }}
                whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
                className="bg-white rounded-xl border border-slate-200 p-6 transition-shadow"
              >
                {/* Question Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                      Question {idx + 1} of {totalQuestions}
                    </p>
                    <p className="text-sm text-slate-600">{q.marks} marks</p>
                  </div>
                  <AnimatePresence>
                    {isAnswered && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0 }}
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200"
                      >
                        <CheckCircle className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-semibold text-emerald-700">Answered</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Question Text */}
                <p className="text-slate-800 font-medium mb-4 text-lg leading-relaxed">{q.text}</p>

                {/* Answer Textarea or Result */}
                <AnimatePresence mode="wait">
                  {isAnswered ? (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-3"
                    >
                      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                        <p className="text-sm font-medium text-slate-700 mb-2">Your Answer:</p>
                        <p className="text-slate-700">{answers[q.id]}</p>
                      </div>
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className={`rounded-lg p-4 border-2 ${
                          results[q.id].score >= results[q.id].max_marks * 0.7
                            ? 'bg-emerald-50 border-emerald-200'
                            : 'bg-amber-50 border-amber-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-semibold text-slate-900">Score</p>
                          <motion.span 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 500, delay: 0.3 }}
                            className={`text-lg font-bold ${
                              results[q.id].score >= results[q.id].max_marks * 0.7
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {results[q.id].score}/{results[q.id].max_marks}
                          </motion.span>
                        </div>
                        <p className="text-sm text-slate-700">{results[q.id].feedback}</p>
                      </motion.div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="input"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.textarea
                        whileFocus={{ scale: 1.01 }}
                        value={answers[q.id] ?? ''}
                        onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                        placeholder="Write your answer here..."
                        rows={4}
                        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all resize-none mb-4"
                      />
                      <motion.button
                        type="button"
                        onClick={() => submitOne(q.id)}
                        disabled={!hasResponse || submittingId === q.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                      >
                        <AnimatePresence mode="wait">
                          {submittingId === q.id ? (
                            <motion.span
                              key="submitting"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="flex items-center gap-2"
                            >
                              <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                              />
                              Submitting...
                            </motion.span>
                          ) : (
                            <motion.span
                              key="submit"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                            >
                              Submit Answer
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* End Exam Button */}
      <AnimatePresence>
        {completedQuestions === totalQuestions && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            >
              <Trophy className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            </motion.div>
            <h2 className="text-xl font-bold text-emerald-900 mb-2">All questions completed!</h2>
            <p className="text-emerald-800 mb-4">Great job! Review your answers above or end the exam.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => {
          setPaper(null)
          setTimeLeft(null)
          setAnswers({})
          setResults({})
        }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full px-6 py-3 bg-slate-200 text-slate-800 rounded-lg font-semibold hover:bg-slate-300 transition-all"
      >
        End Exam
      </motion.button>
    </motion.div>
  )
}
