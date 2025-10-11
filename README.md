# Notes - Minimalistic Note Taking App

A clean, minimalistic desktop note-taking application built with Electron and React. Features a simple interface with manual save, file organization, and support for both `.txt` and `.md` formats.

This is App was created with support of AI.

![Notes App](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Windows-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## Features

✨ **Clean Interface** - Minimalistic white design with dark pastel blue accents  
📝 **Manual Save** - Full control over when to save your notes  
🗂️ **File Organization** - Choose your preferred directory for storing notes  
📄 **Multiple Formats** - Support for `.txt` and `.md` file formats  
🔍 **Search Functionality** - Quickly find notes by filename  
🗑️ **Delete Notes** - Remove notes with confirmation dialog  
⚠️ **Unsaved Changes Warning** - Never lose work accidentally  
📱 **Responsive Layout** - Maximized vertical space for comfortable writing  

## Screenshots
![Screen](https://github.com/fabiandariusz/notes-app/blob/main/public/screen01.png)
![Screen02](public/Screen02.png)
![Screen03](public/Screen03.png)

### Main Interface
The app features a toggleable sidebar with note list on the left and a spacious editor on the right.

### Features in Action
- Create new notes with timestamp-based default names
- Custom naming with alphanumeric characters and hyphens (no spaces)
- Manual option to save notes
- Hover-to-delete on note list items

## Installation

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** (comes with Node.js)

### macOS Installation

1. **Install Node.js**
   ```bash
   # Using Homebrew
   brew install node
   
   # Or download from https://nodejs.org/
   ```

2. **Clone the repository**
   ```bash
   git clone https://github.com/fabiandariusz/notes-app.git
   cd notes-app
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Run the app**
   ```bash
   npm run electron:dev
   ```

### Windows Installation

1. **Install Node.js**
   - Download from [https://nodejs.org/](https://nodejs.org/)
   - Run the installer and follow the prompts
   - Restart your computer after installation

2. **Clone the repository**
   ```bash
   git clone https://github.com/fabiandariusz/notes-app.git
   cd notes-app
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Run the app**
   ```bash
   npm run electron:dev
   ```

## Building for Production

### Build for macOS

```bash
npm run electron:build
```

This creates a `.dmg` installer in the `dist-electron` folder.

### Build for Windows

```bash
npm run electron:build
```

This creates an `.exe` installer in the `dist-electron` folder.

### Cross-Platform Build

To build for both platforms (must be run on macOS):

```bash
npm run electron:build -- -mw
```

## Project Structure

```
note-app/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── App.jsx            # Main React component
│   └── index.jsx          # React entry point
├── electron/
│   ├── main.js            # Electron main process
│   └── preload.js         # Electron preload script
├── package.json           # Dependencies and scripts
├── vite.config.js         # Vite configuration
└── README.md             # This file
```

## File Descriptions

### `package.json`
Contains project metadata, dependencies, and npm scripts:
- `dev` - Runs Vite dev server
- `electron:start` - Starts Electron
- `electron:dev` - Runs both Vite and Electron in development mode
- `electron:build` - Builds production installers

### `vite.config.js`
Vite bundler configuration for React and optimal builds.

### `public/index.html`
Main HTML template that loads the React app. Includes Tailwind CSS via CDN.

### `src/index.jsx`
React application entry point that mounts the App component.

### `src/App.jsx`
Main application component containing all UI logic:
- Note creation and editing
- File operations (save, delete, load)
- Search functionality
- Settings management

### `electron/main.js`
Electron main process that:
- Creates the application window
- Handles IPC (Inter-Process Communication)
- Manages file system operations
- Provides native dialogs for directory selection

### `electron/preload.js`
Security bridge between Electron and React:
- Exposes safe APIs to the renderer process
- Handles file operations securely

## Usage

### First Launch

1. The app will prompt you to select a default directory for saving notes
2. Choose or create a folder where you want your notes stored
3. The directory selection will be remembered for future sessions

### Creating Notes

1. Click the **"New Note"** button in the sidebar or header
2. Start typing in the editor
3. Notes are automatically named with timestamp (dd-mm-yyyy-hh-mm-ss)
4. You can customize the name in the input field at the top
   - Only alphanumeric characters and hyphens allowed

### Saving Notes

1. Make changes to your note
2. Click the **"Save"** button in the header
3. Status indicator shows:
   - **Unsaved** (amber) - Changes not saved
   - **Saving...** - Save in progress
   - **Saved** (green) - All changes saved
   - **Error** (red) - Save failed

### Deleting Notes

1. Hover over a note in the sidebar
2. Click the trash icon that appears
3. Confirm deletion in the dialog
4. The file will be deleted from your directory

### Searching Notes

- Use the search box at the top of the sidebar
- Search filters notes by filename
- Results update as you type

### Changing Save Directory

1. Click the **Settings** icon (gear) in the header
2. Click **"Browse"** to select a new directory
3. Existing notes from the old directory will be loaded from the new location

### File Format

- Toggle between `.txt` and `.md` formats using the dropdown
- Changing format marks the note as unsaved
- Save to apply the new format


## Technical Details

### Technologies Used

- **Electron** - Desktop application framework
- **React** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling (via CDN)
- **Lucide React** - Icons
- **Node.js fs/promises** - File system operations

### File Storage

- Notes are stored as plain text files (`.txt` or `.md`)
- Files are named exactly as shown in the app
- Metadata (created date) is read from file system
- No database required - all data is in your chosen directory

### Security

- Uses Electron's context isolation
- Preload script provides secure API bridge
- No `nodeIntegration` enabled
- File operations go through IPC handlers

## Development

### Running in Development

```bash
# Terminal 1 - Start Vite dev server
npm run dev

# Terminal 2 - Start Electron
npm run electron:start
```

Or use the combined command:
```bash
npm run electron:dev
```

### Development Mode Features

- Hot reload for React components
- DevTools open by default
- Source maps enabled
- Detailed error messages

### Modifying the Code

1. **Change UI**: Edit `src/App.jsx`
2. **Change Electron behavior**: Edit `electron/main.js`
3. **Change build settings**: Edit `package.json` build section
4. **Change dev server**: Edit `vite.config.js`

## Troubleshooting

### Blank White Screen

1. Check the DevTools Console (Cmd+Option+I on Mac, Ctrl+Shift+I on Windows)
2. Look for red error messages
3. Ensure all dependencies are installed: `npm install`
4. Try deleting `node_modules` and reinstalling:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### App Won't Start

1. Check Node.js version: `node --version` (should be v16+)
2. Check if port 5173 is available
3. Try running Vite separately: `npm run dev`

### Notes Not Saving

1. Check directory permissions
2. Ensure the selected directory exists
3. Check DevTools Console for errors
4. Try selecting a different directory in Settings

### Build Errors

1. Ensure you have the latest dependencies: `npm install`
2. Clear build cache: `rm -rf dist dist-electron`
3. Check `electron-builder` documentation for platform-specific requirements


## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- UI powered by [React](https://reactjs.org/)
- Icons from [Lucide](https://lucide.dev/)
- Bundled with [Vite](https://vitejs.dev/)


## Version History

### v1.0.0 (Current)
- Initial release
- Manual save functionality
- Note creation and deletion
- Search by filename
- Settings for directory management
- Support for .txt and .md formats
- Unsaved changes warnings

---

Made with ❤️ by [augmented-neural (human+AI creation)]
