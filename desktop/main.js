// Musey Talkable desktop shell (Electron). Not installed/run yet - Dale previews first.
// Pattern borrowed in spirit from LyraAI (Electron main/renderer split, tools behind
// an approval gate, memory on disk, own model endpoint). No LyraAI code copied.
const { app, BrowserWindow, ipcMain, dialog, shell, Tray, Menu, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = () => app.getPath('userData'); // settings/memory live here on Dale's PC
let win, tray, projectDir = null;

function createWindow() {
  win = new BrowserWindow({
    width: 420, height: 640, minWidth: 300, minHeight: 420,
    alwaysOnTop: true,          // floating dragon over other windows
    frame: true, autoHideMenuBar: true,
    backgroundColor: '#0b0620',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false
    }
  });
  win.loadFile(path.join(ROOT, 'index.html'));
  win.on('close', e => { if (!app.isQuitting) { e.preventDefault(); win.hide(); } }); // stays connected in tray
}

app.whenReady().then(() => {
  createWindow();
  tray = new Tray(nativeImage.createEmpty());
  tray.setToolTip('Musey Talkable');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Show dragon', click: () => win.show() },
    { label: 'Always on top', type: 'checkbox', checked: true,
      click: i => win.setAlwaysOnTop(i.checked) },
    { label: 'Start with Windows', type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: i => app.setLoginItemSettings({ openAtLogin: i.checked }) }, // auto-start toggle
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } }
  ]));
  tray.on('click', () => win.isVisible() ? win.hide() : win.show());
});
app.on('window-all-closed', e => e.preventDefault()); // tray keeps her alive while PC is on

// ---- Hands, behind an approval gate (LyraAI pattern: risky actions ask first) ----
async function approve(title, detail) {
  const r = await dialog.showMessageBox(win, {
    type: 'question', buttons: ['Allow', 'No'], defaultId: 1, cancelId: 1,
    title: 'Musey asks first', message: title, detail
  });
  return r.response === 0;
}
const insideProject = p => projectDir && path.resolve(p).startsWith(path.resolve(projectDir));

ipcMain.handle('pick-project', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] });
  if (r.canceled) return null;
  projectDir = r.filePaths[0];
  return projectDir;
});
ipcMain.handle('list-project', async () => {
  if (!projectDir) return { error: 'No project folder picked yet' };
  return fs.readdirSync(projectDir, { withFileTypes: true })
    .map(d => ({ name: d.name, dir: d.isDirectory() }));
});
ipcMain.handle('read-file', async (_e, name) => {
  const p = path.join(projectDir || '', name);
  if (!insideProject(p)) return { error: 'Outside picked project - refused' };
  return { text: fs.readFileSync(p, 'utf8').slice(0, 200000) };
});
ipcMain.handle('write-file', async (_e, name, text) => {
  const p = path.join(projectDir || '', name);
  if (!insideProject(p)) return { error: 'Outside picked project - refused' };
  if (!await approve('Write this file?', p)) return { error: 'Dale said no' };
  fs.writeFileSync(p, text); return { ok: true };
});
ipcMain.handle('open-external', async (_e, url) => {
  if (!/^https?:\/\//.test(url)) return { error: 'Only http/https links' };
  if (!await approve('Open this link?', url)) return { error: 'Dale said no' };
  shell.openExternal(url); return { ok: true };
});
// Memory + skills folders on disk (plain files Dale can read/edit)
ipcMain.handle('read-folder-notes', async (_e, which) => {
  const dir = path.join(ROOT, which === 'skills' ? 'skills' : 'memory');
  return fs.readdirSync(dir).filter(f => f.endsWith('.md'))
    .map(f => ({ file: f, text: fs.readFileSync(path.join(dir, f), 'utf8') }));
});
ipcMain.handle('save-memory', async (_e, text) => {
  const p = path.join(DATA(), 'memory-notes.md');
  fs.mkdirSync(DATA(), { recursive: true }); fs.writeFileSync(p, text);
  return { ok: true, path: p };
});
ipcMain.handle('set-autostart', async (_e, on) => {
  app.setLoginItemSettings({ openAtLogin: !!on });
  return { openAtLogin: app.getLoginItemSettings().openAtLogin };
});
ipcMain.handle('set-always-on-top', async (_e, on) => { win.setAlwaysOnTop(!!on); return { ok: true }; });
