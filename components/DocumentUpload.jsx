
'use client'

import { useState, useCallback } from 'react'
import { Upload, Link2, FileText, AlertCircle } from 'lucide-react'

export default function DocumentUpload() {
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [url, setUrl] = useState('')
  const [uploadResults, setUploadResults] = useState([])

  const handleDrag = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }, [])

  const handleFiles = async (files) => {
    if (files.length === 0) return

    setIsUploading(true)
    setUploadResults([])

    const formData = new FormData()
    files.forEach(file => {
      formData.append('files', file)
    })

    try {
      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()
      setUploadResults(data.results || [])

      // Trigger document list refresh
      window.dispatchEvent(new CustomEvent('documentsUpdated'))

    } catch (error) {
      console.error('Upload error:', error)
      setUploadResults([{
        filename: 'Upload Error',
        error: 'Failed to upload files. Please try again.'
      }])
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileInput = (e) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files))
    }
  }

  const handleUrlSubmit = async (e) => {
    e.preventDefault()
    if (!url.trim()) return

    setIsUploading(true)
    setUploadResults([])

    try {
      const response = await fetch('/api/documents/url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      })

      const data = await response.json()

      if (data.success) {
        setUploadResults([{
          filename: data.title,
          success: true,
          textLength: data.textLength
        }])
        setUrl('')
      } else {
        setUploadResults([{
          filename: url,
          error: data.error
        }])
      }

      // Trigger document list refresh
      window.dispatchEvent(new CustomEvent('documentsUpdated'))

    } catch (error) {
      console.error('URL processing error:', error)
      setUploadResults([{
        filename: url,
        error: 'Failed to process URL. Please try again.'
      }])
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Documents</h2>

      {/* File Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".pdf,.svg"
          multiple
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isUploading}
        />

        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-sm text-gray-600 mb-2">
          {dragActive ? 'Drop files here' : 'Click to upload or drag and drop'}
        </p>
        <p className="text-xs text-gray-500">
          PDF and SVG files (max 10MB each)
        </p>

        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-sm text-gray-600">Processing...</span>
            </div>
          </div>
        )}
      </div>

      {/* URL Input */}
      <div className="mt-6">
        <form onSubmit={handleUrlSubmit} className="space-y-3">
          <div className="flex space-x-2">
            <div className="flex-1">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Enter website URL to process..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                disabled={isUploading}
              />
            </div>
            <button
              type="submit"
              disabled={isUploading || !url.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <Link2 className="h-4 w-4" />
              <span>Add URL</span>
            </button>
          </div>
        </form>
      </div>

      {/* Upload Results */}
      {uploadResults.length > 0 && (
        <div className="mt-6 space-y-2">
          <h3 className="text-sm font-medium text-gray-700">Upload Results:</h3>
          {uploadResults.map((result, index) => (
            <div
              key={index}
              className={`flex items-start space-x-2 p-3 rounded-md text-sm ${
                result.success
                  ? 'bg-green-50 text-green-800'
                  : 'bg-red-50 text-red-800'
              }`}
            >
              {result.success ? (
                <FileText className="h-4 w-4 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1">
                <div className="font-medium">{result.filename}</div>
                {result.success && result.textLength && (
                  <div className="text-xs mt-1">
                    Extracted {result.textLength} characters
                  </div>
                )}
                {result.error && (
                  <div className="mt-1">{result.error}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
