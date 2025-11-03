import React, { useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import { 
  XMarkIcon, 
  ArrowDownTrayIcon, 
  EyeIcon,
  DocumentIcon,
  PhotoIcon,
  FilmIcon,
  MusicalNoteIcon
} from '@heroicons/react/24/outline';

const FilePreviewModal = ({ isOpen, onClose, file }) => {
  const { downloadFile } = useDrive();
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      await downloadFile(file.id, file.name);
    } catch (error) {
      // Error handled in context
    } finally {
      setLoading(false);
    }
  };

  const openInDrive = () => {
    if (file.webViewLink) {
      window.open(file.webViewLink, '_blank');
    }
  };

  if (!isOpen || !file) return null;

  const getFileType = (mimeType) => {
    if (mimeType?.includes('image/')) return 'image';
    if (mimeType?.includes('video/')) return 'video';
    if (mimeType?.includes('audio/')) return 'audio';
    if (mimeType?.includes('pdf')) return 'pdf';
    if (mimeType?.includes('document') || mimeType?.includes('msword')) return 'document';
    if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) return 'spreadsheet';
    if (mimeType?.includes('presentation') || mimeType?.includes('powerpoint')) return 'presentation';
    if (mimeType?.includes('text/')) return 'text';
    return 'other';
  };

  const fileType = getFileType(file.mimeType);

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Tamanho desconhecido';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('pt-BR');
    } catch {
      return 'Data desconhecida';
    }
  };

  const renderPreview = () => {
    switch (fileType) {
      case 'image':
        if (file.thumbnailLink) {
          return (
            <div className="flex justify-center">
              <img 
                src={file.thumbnailLink}
                alt={file.name}
                className="max-w-full max-h-96 object-contain rounded-lg shadow-sm"
              />
            </div>
          );
        }
        break;
      
      case 'pdf':
      case 'document':
      case 'spreadsheet':
      case 'presentation':
        if (file.webViewLink) {
          return (
            <div className="text-center space-y-4">
              <div className="w-24 h-24 bg-blue-100 rounded-lg flex items-center justify-center mx-auto">
                <DocumentIcon className="w-12 h-12 text-blue-600" />
              </div>
              <p className="text-gray-600">
                Este arquivo pode ser visualizado no Google Drive
              </p>
              <button
                onClick={openInDrive}
                className="btn-primary"
              >
                Abrir no Google Drive
              </button>
            </div>
          );
        }
        break;
      
      default:
        return (
          <div className="text-center space-y-4">
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
              {fileType === 'video' && <FilmIcon className="w-12 h-12 text-gray-600" />}
              {fileType === 'audio' && <MusicalNoteIcon className="w-12 h-12 text-gray-600" />}
              {(fileType === 'other' || fileType === 'text') && <DocumentIcon className="w-12 h-12 text-gray-600" />}
            </div>
            <p className="text-gray-600">
              Visualização não disponível para este tipo de arquivo
            </p>
            <p className="text-sm text-gray-500">
              Faça o download para abrir o arquivo
            </p>
          </div>
        );
    }

    return (
      <div className="text-center space-y-4">
        <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
          <PhotoIcon className="w-12 h-12 text-gray-600" />
        </div>
        <p className="text-gray-600">
          Prévia não disponível
        </p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <EyeIcon className="w-5 h-5 text-blue-600" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {file.name}
              </h3>
              <p className="text-sm text-gray-500">
                {formatFileSize(file.size)} • {formatDate(file.modifiedTime)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={handleDownload}
              disabled={loading}
              className="btn-secondary flex items-center space-x-2"
            >
              {loading ? (
                <div className="loading-spinner w-4 h-4"></div>
              ) : (
                <ArrowDownTrayIcon className="w-4 h-4" />
              )}
              <span>Baixar</span>
            </button>
            
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Preview Content */}
        <div className="p-6 max-h-[calc(90vh-140px)] overflow-y-auto">
          {renderPreview()}
        </div>

        {/* File Details */}
        <div className="border-t border-gray-200 bg-gray-50 p-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Detalhes do Arquivo</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Tipo</p>
              <p className="font-medium text-gray-900">{file.mimeType}</p>
            </div>
            <div>
              <p className="text-gray-500">Tamanho</p>
              <p className="font-medium text-gray-900">{formatFileSize(file.size)}</p>
            </div>
            <div>
              <p className="text-gray-500">Criado</p>
              <p className="font-medium text-gray-900">{formatDate(file.createdTime)}</p>
            </div>
            <div>
              <p className="text-gray-500">Modificado</p>
              <p className="font-medium text-gray-900">{formatDate(file.modifiedTime)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilePreviewModal;
