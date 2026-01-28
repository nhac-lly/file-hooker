import { Link } from 'react-router';
import type { Route } from './+types/admin';
import { AppLayout } from '~/components/Layout';
import { useFileStore } from '~/store/fileStore';

export function meta({ }: Route.MetaArgs) {
    return [
        { title: 'FileHooker - Admin Portal' },
        { name: 'description', content: 'Manage all uploaded files in the FileHooker admin portal.' },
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
        month: 'short',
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

export default function Admin() {
    const { getAllFiles, getUsedSpace, getFreeSpace, maxSpace } = useFileStore();
    const files = getAllFiles();
    const totalFiles = files.length;
    const totalDownloads = files.reduce((acc, file) => acc + file.downloadCount, 0);
    const usedSpace = getUsedSpace();
    const freeSpace = getFreeSpace();

    return (
        <AppLayout>
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold gradient-text mb-2">Admin Portal</h1>
                    <p className="text-white/60">Manage and monitor all uploaded files</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{totalFiles}</p>
                                <p className="text-white/50 text-sm">Total Files</p>
                            </div>
                        </div>
                    </div>

                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{totalDownloads}</p>
                                <p className="text-white/50 text-sm">Downloads</p>
                            </div>
                        </div>
                    </div>

                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{formatBytes(usedSpace)}</p>
                                <p className="text-white/50 text-sm">Used Space</p>
                            </div>
                        </div>
                    </div>

                    <div className="file-card bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-white">{formatBytes(freeSpace)}</p>
                                <p className="text-white/50 text-sm">Free Space</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Storage Progress */}
                <div className="bg-base-100/10 glass-panel rounded-2xl p-6 border border-white/10 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold text-white">Storage Usage</h2>
                        <span className="text-white/60">
                            {formatBytes(usedSpace)} / {formatBytes(maxSpace)}
                        </span>
                    </div>
                    <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className="h-full progress-bar rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((usedSpace / maxSpace) * 100, 100)}%` }}
                        />
                    </div>
                    <p className="text-white/40 text-sm mt-2">
                        {((usedSpace / maxSpace) * 100).toFixed(2)}% used
                    </p>
                </div>

                {/* Files Table */}
                <div className="bg-base-100/10 glass-panel rounded-2xl border border-white/10 overflow-hidden">
                    <div className="p-6 border-b border-white/10">
                        <h2 className="text-xl font-semibold text-white">All Files</h2>
                    </div>

                    {files.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="text-6xl mb-4">📭</div>
                            <h3 className="text-xl text-white mb-2">No files yet</h3>
                            <p className="text-white/50 mb-6">Upload your first file to get started</p>
                            <Link to="/" className="btn btn-primary">
                                Upload Files
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="table table-zebra w-full">
                                <thead>
                                    <tr className="text-white/60 border-b border-white/10">
                                        <th className="bg-transparent">File</th>
                                        <th className="bg-transparent">Type</th>
                                        <th className="bg-transparent">Size</th>
                                        <th className="bg-transparent">Uploaded</th>
                                        <th className="bg-transparent">Downloads</th>
                                        <th className="bg-transparent">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {files.map((file) => (
                                        <tr key={file.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="bg-transparent">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl">{getFileIcon(file.mimeType)}</span>
                                                    <div className="max-w-xs">
                                                        <p className="text-white font-medium truncate">{file.originalName}</p>
                                                        <p className="text-white/40 text-xs font-mono truncate">{file.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="bg-transparent">
                                                <span className="text-white/60 text-sm">{file.mimeType}</span>
                                            </td>
                                            <td className="bg-transparent">
                                                <span className="text-white/60">{formatBytes(file.size)}</span>
                                            </td>
                                            <td className="bg-transparent">
                                                <span className="text-white/60 text-sm">{formatDate(file.uploadedAt)}</span>
                                            </td>
                                            <td className="bg-transparent">
                                                <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 font-medium text-sm">{file.downloadCount}</span>
                                            </td>
                                            <td className="bg-transparent">
                                                <div className="flex gap-2">
                                                    <Link
                                                        to={`/file/${file.id}`}
                                                        className="btn btn-ghost btn-sm text-cyan-400 hover:text-cyan-300"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </Link>
                                                    <button
                                                        onClick={() => navigator.clipboard.writeText(`${window.location.origin}/file/${file.id}`)}
                                                        className="btn btn-ghost btn-sm text-violet-400 hover:text-violet-300"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Back Button */}
                <div className="mt-8 text-center">
                    <Link to="/" className="btn btn-ghost text-white/60 hover:text-white gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Upload
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
