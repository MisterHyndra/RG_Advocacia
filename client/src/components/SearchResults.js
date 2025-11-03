import React from 'react';
import { useDrive } from '../contexts/DriveContext';
import FileItem from './FileItem';
import LoadingSpinner from './LoadingSpinner';
import {
  MagnifyingGlassIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const SearchResults = ({ onRename, onDelete, onPreview }) => {
  const { searchResults, isSearching, clearSearch } = useDrive();

  if (isSearching) {
    return (
      <div className="p-8 text-center">
        <LoadingSpinner size="large" />
        <p className="text-gray-500 mt-4">Buscando arquivos...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <MagnifyingGlassIcon className="w-6 h-6 text-gray-400" />
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Resultados da Busca
            </h2>
            <p className="text-sm text-gray-500">
              {searchResults.length} {searchResults.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
            </p>
          </div>
        </div>
        
        <button
          onClick={clearSearch}
          className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <XMarkIcon className="w-4 h-4" />
          <span>Limpar busca</span>
        </button>
      </div>

      {/* Results */}
      {searchResults.length === 0 ? (
        <div className="text-center py-12">
          <MagnifyingGlassIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhum resultado encontrado
          </h3>
          <p className="text-gray-500">
            Tente usar termos diferentes ou verifique a ortografia
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          {searchResults.map((item) => {
            const isFolder = item.mimeType === 'application/vnd.google-apps.folder';
            
            return (
              <FileItem
                key={item.id}
                item={item}
                type={isFolder ? 'folder' : 'file'}
                viewMode="list"
                onRename={onRename}
                onDelete={onDelete}
                onPreview={onPreview}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
