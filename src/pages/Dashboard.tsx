import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type AnalyticsResponse } from '../api'
import {
  BookOpen,
  MessageSquare,
  FileText,
  Upload,
  TrendingDown,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('Dashboard: Starting analytics fetch...')
    setLoading(true)
    
    api.getAnalytics()
      .then((response) => {
        console.log('Dashboard: Got analytics:', response)
        setData(response)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Dashboard: Failed to load:', err)
        setError(err.message || 'Failed to load dashboard')
        setLoading(false)
      })
  }, [])

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="text-red-800 font-medium">Error loading dashboard</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <p className="text-red-600 text-xs mt-2">
              Make sure backend is running: http://localhost:8000
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Safe data with defaults
  const stats = data || {
    total_subjects: 0,
    total_attempts: 0,
    weak_topics: [],
    revision_suggestion: null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Welcome to Budbot</h1>
        <p className="text-slate-600 mt-1">Your personal AI study companion</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-6 text-white">
          <p className="text-emerald-100 text-sm font-medium">Total Subjects</p>
          <p className="text-4xl font-bold mt-2">{stats.total_subjects}</p>
          <p className="text-emerald-100 text-xs mt-1">courses</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <p className="text-blue-100 text-sm font-medium">Exam Attempts</p>
          <p className="text-4xl font-bold mt-2">{stats.total_attempts}</p>
          <p className="text-blue-100 text-xs mt-1">practice sessions</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <p className="text-purple-100 text-sm font-medium">Status</p>
          <p className="text-3xl font-bold mt-2">Active</p>
          <p className="text-purple-100 text-xs mt-1">ready to use</p>
        </div>
      </div>

      {/* Revision Suggestion */}
      {stats.revision_suggestion && (
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded-lg p-4">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-900">Study Recommendation</h3>
              <p className="text-amber-800 text-sm mt-1">{stats.revision_suggestion}</p>
              <Link
                to="/weak"
                className="inline-flex items-center gap-1 text-amber-700 text-sm font-medium mt-2 hover:text-amber-800"
              >
                View weak areas <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <Link to="/subjects" className="no-underline">
            <div className="bg-white border border-slate-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
              <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <p className="font-medium text-slate-900 text-sm">Subjects</p>
            </div>
          </Link>

          <Link to="/upload" className="no-underline">
            <div className="bg-white border border-slate-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
              <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Upload className="w-5 h-5 text-purple-600" />
              </div>
              <p className="font-medium text-slate-900 text-sm">Upload</p>
            </div>
          </Link>

          <Link to="/chat" className="no-underline">
            <div className="bg-white border border-slate-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
              <div className="bg-emerald-100 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <MessageSquare className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="font-medium text-slate-900 text-sm">Chat</p>
            </div>
          </Link>

          <Link to="/exam" className="no-underline">
            <div className="bg-white border border-slate-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
              <div className="bg-orange-100 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <FileText className="w-5 h-5 text-orange-600" />
              </div>
              <p className="font-medium text-slate-900 text-sm">Exam</p>
            </div>
          </Link>

          <Link to="/weak" className="no-underline">
            <div className="bg-white border border-slate-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
              <div className="bg-pink-100 w-10 h-10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <TrendingDown className="w-5 h-5 text-pink-600" />
              </div>
              <p className="font-medium text-slate-900 text-sm">Weak Areas</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Getting Started */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Getting Started</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-2">1</div>
            <h3 className="font-semibold text-slate-900">Create Subjects</h3>
            <p className="text-sm text-slate-600 mt-1">Add your courses like DBMS, OS, etc.</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-2">2</div>
            <h3 className="font-semibold text-slate-900">Upload Materials</h3>
            <p className="text-sm text-slate-600 mt-1">Upload PDFs, notes, question papers</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-2">3</div>
            <h3 className="font-semibold text-slate-900">Ask Questions</h3>
            <p className="text-sm text-slate-600 mt-1">Chat with AI about your materials</p>
          </div>

          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm mb-2">4</div>
            <h3 className="font-semibold text-slate-900">Track Progress</h3>
            <p className="text-sm text-slate-600 mt-1">Monitor weak areas and improve</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="bg-emerald-50 rounded-lg border border-emerald-200 p-6 text-center">
        <h3 className="text-lg font-bold text-slate-900">Ready to get started?</h3>
        <p className="text-slate-600 text-sm mt-1 mb-4">Upload your first material or create a subject</p>
        <div className="flex gap-3 justify-center">
          <Link 
            to="/upload"
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
          >
            Upload Materials
          </Link>
          <Link 
            to="/subjects"
            className="px-4 py-2 bg-white border border-emerald-600 text-emerald-600 rounded-lg font-medium hover:bg-emerald-50 transition-colors"
          >
            Manage Subjects
          </Link>
        </div>
      </div>
    </div>
  )
}
