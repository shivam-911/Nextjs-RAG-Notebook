import { NextRequest, NextResponse } from 'next/server'
import { getQdrantClient } from '@/lib/qdrant-client'

export async function DELETE(request, { params }) {
  try {
    const { id } = await params
    const client = getQdrantClient()
    const collectionName = 'documents'

    // Delete all points with this document_id
    await client.delete(collectionName, {
      filter: {
        must: [
          {
            key: "document_id",
            match: { value: id }
          }
        ]
      }
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error deleting document:', error)
    return NextResponse.json(
      { error: 'Failed to delete document' },
      { status: 500 }
    )
  }
}
