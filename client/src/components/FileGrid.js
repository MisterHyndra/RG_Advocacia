import React, { useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import FileItem from './FileItem';
import LoadingSpinner from './LoadingSpinner';
import {
  FolderIcon,
  DocumentIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  AdjustmentsHorizontalIcon
} from '@heroicons/react/24/outline';

const FileGrid = ({ onRename, onDelete, onPreview }) => {
  const { 
    files, 
    folders, 
    loading, 
    folderPath, 
    navigateToFolder 
  } = useDrive();
  
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('name'); // 'name', 'date', 'size', 'type'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' or 'desc'

  // Função para ordenar itens
  const sortItems = (items, type = 'file') => {
    return [...items].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'date':
          aValue = new Date(a.modifiedTime);
          bValue = new Date(b.modifiedTime);
          break;
        case 'size':
          aValue = parseInt(a.size) || 0;
          bValue = parseInt(b.size) || 0;
          break;
        case 'type':
          aValue = a.mimeType || '';
          bValue = b.mimeType || '';
          break;
        default:
          return 0;
      }
      
      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const handleSort = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const sortedFolders = sortItems(folders, 'folder');
  const sortedFiles = sortItems(files, 'file');

  if (loading) {
    return (
      <div className="p-8">
        <LoadingSpinner size="large" />
        <p className="text-center text-gray-500 mt-4">Carregando arquivos...</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            {folderPath[folderPath.length - 1]?.name || 'Meu Drive'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {folders.length} pastas, {files.length} arquivos
          </p>
        </div>
        
        {/* View Controls */}
        <div className="flex items-center space-x-2">
          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [newSortBy, newSortOrder] = e.target.value.split('-');
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
              }}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="name-asc">Nome (A-Z)</option>
              <option value="name-desc">Nome (Z-A)</option>
              <option value="date-desc">Mais recente</option>
              <option value="date-asc">Mais antigo</option>
              <option value="size-desc">Maior tamanho</option>
              <option value="size-asc">Menor tamanho</option>
              <option value="type-asc">Tipo</option>
            </select>
            <AdjustmentsHorizontalIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex border border-gray-300 rounded-lg">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-l-lg transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Visualização em grade"
            >
              <ViewColumnsIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-r-lg transition-colors ${
                viewMode === 'list' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              title="Visualização em lista"
            >
              <ListBulletIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {folders.length === 0 && files.length === 0 && (
        <div className="text-center py-12">
          <FolderIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Esta pasta está vazia
          </h3>
          <p className="text-gray-500 mb-6">
            Faça upload de arquivos ou crie uma nova pasta para começar
          </p>
        </div>
      )}

      {/* Content */}
      {(folders.length > 0 || files.length > 0) && (
        <div className={`
          ${viewMode === 'grid' 
            ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4' 
            : 'space-y-1'
          }
        `}>
          {/* Folders */}
          {sortedFolders.map((folder) => (
            <FileItem
              key={folder.id}
              item={folder}
              type="folder"
              viewMode={viewMode}
              onClick={() => navigateToFolder(folder.id, folder.name)}
              onRename={onRename}
              onDelete={onDelete}
              onPreview={onPreview}
            />
          ))}
          
          {/* Files */}
          {sortedFiles.map((file) => (
            <FileItem
              key={file.id}
              item={file}
              type="file"
              viewMode={viewMode}
              onRename={onRename}
              onDelete={onDelete}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileGrid;
