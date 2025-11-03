import React, { useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import { XMarkIcon, TrashIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const DeleteConfirmModal = ({ isOpen, onClose, item }) => {
  const { deleteFile } = useDrive();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteFile(item.id, item.name);
      onClose();
    } catch (error) {
      // Error is handled in the context
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !item) return null;

  const isFolder = item.mimeType === 'application/vnd.google-apps.folder';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <TrashIcon className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">
              Excluir {isFolder ? 'Pasta' : 'Arquivo'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-start space-x-3 mb-6">
            <ExclamationTriangleIcon className="w-6 h-6 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-gray-700 mb-2">
                Tem certeza que deseja excluir {isFolder ? 'a pasta' : 'o arquivo'}{' '}
                <span className="font-medium">"{item.name}"</span>?
              </p>
              {isFolder && (
                <p className="text-sm text-red-600">
                  ⚠️ Todos os arquivos dentro desta pasta também serão excluídos.
                </p>
              )}
              <p className="text-xs text-gray-500 mt-2">
                Esta ação não pode ser desfeita.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              onClick={handleDelete}
              className="btn-danger flex items-center space-x-2"
              disabled={loading}
            >
              {loading && <div className="loading-spinner w-4 h-4"></div>}
              <span>Excluir</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
