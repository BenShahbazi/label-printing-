const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Folder operations
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  startFolderMonitoring: (folderPath) => ipcRenderer.invoke('start-folder-monitoring', folderPath),
  stopFolderMonitoring: () => ipcRenderer.invoke('stop-folder-monitoring'),
  
  // File operations
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  savePDF: (pdfData, fileName) => ipcRenderer.invoke('save-pdf', pdfData, fileName),
  
  // Printer operations
  getPrinters: () => ipcRenderer.invoke('get-printers'),
  printPDF: (pdfData, printerName) => ipcRenderer.invoke('print-pdf', pdfData, printerName),
  
  // Event listeners
  onFileAdded: (callback) => ipcRenderer.on('file-added', callback),
  onFolderWatchError: (callback) => ipcRenderer.on('folder-watch-error', callback),
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
  
  // App info
  getAppVersion: () => ipcRenderer.invoke('get-app-version')
});