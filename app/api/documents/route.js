import { NextRequest, NextResponse } from 'next/server'
import { getQdrantClient } from '@/lib/qdrant-client'

export async function GET() {
  try {
    const client = getQdrantClient()

    // Get collection info
    const collectionName = 'documents'
    const collection = await client.getCollection(collectionName)

    if (!collection) {
      return NextResponse.json({ documents: [] })
    }

    // Get all points with their payloads
    const results = await client.scroll(collectionName, {
      limit: 1000,
      with_payload: true,
      with_vector: false
    })

    // Group chunks by document
    const documentsMap = new Map()

    results.points.forEach(point => {
      const { document_id, filename, type, uploadedAt, url, title } = point.payload

      if (!documentsMap.has(document_id)) {
        documentsMap.set(document_id, {
          id: document_id,
          filename: filename || title,
          type,
          uploadedAt,
          url,
          chunkCount: 0
        })
      }

      documentsMap.get(document_id).chunkCount++
    })

    const documents = Array.from(documentsMap.values())
      .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))

    return NextResponse.json({ documents })

  } catch (error) {
    console.error('Error fetching documents:', error)
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}

export async function DELETE() {
  try {
    const client = getQdrantClient()
    const collectionName = 'documents'

    // Delete entire collection
    await client.deleteCollection(collectionName)

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error clearing documents:', error)
    return NextResponse.json(
      { error: 'Failed to clear documents' },
      { status: 500 }
    )
  }
}
