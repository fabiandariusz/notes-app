#!/bin/bash

# Note App Complete Setup Script for Mac
# Run this script to set up everything automatically

echo "🚀 Setting up Note Taking App..."

# Create directory structure
echo "📁 Creating directories..."
mkdir -p src electron public

# Create package.json
echo "📦 Creating package.json..."
cat > package.json << 'EOF'
{
  "name": "note-app",
  "version": "1.0.0",
  "description": "Minimalistic Note Taking App",
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "electron:start": "electron .",
    "electron:dev": "concurrently \"npm run dev\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build": "npm run build && electron-builder"
  },
  "build": {
    "appId": "com.noteapp.app",
    "productName": "Notes",
    "directories": {
      "output": "dist-electron"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "mac": {
      "category": "public.app-category.productivity",
      "target": ["dmg", "zip"]
    }
  }
}
EOF

# Create vite.config.js
echo "⚙️  Creating vite.config.js..."
cat > vite.config.js << 'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist'
  }
});
EOF

# Create public/index.html
echo "📄 Creating public/index.html..."
cat > public/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Notes</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"></script>
  </body>
</html>
EOF

# Create src/index.jsx
echo "📝 Creating src/index.jsx..."
cat > src/index.jsx << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF

# Create electron/main.js
echo "⚡ Creating electron/main.js..."
cat > electron/main.js << 'EOF'
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = 'true';

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadURL('http://localhost:5173');
  mainWindow.webContents.openDevTools();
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

ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('save-note', async (event, { directory, fileName, content, format }) => {
  try {
    const filePath = path.join(directory, `${fileName}.${format}`);
    await fs.writeFile(filePath, content, 'utf-8');
    return { success: true, filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('load-notes', async (event, directory) => {
  try {
    const files = await fs.readdir(directory);
    const notes = [];
    
    for (const file of files) {
      if (file.endsWith('.txt') || file.endsWith('.md')) {
        const filePath = path.join(directory, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const stats = await fs.stat(filePath);
        
        notes.push({
          name: path.parse(file).name,
          format: path.parse(file).ext.slice(1),
          content,
          createdAt: stats.birthtime.toISOString()
        });
      }
    }
    
    return { success: true, notes };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-note', async (event, { directory, fileName, format }) => {
  try {
    const filePath = path.join(directory, `${fileName}.${format}`);
    await fs.unlink(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
EOF

# Create electron/preload.js
echo "🔌 Creating electron/preload.js..."
cat > electron/preload.js << 'EOF'
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  saveNote: (data) => ipcRenderer.invoke('save-note', data),
  loadNotes: (directory) => ipcRenderer.invoke('load-notes', directory),
  deleteNote: (data) => ipcRenderer.invoke('delete-note', data)
});
EOF

echo "📦 Installing dependencies... (this may take a few minutes)"
npm install react react-dom lucide-react
npm install --save-dev electron electron-builder @vitejs/plugin-react vite concurrently wait-on

echo ""
echo "✅ Setup complete!"
echo ""
echo "⚠️  IMPORTANT: You still need to create src/App.jsx"
echo "   I'll provide that file separately because it's too large for this script"
echo ""
echo "After you add src/App.jsx, run:"
echo "  npm run electron:dev"
echo ""