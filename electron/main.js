const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const chokidar = require('chokidar');

let mainWindow;
let folderWatcher;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false // Allow loading local files
    },
    icon: path.join(__dirname, '../public/icon.ico'),
    titleBarStyle: 'default',
    show: false
  });

  // Load the app
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools(); // Comment out for production
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (folderWatcher) {
      folderWatcher.close();
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select folder to monitor'
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('get-printers', async () => {
  // In a real implementation, you would use a library like 'printer' to get actual printers
  // For now, return mock printers
  return [
    'HP LaserJet Pro',
    'Canon PIXMA',
    'Brother HL-L2350DW',
    'Epson EcoTank',
    'Microsoft Print to PDF'
  ];
});

ipcMain.handle('start-folder-monitoring', async (event, folderPath) => {
  if (folderWatcher) {
    folderWatcher.close();
  }

  if (!folderPath || !fs.existsSync(folderPath)) {
    return { success: false, error: 'Invalid folder path' };
  }

  try {
    folderWatcher = chokidar.watch(path.join(folderPath, '*.pdf'), {
      ignored: /^\./, 
      persistent: true,
      ignoreInitial: true
    });

    folderWatcher.on('add', (filePath) => {
      mainWindow.webContents.send('file-added', filePath);
    });

    folderWatcher.on('error', (error) => {
      console.error('Folder watcher error:', error);
      mainWindow.webContents.send('folder-watch-error', error.message);
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('stop-folder-monitoring', async () => {
  if (folderWatcher) {
    folderWatcher.close();
    folderWatcher = null;
  }
  return { success: true };
});

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error('File not found');
    }
    
    const buffer = fs.readFileSync(filePath);
    return {
      success: true,
      data: buffer,
      name: path.basename(filePath)
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('save-pdf', async (event, pdfData, fileName) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: fileName,
      filters: [
        { name: 'PDF Files', extensions: ['pdf'] }
      ]
    });

    if (!result.canceled && result.filePath) {
      fs.writeFileSync(result.filePath, Buffer.from(pdfData));
      return { success: true, filePath: result.filePath };
    }
    
    return { success: false, error: 'Save cancelled' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('print-pdf', async (event, pdfData, printerName) => {
  try {
    // Save to temp file first
    const tempDir = require('os').tmpdir();
    const tempFile = path.join(tempDir, `label_${Date.now()}.pdf`);
    fs.writeFileSync(tempFile, Buffer.from(pdfData));
    
    // Open with default PDF viewer for now
    // In production, you'd use a printing library
    shell.openPath(tempFile);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});