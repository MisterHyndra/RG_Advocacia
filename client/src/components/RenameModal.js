import React, { useState, useEffect } from 'react';
import { useDrive } from '../contexts/DriveContext';
import { XMarkIcon, PencilIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const RenameModal = ({ isOpen, onClose, item }) => {
  const { renameFile } = useDrive();
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item) {
      setNewName(item.name);
    }
  }, [item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newName.trim()) {
      toast.error('Nome é obrigatório');
      return;
    }

    if (newName.trim() === item.name) {
      onClose();
      return;
    }

    setLoading(true);
    try {
      await renameFile(item.id, newName.trim());
      onClose();
    } catch (error) {
      // Error is handled in the context
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setNewName(item?.name || '');
    onClose();
  };

  if (!isOpen || !item) return null;

  const isFolder = item.mimeType === 'application/vnd.google-apps.folder';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <PencilIcon className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Renomear {isFolder ? 'Pasta' : 'Arquivo'}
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
              htmlFor="newName" 
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Novo nome
            </label>
            <input
              type="text"
              id="newName"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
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
              disabled={loading || !newName.trim() || newName.trim() === item.name}
            >
              {loading && <div className="loading-spinner w-4 h-4"></div>}
              <span>Renomear</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RenameModal;
