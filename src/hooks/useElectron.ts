import { useEffect, useState } from 'react';

declare global {
  interface Window {
    electronAPI?: {
      selectFolder: () => Promise<string | null>;
      startFolderMonitoring: (folderPath: string) => Promise<{ success: boolean; error?: string }>;
      stopFolderMonitoring: () => Promise<{ success: boolean }>;
      readFile: (filePath: string) => Promise<{ success: boolean; data?: ArrayBuffer; name?: string; error?: string }>;
      savePDF: (pdfData: ArrayBuffer, fileName: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
      getPrinters: () => Promise<string[]>;
      printPDF: (pdfData: ArrayBuffer, printerName: string) => Promise<{ success: boolean; error?: string }>;
      onFileAdded: (callback: (event: any, filePath: string) => void) => void;
      onFolderWatchError: (callback: (event: any, error: string) => void) => void;
      removeAllListeners: (channel: string) => void;
      getAppVersion: () => Promise<string>;
    };
  }
}

export const useElectron = () => {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(!!window.electronAPI);
  }, []);

  return {
    isElectron,
    electronAPI: window.electronAPI
  };
};