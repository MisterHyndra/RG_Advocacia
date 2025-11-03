import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDrive } from '../contexts/DriveContext';
import {
  CloudArrowUpIcon,
  DocumentIcon,
  PhotoIcon,
  FilmIcon,
  MusicalNoteIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const UploadZone = () => {
  const { uploadFile, uploading, currentFolder } = useDrive();
  const [dragActive, setDragActive] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      try {
        await uploadFile(file, currentFolder);
      } catch (error) {
        console.error('Erro no upload:', error);
      }
    }
  }, [uploadFile, currentFolder]);

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    isDragReject
  } = useDropzone({
    onDrop,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    maxSize: 100 * 1024 * 1024, // 100MB
    onDropRejected: (rejectedFiles) => {
      rejectedFiles.forEach((file) => {
        file.errors.forEach((error) => {
          if (error.code === 'file-too-large') {
            toast.error(`${file.file.name}: Arquivo muito grande (máx: 100MB)`);
          } else {
            toast.error(`${file.file.name}: ${error.message}`);
          }
        });
      });
    }
  });

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension)) {
      return PhotoIcon;
    }
    if (['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(extension)) {
      return FilmIcon;
    }
    if (['mp3', 'wav', 'ogg', 'flac'].includes(extension)) {
      return MusicalNoteIcon;
    }
    if (['pdf'].includes(extension)) {
      return DocumentTextIcon;
    }
    return DocumentIcon;
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`
          dropzone cursor-pointer transition-all duration-200
          ${isDragActive ? 'active border-primary-500 bg-primary-50' : ''}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
          ${uploading ? 'pointer-events-none opacity-50' : ''}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          <div className={`
            w-16 h-16 rounded-full flex items-center justify-center transition-colors
            ${isDragActive ? 'bg-primary-100' : 'bg-gray-100'}
          `}>
            <CloudArrowUpIcon className={`
              w-8 h-8 transition-colors
              ${isDragActive ? 'text-primary-600' : 'text-gray-400'}
            `} />
          </div>
          
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isDragActive ? 'Solte os arquivos aqui' : 'Faça upload dos seus arquivos'}
            </h3>
            <p className="text-gray-600 mb-4">
              Arraste e solte arquivos aqui ou clique para selecionar
            </p>
            
            {!isDragActive && (
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <PhotoIcon className="w-4 h-4" />
                  <span>Imagens</span>
                </div>
                <div className="flex items-center space-x-1">
                  <DocumentIcon className="w-4 h-4" />
                  <span>Documentos</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FilmIcon className="w-4 h-4" />
                  <span>Vídeos</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MusicalNoteIcon className="w-4 h-4" />
                  <span>Áudios</span>
                </div>
              </div>
            )}
          </div>
          
          {!isDragActive && (
            <button className="btn-primary">
              Selecionar Arquivos
            </button>
          )}
        </div>
      </div>

      {/* Upload Progress */}
      {uploading && (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <div className="loading-spinner w-5 h-5"></div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Fazendo upload...</p>
              <p className="text-xs text-gray-500">Por favor, aguarde</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center space-x-4">
          <span>Tamanho máximo: 100MB por arquivo</span>
          <span>•</span>
          <span>Todos os tipos de arquivo são suportados</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <span>Formatos populares:</span>
          <div className="flex items-center space-x-1">
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">PDF</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">DOCX</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">XLSX</span>
            <span className="px-2 py-1 bg-gray-100 rounded text-xs">JPG</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadZone;
