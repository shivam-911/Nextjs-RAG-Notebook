import { QdrantClient } from '@qdrant/js-client-rest'

let client = null

export function getQdrantClient() {
  if (!client) {
    if (!process.env.QDRANT_URL || !process.env.QDRANT_API_KEY) {
      throw new Error('QDRANT_URL and QDRANT_API_KEY must be set in environment variables')
    }

    client = new QdrantClient({
      url: process.env.QDRANT_URL,
      apiKey: process.env.QDRANT_API_KEY,
    })
  }

  return client
}

export async function ensureCollection(collectionName = 'documents') {
  const client = getQdrantClient()

  try {
    // Check if collection exists
    await client.getCollection(collectionName)
  } catch (error) {
    // Collection doesn't exist, create it
    console.log(`Creating collection: ${collectionName}`)
    await client.createCollection(collectionName, {
      vectors: {
        size: 1536, // OpenAI text-embedding-3-small dimension
        distance: 'Cosine'
      },
      optimizers_config: {
        default_segment_number: 2
      },
      replication_factor: 1
    })
  }

  return client
}
