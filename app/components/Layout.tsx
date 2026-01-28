import { Link } from 'react-router';
import { useEffect } from 'react';
import { useFileStore } from '~/store/fileStore';

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

interface LayoutProps {
    children: React.ReactNode;
}

export function AppLayout({ children }: LayoutProps) {
    const { getUsedSpace, getFreeSpace, getSpacePercentage, maxSpace, setStorageEstimate } = useFileStore();

    // Fetch real storage estimate from browser
    useEffect(() => {
        async function fetchStorageEstimate() {
            if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
                try {
                    const estimate = await navigator.storage.estimate();
                    if (estimate.quota && estimate.usage !== undefined) {
                        setStorageEstimate(estimate.quota, estimate.usage);
                    }
                } catch (error) {
                    console.warn('Could not get storage estimate:', error);
                }
            }
        }
        fetchStorageEstimate();
    }, [setStorageEstimate]);

    const usedSpace = getUsedSpace();
    const freeSpace = getFreeSpace();
    const percentage = getSpacePercentage();

    return (
        <div className="min-h-screen animated-gradient">
            {/* Floating Navigation */}
            <div className="sticky top-0 z-50 px-4 pt-4">
                <nav className="navbar liquid-glass rounded-2xl mx-auto max-w-7xl shadow-2xl">
                    <div className="flex-1">
                        <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-cyan-400 flex items-center justify-center shadow-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <span className="text-2xl font-bold gradient-text">FileHooker</span>
                        </Link>
                    </div>

                    {/* Storage Stats */}
                    <div className="flex-none hidden md:flex items-center gap-6">
                        <div className="flex items-center gap-4 bg-base-100/10 px-4 py-2 rounded-xl border border-white/10">
                            <div className="text-sm">
                                <span className="text-white/60">Used: </span>
                                <span className="text-cyan-400 font-semibold">{formatBytes(usedSpace)}</span>
                            </div>
                            <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full progress-bar rounded-full transition-all duration-500"
                                    style={{ width: `${Math.min(percentage, 100)}%` }}
                                />
                            </div>
                            <div className="text-sm">
                                <span className="text-white/60">Free: </span>
                                <span className="text-emerald-400 font-semibold">{formatBytes(freeSpace)}</span>
                            </div>
                        </div>

                        <Link to="/admin" className="btn btn-ghost btn-sm text-white/70 hover:text-white hover:bg-white/10">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Admin
                        </Link>
                    </div>

                    {/* Mobile Menu */}
                    <div className="flex-none md:hidden">
                        <div className="dropdown dropdown-end">
                            <label tabIndex={0} className="btn btn-ghost btn-circle text-white">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </label>
                            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-4 shadow-2xl bg-base-300/90 glass-panel rounded-2xl w-64 border border-white/10">
                                <li className="mb-2">
                                    <div className="flex flex-col gap-2 p-2 bg-base-100/20 rounded-xl">
                                        <div className="text-xs text-white/60">Storage</div>
                                        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full progress-bar rounded-full"
                                                style={{ width: `${Math.min(percentage, 100)}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs">
                                            <span className="text-cyan-400">{formatBytes(usedSpace)}</span>
                                            <span className="text-white/40">of {formatBytes(maxSpace)}</span>
                                        </div>
                                    </div>
                                </li>
                                <li>
                                    <Link to="/admin" className="flex items-center gap-2 text-white/80">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                        Admin Portal
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </nav>
            </div>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                {children}
            </main>

            {/* Floating Footer */}
            <div className="px-4 pb-4">
                <footer className="footer footer-center p-6 liquid-glass rounded-2xl mx-auto max-w-7xl text-white/60 shadow-2xl">
                    <div>
                        <p>© 2024 FileHooker - Share files with style ✨</p>
                    </div>
                </footer>
            </div>
        </div>
    );
}
