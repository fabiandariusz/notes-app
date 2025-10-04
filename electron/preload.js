const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  saveNote: (data) => ipcRenderer.invoke('save-note', data),
  loadNotes: (directory) => ipcRenderer.invoke('load-notes', directory),
  deleteNote: (data) => ipcRenderer.invoke('delete-note', data)
});
