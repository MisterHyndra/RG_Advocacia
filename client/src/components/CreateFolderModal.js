import React, { useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import { XMarkIcon, FolderPlusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CreateFolderModal = ({ isOpen, onClose }) => {
  const { createFolder } = useDrive();
  const [folderName, setFolderName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!folderName.trim()) {
      toast.error('Nome da pasta é obrigatório');
      return;
    }

    setLoading(true);
    try {
      await createFolder(folderName.trim());
      setFolderName('');
      onClose();
    } catch (error) {
      // Error is handled in the context
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFolderName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
              <FolderPlusIcon className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Criar Nova Pasta
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label 
              htmlFor="folderName" 
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Nome da pasta
            </label>
            <input
              type="text"
              id="folderName"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Digite o nome da pasta..."
              className="input"
              autoFocus
              disabled={loading}
            />
          </div>

          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary flex items-center space-x-2"
              disabled={loading || !folderName.trim()}
            >
              {loading && <div className="loading-spinner w-4 h-4"></div>}
              <span>Criar Pasta</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateFolderModal;
