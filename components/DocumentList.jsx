
'use client'

import { useState, useEffect } from 'react'
import { FileText, Globe, Trash2, Calendar, Hash } from 'lucide-react'

export default function DocumentList() {
  const [documents, setDocuments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDocuments = async () => {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/documents')
      const data = await response.json()

      if (response.ok) {
        setDocuments(data.documents || [])
      } else {
        setError(data.error || 'Failed to load documents')
      }
    } catch (error) {
      console.error('Error loading documents:', error)
      setError('Failed to load documents')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadDocuments()

    // Listen for document updates
    const handleDocumentsUpdated = () => {
      loadDocuments()
    }

    window.addEventListener('documentsUpdated', handleDocumentsUpdated)
    return () => {
      window.removeEventListener('documentsUpdated', handleDocumentsUpdated)
    }
  }, [])

  const deleteDocument = async (documentId) => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return
    }

    try {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setDocuments(documents.filter(doc => doc.id !== documentId))
      } else {
        const data = await response.json()
        setError(data.error || 'Failed to delete document')
      }
    } catch (error) {
      console.error('Error deleting document:', error)
      setError('Failed to delete document')
    }
  }

  const clearAllDocuments = async () => {
    if (!confirm('Are you sure you want to delete all documents? This cannot be undone.')) {
      return
    }

    try {
      const response = await fetch('/api/documents', {
        method: 'DELETE'
      })

      if (response.ok) {
        setDocuments([])
      } else {
        const data = await response.json()
        setError(data.error || 'Failed to clear documents')
      }
    } catch (error) {
      console.error('Error clearing documents:', error)
      setError('Failed to clear documents')
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getFileIcon = (type, url) => {
    if (url) return Globe
    if (type === 'application/pdf') return FileText
    if (type === 'image/svg+xml') return FileText
    return FileText
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Documents</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Documents ({documents.length})
        </h2>
        {documents.length > 0 && (
          <button
            onClick={clearAllDocuments}
            className="text-sm text-red-600 hover:text-red-700 flex items-center space-x-1"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
          {error}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No documents uploaded yet</p>
          <p className="text-sm mt-1">Upload PDF files, SVG files, or add website URLs to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => {
            const FileIcon = getFileIcon(doc.type, doc.url)

            return (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-md hover:bg-gray-50"
              >
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  <FileIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {doc.filename}
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(doc.uploadedAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Hash className="h-3 w-3" />
                        <span>{doc.chunkCount} chunks</span>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => deleteDocument(doc.id)}
                  className="text-gray-400 hover:text-red-600 p-1"
                  title="Delete document"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
