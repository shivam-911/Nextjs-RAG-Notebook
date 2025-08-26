import DocumentUpload from "../components/DocumentUpload";
import ChatInterface from "../components/ChatInterface";
import DocumentList from "../components/DocumentList";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">QueryLog</h1>
            <div className="text-sm text-gray-500">
              AI-powered document chat
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Document Upload & Management */}
          <div className="lg:col-span-1 space-y-6">
            <DocumentUpload />
            <DocumentList />
          </div>

          {/* Right Panel - Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface />
          </div>
        </div>
      </main>
    </div>
  );
}
