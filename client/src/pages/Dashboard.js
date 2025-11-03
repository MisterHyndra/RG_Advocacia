import React, { useEffect, useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import FileGrid from '../components/FileGrid';
import UploadZone from '../components/UploadZone';
import SearchResults from '../components/SearchResults';
import StatsModal from '../components/StatsModal';
import CreateFolderModal from '../components/CreateFolderModal';
import RenameModal from '../components/RenameModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import FilePreviewModal from '../components/FilePreviewModal';

const Dashboard = () => {
  const { user } = useAuth();
  const { 
    loadFiles, 
    currentFolder, 
    searchResults, 
    isSearching,
    loadStats 
  } = useDrive();

  const [showStats, setShowStats] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    loadFiles(currentFolder);
    loadStats();
  }, [loadFiles, currentFolder, loadStats]);

  const handleRename = (item) => {
    setSelectedItem(item);
    setShowRename(true);
  };

  const handleDelete = (item) => {
    setSelectedItem(item);
    setShowDelete(true);
  };

  const handlePreview = (item) => {
    setSelectedItem(item);
    setShowPreview(true);
  };

  const isShowingSearchResults = searchResults.length > 0 || isSearching;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onShowStats={() => setShowStats(true)}
        onCreateFolder={() => setShowCreateFolder(true)}
      />

      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        {/* Header */}
        <Header 
          user={user}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Content Area */}
        <main className="flex-1 p-6">
          {/* Upload Zone */}
          {!isShowingSearchResults && (
            <div className="mb-6">
              <UploadZone />
            </div>
          )}

          {/* Files Display */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            {isShowingSearchResults ? (
              <SearchResults 
                onRename={handleRename}
                onDelete={handleDelete}
                onPreview={handlePreview}
              />
            ) : (
              <FileGrid 
                onRename={handleRename}
                onDelete={handleDelete}
                onPreview={handlePreview}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      {showStats && (
        <StatsModal 
          isOpen={showStats}
          onClose={() => setShowStats(false)}
        />
      )}

      {showCreateFolder && (
        <CreateFolderModal 
          isOpen={showCreateFolder}
          onClose={() => setShowCreateFolder(false)}
        />
      )}

      {showRename && selectedItem && (
        <RenameModal 
          isOpen={showRename}
          onClose={() => {
            setShowRename(false);
            setSelectedItem(null);
          }}
          item={selectedItem}
        />
      )}

      {showDelete && selectedItem && (
        <DeleteConfirmModal 
          isOpen={showDelete}
          onClose={() => {
            setShowDelete(false);
            setSelectedItem(null);
          }}
          item={selectedItem}
        />
      )}

      {showPreview && selectedItem && (
        <FilePreviewModal 
          isOpen={showPreview}
          onClose={() => {
            setShowPreview(false);
            setSelectedItem(null);
          }}
          file={selectedItem}
        />
      )}
    </div>
  );
};

export default Dashboard;
