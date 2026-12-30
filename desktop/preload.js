// Safe bridge: page gets named hands only, never raw Node/filesystem.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('museyDesktop', {
  pickProject: () => ipcRenderer.invoke('pick-project'),
  listProject: () => ipcRenderer.invoke('list-project'),
  readFile: name => ipcRenderer.invoke('read-file', name),
  writeFile: (name, text) => ipcRenderer.invoke('write-file', name, text),
  openExternal: url => ipcRenderer.invoke('open-external', url),
  readNotes: which => ipcRenderer.invoke('read-folder-notes', which),
  saveMemory: text => ipcRenderer.invoke('save-memory', text),
  setAutostart: on => ipcRenderer.invoke('set-autostart', on),
  setAlwaysOnTop: on => ipcRenderer.invoke('set-always-on-top', on)
});
