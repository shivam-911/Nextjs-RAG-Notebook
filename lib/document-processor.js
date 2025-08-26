import { extractTextFromPDF } from './pdf-processor'
import { extractTextFromSVG } from './svg-processor'
import { scrapeWebsite } from './web-scraper'
import { generateEmbedding } from './openai'
import { ensureCollection } from './qdrant-client'
import { chunkText } from './utils'
import { v4 as uuidv4 } from 'uuid'

export async function processDocument(buffer, mimeType, filename) {
  let text = ''

  switch (mimeType) {
    case 'application/pdf':
      text = await extractTextFromPDF(buffer)
      break
    case 'image/svg+xml':
      text = extractTextFromSVG(buffer)
      break
    default:
      throw new Error(`Unsupported file type: ${mimeType}`)
  }

  if (!text || text.trim().length === 0) {
    throw new Error('No text content found in document')
  }

  return text
}

export async function generateEmbeddings(text, metadata) {
  const client = await ensureCollection()
  const documentId = uuidv4()

  // Chunk the text
  const chunks = chunkText(text, 800, 100) // 800 chars with 100 char overlap

  if (chunks.length === 0) {
    throw new Error('No text chunks generated')
  }

  const points = []

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]

    try {
      // Generate embedding for this chunk
      const embedding = await generateEmbedding(chunk)

      const point = {
        id: uuidv4(),
        vector: embedding,
        payload: {
          text: chunk,
          document_id: documentId,
          chunk_index: i,
          chunk_count: chunks.length,
          ...metadata
        }
      }

      points.push(point)

    } catch (error) {
      console.error(`Error processing chunk ${i}:`, error)
      throw error
    }
  }

  // Upload points to Qdrant
  const collectionName = 'documents'
  await client.upsert(collectionName, {
    wait: true,
    points: points
  })

  console.log(`Stored ${points.length} chunks for document: ${metadata.filename}`)
  return documentId
}

export async function searchSimilarChunks(query, limit = 5) {
  try {
    const client = await ensureCollection()

    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query)

    // Search for similar chunks
    const searchResult = await client.search('documents', {
      vector: queryEmbedding,
      limit: limit,
      with_payload: true,
      score_threshold: 0.7 // Minimum similarity score
    })

    return searchResult

  } catch (error) {
    console.error('Error searching similar chunks:', error)
    return []
  }
}
export { scrapeWebsite } from "./web-scraper";
