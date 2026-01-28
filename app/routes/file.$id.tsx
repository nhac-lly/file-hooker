import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Route } from './+types/file.$id';
import { AppLayout } from '~/components/Layout';
import { useFileStore } from '~/store/fileStore';

export function meta({ params }: Route.MetaArgs) {
    return [
        { title: `FileHooker - View File` },
        { name: 'description', content: 'View and download your shared file.' },
    ];
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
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

function getFileTypeLabel(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'Image';
    if (mimeType.startsWith('video/')) return 'Video';
    if (mimeType.startsWith('audio/')) return 'Audio';
    if (mimeType.includes('pdf')) return 'PDF Document';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'Archive';
    if (mimeType.includes('text')) return 'Text File';
    return 'File';
}

export default function FilePage() {
    const { id } = useParams();
    const { getFile, incrementDownloadCount } = useFileStore();
    const [file, setFile] = useState(getFile(id || ''));
    const [isDownloading, setIsDownloading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);
    const [isHydrated, setIsHydrated] = useState(false);

    // Wait for client-side hydration before checking if file exists
    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (id && isHydrated) {
            const foundFile = getFile(id);
            setFile(foundFile);

            // Try to get file preview for images
            if (foundFile && foundFile.mimeType.startsWith('image/')) {
                const fileData = localStorage.getItem(`file-data-${id}`);
                if (fileData) {
                    setPreview(fileData);
                }
            }
        }
    }, [id, getFile, isHydrated]);

    const handleDownload = async () => {
        if (!file || !id) return;

        setIsDownloading(true);

        // Get file data from localStorage
        const fileData = localStorage.getItem(`file-data-${id}`);

        if (fileData) {
            try {
                // Parse the data URL to get the actual data
                const [header, base64Data] = fileData.split(',');
                const mimeMatch = header.match(/data:([^;]+)/);
                const mimeType = mimeMatch ? mimeMatch[1] : file.mimeType;

                // Convert base64 to binary
                const binaryString = atob(base64Data);
                const bytes = new Uint8Array(binaryString.length);
                for (let i = 0; i < binaryString.length; i++) {
                    bytes[i] = binaryString.charCodeAt(i);
                }

                // Create blob with proper MIME type
                const blob = new Blob([bytes], { type: mimeType });

                // Get file extension for save dialog
                const fileName = file.originalName;
                const ext = fileName.includes('.') ? fileName.split('.').pop() : '';

                // Try using File System Access API first (modern browsers)
                if ('showSaveFilePicker' in window) {
                    try {
                        const handle = await (window as any).showSaveFilePicker({
                            suggestedName: fileName,
                            types: ext ? [{
                                description: 'File',
                                accept: { [mimeType]: [`.${ext}`] }
                            }] : undefined
                        });
                        const writable = await handle.createWritable();
                        await writable.write(blob);
                        await writable.close();
                    } catch (err: any) {
                        // User cancelled the save dialog
                        if (err.name !== 'AbortError') {
                            throw err;
                        }
                    }
                } else {
                    // Fallback: Create an anchor element with explicit download
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = fileName;
                    // This helps in some browsers
                    a.setAttribute('download', fileName);
                    a.style.display = 'none';
                    document.body.appendChild(a);

                    // Use a timeout to ensure the element is in the DOM
                    await new Promise(resolve => setTimeout(resolve, 0));
                    a.click();

                    // Clean up after a delay
                    setTimeout(() => {
                        document.body.removeChild(a);
                        URL.revokeObjectURL(url);
                    }, 1000);
                }

                // Increment download count
                incrementDownloadCount(id);

                // Update local file state
                setFile(getFile(id));
            } catch (error) {
                console.error('Download failed:', error);
            }
        }

        setTimeout(() => setIsDownloading(false), 1000);
    };

    const copyLink = async () => {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Show loading state while hydrating
    if (!isHydrated) {
        return (
            <AppLayout>
                <div className="max-w-4xl mx-auto">
                    <div className="bg-base-100/10 glass-panel rounded-3xl p-8 mb-6 border border-white/10 animate-pulse">
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                            <div className="w-32 h-32 rounded-2xl bg-white/10"></div>
                            <div className="flex-1 space-y-4">
                                <div className="h-8 bg-white/10 rounded w-3/4"></div>
                                <div className="flex gap-3">
                                    <div className="h-6 bg-white/10 rounded-full w-20"></div>
                                    <div className="h-6 bg-white/10 rounded-full w-24"></div>
                                    <div className="h-6 bg-white/10 rounded-full w-28"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (!file) {
        return (
            <AppLayout>
                <div className="flex flex-col items-center justify-center min-h-[70vh]">
                    <div className="text-center">
                        <div className="text-8xl mb-6">😕</div>
                        <h1 className="text-4xl font-bold text-white mb-4">File Not Found</h1>
                        <p className="text-white/60 mb-8 max-w-md">
                            The file you're looking for doesn't exist or may have been removed.
                        </p>
                        <Link to="/" className="btn btn-primary btn-lg gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                            </svg>
                            Go Home
                        </Link>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="max-w-4xl mx-auto">
                {/* File Header */}
                <div className="bg-base-100/10 glass-panel rounded-3xl p-8 mb-6 border border-white/10">
                    <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                        {/* File Icon/Preview */}
                        <div className="flex-shrink-0">
                            {preview ? (
                                <div className="w-32 h-32 rounded-2xl overflow-hidden bg-white/5 border border-white/10">
                                    <img src={preview} alt={file.originalName} className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 flex items-center justify-center border border-white/10">
                                    <span className="text-6xl">{getFileIcon(file.mimeType)}</span>
                                </div>
                            )}
                        </div>

                        {/* File Info */}
                        <div className="flex-1 min-w-0">
                            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 break-all">
                                {file.originalName}
                            </h1>
                            <div className="flex flex-wrap gap-3 text-sm">
                                <span className="px-3 py-1 bg-violet-500/20 text-violet-300 rounded-full">
                                    {getFileTypeLabel(file.mimeType)}
                                </span>
                                <span className="px-3 py-1 bg-cyan-500/20 text-cyan-300 rounded-full">
                                    {formatBytes(file.size)}
                                </span>
                                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full">
                                    {file.downloadCount} downloads
                                </span>
                            </div>
                        </div>

                        {/* Download Button */}
                        <div className="flex-shrink-0 w-full md:w-auto">
                            <button
                                onClick={handleDownload}
                                disabled={isDownloading}
                                className="btn btn-primary btn-lg w-full md:w-auto gap-2 shadow-lg shadow-violet-500/25"
                            >
                                {isDownloading ? (
                                    <>
                                        <span className="loading loading-spinner"></span>
                                        Downloading...
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                        Download
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* File Metadata */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            File Details
                        </h2>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-white/50">File Name</span>
                                <span className="text-white font-medium text-right max-w-[60%] truncate">{file.originalName}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-white/50">Type</span>
                                <span className="text-white font-medium">{file.mimeType}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-white/50">Size</span>
                                <span className="text-white font-medium">{formatBytes(file.size)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-white/50">File ID</span>
                                <span className="text-white/60 font-mono text-sm">{file.id.slice(0, 8)}...</span>
                            </div>
                        </div>
                    </div>

                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Statistics
                        </h2>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-white/50">Uploaded</span>
                                <span className="text-white font-medium">{formatDate(file.uploadedAt)}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-white/50">Downloads</span>
                                <span className="text-white font-medium">{file.downloadCount}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-white/50">Status</span>
                                <span className="badge badge-success gap-1">
                                    <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
                                    Available
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Share Section */}
                <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                        </svg>
                        Share this file
                    </h2>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={typeof window !== 'undefined' ? window.location.href : ''}
                            readOnly
                            className="input input-bordered flex-1 bg-white/5 border-white/20 text-white"
                        />
                        <button onClick={copyLink} className={`btn ${copied ? 'btn-success' : 'btn-primary'} gap-2`}>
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

                {/* Back Button */}
                <div className="mt-8 text-center">
                    <Link to="/" className="btn btn-ghost text-white/60 hover:text-white gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Upload More Files
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
