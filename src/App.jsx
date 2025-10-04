import React, { useState, useEffect } from 'react';
import { Search, Menu, Plus, Settings, X, FileText, Save, Check, FolderOpen, Trash2 } from 'lucide-react';

const NoteApp = () => {
  const [isFirstRun, setIsFirstRun] = useState(true);
  const [saveDirectory, setSaveDirectory] = useState('');
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState(null);
  const [noteName, setNoteName] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [fileFormat, setFileFormat] = useState('txt');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [saveStatus, setSaveStatus] = useState('saved');
  const [showSettings, setShowSettings] = useState(false);
  const [isElectron, setIsElectron] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    setIsElectron(typeof window.electronAPI !== 'undefined');
  }, []);

  useEffect(() => {
    const loadInitialData = async () => {
      if (isElectron) {
        const savedDir = localStorage.getItem('saveDirectory');
        if (savedDir) {
          setSaveDirectory(savedDir);
          setIsFirstRun(false);
          await loadNotesFromDirectory(savedDir);
        }
      } else {
        const savedDir = localStorage.getItem('saveDirectory');
        const savedNotes = JSON.parse(localStorage.getItem('notes') || '[]');
        
        if (savedDir) {
          setSaveDirectory(savedDir);
          setIsFirstRun(false);
          setNotes(savedNotes);
        }
      }
    };

    if (isElectron !== null) {
      loadInitialData();
    }
  }, [isElectron]);

  const loadNotesFromDirectory = async (directory) => {
    if (!isElectron) {
      const savedNotes = JSON.parse(localStorage.getItem('notes') || '[]');
      setNotes(savedNotes);
      return;
    }

    try {
      const result = await window.electronAPI.loadNotes(directory);
      if (result.success) {
        const notesWithIds = result.notes.map(note => ({
          ...note,
          id: Date.parse(note.createdAt) || Date.now() + Math.random(),
          defaultName: note.name
        }));
        setNotes(notesWithIds);
      }
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  const generateFileName = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${dd}-${mm}-${yyyy}-${hh}-${min}-${ss}`;
  };

  const validateFileName = (name) => {
    return /^[a-zA-Z0-9-]+$/.test(name);
  };

  const handleDirectorySelect = async () => {
    if (isElectron) {
      const directory = await window.electronAPI.selectDirectory();
      if (directory) {
        setSaveDirectory(directory);
        localStorage.setItem('saveDirectory', directory);
        setIsFirstRun(false);
        await loadNotesFromDirectory(directory);
      }
    } else {
      const dir = prompt('Enter directory path:');
      if (dir && dir.trim()) {
        setSaveDirectory(dir);
        localStorage.setItem('saveDirectory', dir);
        setIsFirstRun(false);
      }
    }
  };

  const saveNote = async () => {
    if (!currentNote) return;

    const fileName = noteName.trim() || currentNote.defaultName;

    setSaveStatus('saving');

    if (isElectron) {
      try {
        const result = await window.electronAPI.saveNote({
          directory: saveDirectory,
          fileName,
          content: noteContent,
          format: fileFormat
        });

        if (result.success) {
          const updatedNotes = notes.map(note => 
            note.id === currentNote.id 
              ? { ...note, name: fileName, content: noteContent, format: fileFormat }
              : note
          );
          setNotes(updatedNotes);
          setSaveStatus('saved');
          setHasUnsavedChanges(false);
        } else {
          setSaveStatus('error');
        }
      } catch (error) {
        console.error('Error saving note:', error);
        setSaveStatus('error');
      }
    } else {
      const updatedNotes = notes.map(note => 
        note.id === currentNote.id 
          ? { ...note, name: fileName, content: noteContent, format: fileFormat }
          : note
      );
      setNotes(updatedNotes);
      localStorage.setItem('notes', JSON.stringify(updatedNotes));
      setSaveStatus('saved');
      setHasUnsavedChanges(false);
    }
  };

  const createNewNote = () => {
    // Check if there are unsaved changes
    if (hasUnsavedChanges) {
      if (!confirm('You have unsaved changes. Discard them?')) {
        return;
      }
      // Discard the unsaved note if it was never saved
      if (currentNote && !currentNote.content) {
        const updatedNotes = notes.filter(note => note.id !== currentNote.id);
        setNotes(updatedNotes);
      }
    }

    const defaultName = generateFileName();
    const newNote = {
      id: Date.now(),
      name: '',
      defaultName,
      content: '',
      format: 'txt',
      createdAt: new Date().toISOString()
    };
    
    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    setCurrentNote(newNote);
    setNoteName('');
    setNoteContent('');
    setFileFormat('txt');
    setSaveStatus('saved');
    setHasUnsavedChanges(false);
  };

  const openNote = (note) => {
    // Check if there are unsaved changes
    if (hasUnsavedChanges) {
      if (!confirm('You have unsaved changes. Discard them?')) {
        return;
      }
      // Discard the unsaved note if it was never saved
      if (currentNote && !currentNote.content) {
        const updatedNotes = notes.filter(n => n.id !== currentNote.id);
        setNotes(updatedNotes);
      }
    }

    setCurrentNote(note);
    setNoteName(note.name);
    setNoteContent(note.content);
    setFileFormat(note.format);
    setSaveStatus('saved');
    setHasUnsavedChanges(false);
  };

  const deleteNote = async (noteToDelete, e) => {
    e.stopPropagation(); // Prevent opening the note when clicking delete

    if (!confirm(`Delete "${noteToDelete.name || noteToDelete.defaultName}"?`)) {
      return;
    }

    if (isElectron) {
      const fileName = noteToDelete.name || noteToDelete.defaultName;
      try {
        await window.electronAPI.deleteNote({
          directory: saveDirectory,
          fileName,
          format: noteToDelete.format
        });
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }

    const updatedNotes = notes.filter(note => note.id !== noteToDelete.id);
    setNotes(updatedNotes);

    if (!isElectron) {
      localStorage.setItem('notes', JSON.stringify(updatedNotes));
    }

    // If we deleted the current note, clear the editor
    if (currentNote?.id === noteToDelete.id) {
      setCurrentNote(null);
      setNoteName('');
      setNoteContent('');
      setHasUnsavedChanges(false);
    }
  };

  const handleDirectoryChange = async (newDir) => {
    if (newDir && newDir.trim()) {
      setSaveDirectory(newDir);
      localStorage.setItem('saveDirectory', newDir);
      await loadNotesFromDirectory(newDir);
    }
  };

  const filteredNotes = notes.filter(note => {
    const displayName = note.name || note.defaultName;
    return displayName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (isFirstRun) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="text-center p-8 max-w-md">
          <FileText className="w-16 h-16 mx-auto mb-4 text-slate-600" />
          <h1 className="text-2xl font-light mb-2 text-slate-800">Welcome to Notes</h1>
          <p className="text-slate-600 mb-6">Choose a default directory to save your notes</p>
          
          {isElectron ? (
            <button
              onClick={handleDirectorySelect}
              className="w-full px-4 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <FolderOpen className="w-5 h-5" />
              Select Directory
            </button>
          ) : (
            <>
              <input
                type="text"
                placeholder="Enter directory path..."
                className="w-full px-4 py-3 border border-slate-300 rounded-lg mb-4 focus:outline-none focus:border-slate-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleDirectoryChange(e.target.value);
                    setIsFirstRun(false);
                  }
                }}
              />
              <button
                onClick={(e) => {
                  const input = e.target.previousSibling;
                  handleDirectoryChange(input.value);
                  setIsFirstRun(false);
                }}
                className="w-full px-4 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                Continue
              </button>
            </>
          )}
          
          {!isElectron && (
            <p className="text-xs text-slate-400 mt-4">
              Running in web mode - files won't actually be saved
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-white">
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 border-r border-slate-200 flex flex-col overflow-hidden`}>
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-slate-500"
            />
          </div>
          <button
            onClick={createNewNote}
            className="w-full mt-3 px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <p className="text-center text-slate-400 text-sm mt-8">No notes yet</p>
          ) : (
            filteredNotes.map(note => {
              const displayName = note.name || note.defaultName;
              return (
                <div
                  key={note.id}
                  onClick={() => openNote(note)}
                  className={`p-4 border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors ${currentNote?.id === note.id ? 'bg-slate-100' : ''} flex items-center justify-between group`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-slate-800 truncate">{displayName}.{note.format}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <button
                    onClick={(e) => deleteNote(note, e)}
                    className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded transition-all"
                    title="Delete note"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-slate-600" />
            </button>
            <h1 className="text-xl font-light text-slate-800">Notes</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {saveStatus === 'saving' ? (
                <>
                  <Save className="w-4 h-4 animate-pulse" />
                  <span>Saving...</span>
                </>
              ) : saveStatus === 'error' ? (
                <>
                  <X className="w-4 h-4 text-red-500" />
                  <span className="text-red-500">Error</span>
                </>
              ) : saveStatus === 'unsaved' ? (
                <>
                  <X className="w-4 h-4 text-amber-500" />
                  <span className="text-amber-600">Unsaved</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-slate-600" />
                  <span>Saved</span>
                </>
              )}
            </div>
            {currentNote && (
              <button
                onClick={saveNote}
                className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                Save
              </button>
            )}
            <button
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {currentNote ? (
          <div className="flex-1 flex flex-col p-8 overflow-hidden">
            <div className="max-w-3xl w-full mx-auto flex flex-col h-full">
              <div className="flex items-center gap-4 mb-6 flex-shrink-0">
                <input
                  type="text"
                  placeholder={`Note name (default: ${currentNote.defaultName})`}
                  value={noteName}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '' || validateFileName(value)) {
                      setNoteName(value);
                      setHasUnsavedChanges(true);
                      setSaveStatus('unsaved');
                    }
                  }}
                  className="flex-1 text-2xl font-light border-b-2 border-transparent focus:border-slate-600 outline-none py-2 text-slate-800 placeholder-slate-400"
                />
                <select
                  value={fileFormat}
                  onChange={(e) => {
                    setFileFormat(e.target.value);
                    setHasUnsavedChanges(true);
                    setSaveStatus('unsaved');
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500 text-sm"
                >
                  <option value="txt">.txt</option>
                  <option value="md">.md</option>
                </select>
              </div>
              
              <div className="flex-1 min-h-0">
                <textarea
                  placeholder="Start writing your note..."
                  value={noteContent}
                  onChange={(e) => {
                    setNoteContent(e.target.value);
                    setHasUnsavedChanges(true);
                    setSaveStatus('unsaved');
                  }}
                  className="w-full h-full p-4 border border-slate-200 rounded-lg resize-none focus:outline-none focus:border-slate-500 text-slate-800 placeholder-slate-400"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <FileText className="w-16 h-16 mb-4" />
            <p className="text-lg">Select a note or create a new one</p>
            <button
              onClick={createNewNote}
              className="mt-4 px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              New Note
            </button>
          </div>
        )}
      </div>

      {showSettings && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-light text-slate-800">Settings</h2>
              <button onClick={() => setShowSettings(false)}>
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-slate-600 mb-2">Save Directory</label>
              {isElectron ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={saveDirectory}
                    readOnly
                    className="flex-1 px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
                  />
                  <button
                    onClick={async () => {
                      const newDir = await window.electronAPI.selectDirectory();
                      if (newDir) {
                        await handleDirectoryChange(newDir);
                      }
                    }}
                    className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors flex items-center gap-2"
                  >
                    <FolderOpen className="w-4 h-4" />
                    Browse
                  </button>
                </div>
              ) : (
                <input
                  type="text"
                  value={saveDirectory}
                  onChange={(e) => {
                    setSaveDirectory(e.target.value);
                    localStorage.setItem('saveDirectory', e.target.value);
                  }}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500"
                />
              )}
            </div>
            <button
              onClick={() => setShowSettings(false)}
              className="w-full px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteApp;

