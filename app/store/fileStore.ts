import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export interface FileMetadata {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadedAt: string;
    downloadCount: number;
}

interface FileStore {
    files: FileMetadata[];
    totalUsedSpace: number;
    maxSpace: number; // Default, will be updated with real quota
    storageQuota: number | null; // Actual browser storage quota
    storageUsage: number | null; // Actual browser storage usage

    addFile: (file: Omit<FileMetadata, 'id' | 'uploadedAt' | 'downloadCount'>) => string;
    getFile: (id: string) => FileMetadata | undefined;
    getAllFiles: () => FileMetadata[];
    incrementDownloadCount: (id: string) => void;
    getUsedSpace: () => number;
    getFreeSpace: () => number;
    getSpacePercentage: () => number;
    setStorageEstimate: (quota: number, usage: number) => void;
}

export const useFileStore = create<FileStore>()(
    persist(
        (set, get) => ({
            files: [],
            totalUsedSpace: 0,
            maxSpace: 10 * 1024 * 1024 * 1024, // 10GB default fallback
            storageQuota: null,
            storageUsage: null,

            addFile: (file) => {
                const id = uuidv4();
                const newFile: FileMetadata = {
                    ...file,
                    id,
                    uploadedAt: new Date().toISOString(),
                    downloadCount: 0,
                };

                set((state) => ({
                    files: [...state.files, newFile],
                    totalUsedSpace: state.totalUsedSpace + file.size,
                }));

                return id;
            },

            getFile: (id) => {
                return get().files.find((f) => f.id === id);
            },

            getAllFiles: () => {
                return get().files;
            },

            incrementDownloadCount: (id) => {
                set((state) => ({
                    files: state.files.map((f) =>
                        f.id === id ? { ...f, downloadCount: f.downloadCount + 1 } : f
                    ),
                }));
            },

            getUsedSpace: () => {
                // Return browser storage usage if available, otherwise app-tracked usage
                const { storageUsage, totalUsedSpace } = get();
                return storageUsage ?? totalUsedSpace;
            },

            getFreeSpace: () => {
                const { storageQuota, storageUsage, maxSpace, totalUsedSpace } = get();
                if (storageQuota !== null && storageUsage !== null) {
                    return storageQuota - storageUsage;
                }
                return maxSpace - totalUsedSpace;
            },

            getSpacePercentage: () => {
                const { storageQuota, storageUsage, maxSpace, totalUsedSpace } = get();
                if (storageQuota !== null && storageUsage !== null) {
                    return (storageUsage / storageQuota) * 100;
                }
                return (totalUsedSpace / maxSpace) * 100;
            },

            setStorageEstimate: (quota, usage) => {
                set({ storageQuota: quota, storageUsage: usage, maxSpace: quota });
            },
        }),
        {
            name: 'file-hooker-storage',
        }
    )
);
