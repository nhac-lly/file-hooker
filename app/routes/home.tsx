import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router';
import type { Route } from './+types/home';
import { AppLayout } from '~/components/Layout';
import { useFileStore } from '~/store/fileStore';

export function meta({ }: Route.MetaArgs) {
  return [
    { title: 'FileHooker - Share Files Instantly' },
    { name: 'description', content: 'Upload and share files instantly with beautiful shareable links. Fast, secure, and stylish file sharing.' },
  ];
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType.startsWith('video/')) return '🎬';
  if (mimeType.startsWith('audio/')) return '🎵';
  if (mimeType.includes('pdf')) return '📕';
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return '📦';
  if (mimeType.includes('text') || mimeType.includes('document')) return '📄';
  return '📁';
}

export default function Home() {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<{ id: string; name: string; link: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addFile = useFileStore((state) => state.addFile);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const simulateUpload = async (file: File): Promise<string> => {
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      setUploadProgress(i);
    }

    // Save file to store
    const fileId = addFile({
      originalName: file.name,
      mimeType: file.type || 'application/octet-stream',
      size: file.size,
    });

    // Store actual file data in localStorage (for demo purposes)
    // In production, you'd upload to a server
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem(`file-data-${fileId}`, reader.result as string);
    };
    reader.readAsDataURL(file);

    setIsUploading(false);
    return fileId;
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const fileId = await simulateUpload(file);
      const link = `${window.location.origin}/file/${fileId}`;
      setUploadedFile({ id: fileId, name: file.name, link });
    }
  }, [addFile]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const fileId = await simulateUpload(file);
      const link = `${window.location.origin}/file/${fileId}`;
      setUploadedFile({ id: fileId, name: file.name, link });
    }
  };

  const copyToClipboard = async () => {
    if (uploadedFile) {
      await navigator.clipboard.writeText(uploadedFile.link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNewUpload = () => {
    setUploadedFile(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center min-h-[70vh]">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 gradient-text float-animation">
            Share Files Instantly
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Drop your files and get a beautiful shareable link in seconds.
            Fast, secure, and always available.
          </p>
        </div>

        {/* Upload Area */}
        {!uploadedFile ? (
          <div className="w-full max-w-2xl">
            <div
              className={`drop-zone liquid-glass rounded-3xl p-12 text-center cursor-pointer transition-all duration-300 ${isDragging ? 'active scale-105' : ''
                } ${isUploading ? 'pointer-events-none' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
              />

              {isUploading ? (
                <div className="space-y-6">
                  <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center animate-pulse">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xl text-white mb-4">Uploading...</p>
                    <div className="w-full max-w-xs mx-auto h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full progress-bar rounded-full transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-white/60 mt-2">{uploadProgress}%</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className={`w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 border-2 border-dashed border-violet-400/50 flex items-center justify-center transition-all duration-300 ${isDragging ? 'scale-110 border-violet-400' : ''}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-12 w-12 text-violet-400 transition-all duration-300 ${isDragging ? 'scale-110' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-2xl text-white mb-2">
                      {isDragging ? 'Drop it here!' : 'Drag & Drop your file'}
                    </p>
                    <p className="text-white/50">or click to browse</p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 text-sm text-white/40">
                    <span className="px-3 py-1 bg-white/5 rounded-full">Images</span>
                    <span className="px-3 py-1 bg-white/5 rounded-full">Videos</span>
                    <span className="px-3 py-1 bg-white/5 rounded-full">Documents</span>
                    <span className="px-3 py-1 bg-white/5 rounded-full">Archives</span>
                    <span className="px-3 py-1 bg-white/5 rounded-full">Any file</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Success State */
          <div className="w-full max-w-2xl">
            <div className="liquid-glass rounded-3xl p-8 border border-emerald-500/30">
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center pulse-glow">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Upload Complete!</h2>
                <p className="text-white/60">Your file is ready to share</p>
              </div>

              <div className="bg-base-100/20 rounded-2xl p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-4xl">{getFileIcon('application/octet-stream')}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-lg font-semibold text-white truncate">{uploadedFile.name}</p>
                    <p className="text-sm text-white/50">Ready to share</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={uploadedFile.link}
                    readOnly
                    className="input input-bordered flex-1 bg-white/5 border-white/20 text-white text-sm"
                  />
                  <button
                    onClick={copyToClipboard}
                    className={`btn ${copied ? 'btn-success' : 'btn-primary'} gap-2`}
                  >
                    {copied ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy Link
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Link
                  to={`/file/${uploadedFile.id}`}
                  className="btn btn-outline btn-primary gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View File
                </Link>
                <button
                  onClick={handleNewUpload}
                  className="btn btn-ghost text-white/60 hover:text-white gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Upload Another
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full max-w-4xl">
          <div className="file-card liquid-glass-violet rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Lightning Fast</h3>
            <p className="text-white/50 text-sm">Upload and share in seconds. No waiting, no hassle.</p>
          </div>

          <div className="file-card liquid-glass-cyan rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Always Available</h3>
            <p className="text-white/50 text-sm">Files are never deleted. Access them anytime, anywhere.</p>
          </div>

          <div className="file-card liquid-glass rounded-2xl p-6">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Easy Sharing</h3>
            <p className="text-white/50 text-sm">Get a beautiful link to share with anyone instantly.</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
