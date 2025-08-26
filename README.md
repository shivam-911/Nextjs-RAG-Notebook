# NotebookLM Clone - Next.js 15.5

A modern AI-powered document chat application built with Next.js 15.5 that allows users to upload documents and chat with their content using advanced vector search and OpenAI's GPT models.

## Features

- 📄 **Document Upload**: Support for PDF and SVG files via drag & drop
- 🌐 **Website Processing**: Extract and process content from URLs  
- 💬 **AI Chat Interface**: Ask questions about your documents with streaming responses
- 🔍 **Vector Search**: Semantic search through document content using Qdrant
- ⚡ **Real-time Processing**: Live document processing and embedding generation
- 🎨 **Modern UI**: Clean, responsive interface built with Tailwind CSS
- 🔄 **Streaming Responses**: Real-time AI responses for better user experience

## Tech Stack

- **Framework**: Next.js 15.5 with App Router
- **UI**: React 19, Tailwind CSS, Lucide React icons
- **AI/ML**: OpenAI GPT-3.5/4, OpenAI Embeddings  
- **Vector Database**: Qdrant Cloud
- **Document Processing**: PDF2JSON, Cheerio for web scraping
- **Deployment**: Vercel-ready configuration

## Getting Started

### Prerequisites

- Node.js 18 or later
- OpenAI API key
- Qdrant Cloud account and API key

### Installation

1. Create a new directory and navigate into it:
```bash
mkdir notebooklm-clone && cd notebooklm-clone
```

2. Create all the project files (use the provided CSV file)

3. Install dependencies:
```bash
npm install
```

4. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:
```
OPENAI_API_KEY=your_openai_api_key_here
QDRANT_URL=your_qdrant_cloud_url_here  
QDRANT_API_KEY=your_qdrant_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
├── app/                    # Next.js 15.5 App Router
│   ├── api/               # API routes
│   │   ├── chat/          # Chat API with streaming
│   │   └── documents/     # Document management APIs
│   ├── globals.css        # Global styles
│   ├── layout.jsx         # Root layout
│   └── page.jsx           # Home page
├── components/            # React components
│   ├── ChatInterface.jsx  # Chat UI component
│   ├── DocumentList.jsx   # Document management
│   ├── DocumentUpload.jsx # File upload interface
│   └── LoadingSpinner.jsx # Loading component
├── lib/                   # Utility libraries
│   ├── document-processor.js # Main document processing
│   ├── openai.js          # OpenAI client configuration
│   ├── pdf-processor.js   # PDF text extraction
│   ├── qdrant-client.js   # Vector database client
│   ├── svg-processor.js   # SVG text extraction
│   ├── utils.js           # Helper utilities
│   ├── web-scraper.js     # Website content extraction
│   └── constants.js       # Application constants
├── next.config.js         # Next.js configuration
├── tailwind.config.js     # Tailwind CSS configuration
└── package.json          # Dependencies and scripts
```

## Usage

### Uploading Documents

1. **File Upload**: Drag and drop PDF or SVG files onto the upload area, or click to select files
2. **Website URLs**: Enter a website URL in the input field to extract and process web content
3. **Processing**: Documents are automatically processed, chunked, and embedded into the vector database

### Chatting with Documents

1. Once documents are uploaded and processed, use the chat interface to ask questions
2. The AI will search through your documents to find relevant information
3. Responses are streamed in real-time and include source attribution

### Document Management

- View all uploaded documents in the document list
- See processing status, upload date, and chunk count
- Delete individual documents or clear all documents

## Environment Variables Setup

You need to set up the following environment variables in your `.env.local` file:

### OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Create an account or log in
3. Navigate to API Keys section
4. Create a new secret key
5. Copy the key and add it to your `.env.local`:
   ```
   OPENAI_API_KEY=sk-your-openai-api-key-here
   ```

### Qdrant Cloud Setup
1. Go to [Qdrant Cloud](https://cloud.qdrant.io/)
2. Create an account and sign in
3. Create a new cluster
4. Note down your cluster URL and API key
5. Add them to your `.env.local`:
   ```
   QDRANT_URL=https://your-cluster-url.qdrant.io
   QDRANT_API_KEY=your-qdrant-api-key-here
   ```

## Deployment

### Vercel Deployment (Recommended)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com) and sign in
3. Import your repository
4. Add your environment variables in the Vercel dashboard
5. Deploy automatically

### Manual Deployment

```bash
npm run build
npm start
```

## API Endpoints

### Documents
- `POST /api/documents/upload` - Upload and process files
- `POST /api/documents/url` - Process website URLs
- `GET /api/documents` - List all documents
- `DELETE /api/documents` - Clear all documents
- `DELETE /api/documents/[id]` - Delete specific document

### Chat
- `POST /api/chat` - Chat with streaming response

## Features in Detail

### Document Processing
- **PDF Processing**: Extracts text from multi-page PDFs using PDF2JSON
- **SVG Processing**: Extracts text content from SVG elements
- **Web Scraping**: Intelligently extracts main content from websites
- **Text Chunking**: Splits documents into semantic chunks for better embedding

### Vector Search
- Uses OpenAI's text-embedding-3-small model for high-quality embeddings
- Stores embeddings in Qdrant vector database for fast similarity search
- Implements semantic search with configurable similarity thresholds

### Chat Interface
- Real-time streaming responses from OpenAI GPT models
- Context-aware conversations using retrieved document chunks
- Source attribution showing which documents informed each response

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

If you encounter any issues:
1. Check that all environment variables are set correctly
2. Ensure your OpenAI account has sufficient credits
3. Verify your Qdrant cluster is running
4. Check the console for any error messages

For additional help, create an issue in the GitHub repository.
