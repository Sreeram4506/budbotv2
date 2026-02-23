import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { api, type Subject } from '../api'
import { Upload as UploadIcon, FileText, AlertCircle, CheckCircle, X } from 'lucide-react'

const MATERIAL_TYPES = [
  { value: 'syllabus', label: 'Syllabus', color: 'bg-blue-100 text-blue-700', icon: '📚' },
  { value: 'notes', label: 'Notes', color: 'bg-purple-100 text-purple-700', icon: '📝' },
  { value: 'question_paper', label: 'Question Paper', color: 'bg-orange-100 text-orange-700', icon: '📄' },
] as const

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

const dropZoneVariants = {
  idle: { 
    scale: 1,
    borderColor: 'rgb(203, 213, 225)',
    backgroundColor: 'rgb(255, 255, 255)'
  },
  dragOver: { 
    scale: 1.02,
    borderColor: 'rgb(16, 185, 129)',
    backgroundColor: 'rgb(236, 253, 245)',
    transition: {
      duration: 0.2
    }
  }
}

export default function Upload() {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [subjectId, setSubjectId] = useState<number | ''>('')
  const [materialType, setMaterialType] = useState<string>('notes')
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  useEffect(() => {
    api.getSubjects().then(setSubjects).catch((e) => setErr(e.message))
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (subjectId === '' || !file) {
      setErr('Please select a subject and choose a file')
      return
    }
    setLoading(true)
    setErr(null)
    setResult(null)
    try {
      const res = await api.upload(Number(subjectId), materialType, file)
      setResult(`Successfully uploaded! ${res.chunks_created} chunks created and indexed.`)
      setFile(null)
      setTimeout(() => setResult(null), 5000)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Upload Study Materials</h1>
        <p className="text-slate-600">
          Upload your syllabus, notes, and past question papers. They'll be indexed and ready for AI-powered Q&A.
        </p>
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
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 flex gap-3 items-start"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
            >
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            </motion.div>
            <div>
              <p className="text-emerald-800 font-medium">Upload Successful</p>
              <p className="text-emerald-700 text-sm">{result}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Form */}
      <motion.form 
        variants={itemVariants}
        onSubmit={submit} 
        className="space-y-6 bg-white rounded-xl border border-slate-200 p-8 shadow-sm"
        whileHover={{ boxShadow: "0 10px 40px -15px rgba(0, 0, 0, 0.1)" }}
        transition={{ duration: 0.3 }}
      >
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
          {subjects.length === 0 && (
            <p className="text-sm text-slate-500 mt-2">
              No subjects found. Please create a subject first.
            </p>
          )}
        </motion.div>

        {/* Material Type Selection */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <label className="block text-sm font-semibold text-slate-900 mb-3">
            Material Type
          </label>
          <div className="grid grid-cols-3 gap-3">
            {MATERIAL_TYPES.map((t, index) => (
              <motion.button
                key={t.value}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                onClick={() => setMaterialType(t.value)}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className={`relative p-4 rounded-lg border-2 font-medium text-center transition-all ${
                  materialType === t.value
                    ? `border-emerald-500 ${t.color}`
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <AnimatePresence>
                  {materialType === t.value && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center"
                    >
                      <CheckCircle className="w-3 h-3" />
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.div 
                  className="text-2xl mb-1"
                  animate={materialType === t.value ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.3 }}
                >
                  {t.icon}
                </motion.div>
                <div className="text-sm">{t.label}</div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* File Upload */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <label className="block text-sm font-semibold text-slate-900 mb-3">
            Choose File
          </label>
          <motion.div
            variants={dropZoneVariants}
            animate={dragActive ? 'dragOver' : 'idle'}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className="relative border-2 border-dashed rounded-xl p-8 cursor-pointer"
          >
            <div className="flex flex-col items-center justify-center text-center">
              <motion.div 
                className="p-3 bg-slate-100 rounded-lg mb-3"
                animate={dragActive ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <UploadIcon className="w-6 h-6 text-slate-600" />
              </motion.div>
              <h3 className="font-semibold text-slate-900 mb-1">
                Drag and drop your file
              </h3>
              <p className="text-sm text-slate-600 mb-4">
                or click to browse (PDF, PPT, PPTX)
              </p>
              <input
                type="file"
                accept=".pdf,.ppt,.pptx"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <AnimatePresence>
                {file && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.9 }}
                    className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-lg"
                  >
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span className="text-sm font-medium text-emerald-700">{file.name}</span>
                    <motion.button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                      }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      className="ml-2 p-1 hover:bg-emerald-200 rounded"
                    >
                      <X className="w-3 h-3 text-emerald-600" />
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>

        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={loading || subjectId === '' || !file}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all hover:shadow-md"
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
                Uploading...
              </motion.div>
            ) : (
              <motion.span
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                Upload Material
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </motion.form>

      {/* Info Section */}
      <motion.div 
        variants={itemVariants}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {[
          {
            title: 'Syllabus',
            description: 'Upload course syllabus to extract units and topics',
            icon: '📚',
          },
          {
            title: 'Notes',
            description: 'Add your study notes for quick reference',
            icon: '📝',
          },
          {
            title: 'Question Papers',
            description: 'Include past papers to generate practice exams',
            icon: '📄',
          },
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
            className="bg-slate-50 rounded-lg border border-slate-200 p-5 text-center"
          >
            <motion.div 
              className="text-3xl mb-3"
              whileHover={{ scale: 1.2, rotate: 10 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              {item.icon}
            </motion.div>
            <h3 className="font-semibold text-slate-900 mb-1">{item.title}</h3>
            <p className="text-sm text-slate-600">{item.description}</p>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
