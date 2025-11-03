import React, { useState } from 'react';
import { useDrive } from '../contexts/DriveContext';
import {
  FolderIcon,
  DocumentIcon,
  PhotoIcon,
  FilmIcon,
  MusicalNoteIcon,
  DocumentTextIcon,
  TableCellsIcon,
  PresentationChartLineIcon,
  EllipsisVerticalIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const FileItem = ({ 
  item, 
  type, 
  viewMode = 'grid', 
  onClick, 
  onRename, 
  onDelete, 
  onPreview 
}) => {
  const { downloadFile } = useDrive();
  const [showMenu, setShowMenu] = useState(false);

  const getFileIcon = (mimeType) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return { icon: FolderIcon, color: 'text-yellow-500', bg: 'bg-yellow-50' };
    }
    
    if (mimeType?.includes('image/')) {
      return { icon: PhotoIcon, color: 'text-purple-500', bg: 'bg-purple-50' };
    }
    
    if (mimeType?.includes('video/')) {
      return { icon: FilmIcon, color: 'text-pink-500', bg: 'bg-pink-50' };
    }
    
    if (mimeType?.includes('audio/')) {
      return { icon: MusicalNoteIcon, color: 'text-indigo-500', bg: 'bg-indigo-50' };
    }
    
    if (mimeType?.includes('pdf')) {
      return { icon: DocumentTextIcon, color: 'text-red-500', bg: 'bg-red-50' };
    }
    
    if (mimeType?.includes('spreadsheet') || mimeType?.includes('excel')) {
      return { icon: TableCellsIcon, color: 'text-green-500', bg: 'bg-green-50' };
    }
    
    if (mimeType?.includes('presentation') || mimeType?.includes('powerpoint')) {
      return { icon: PresentationChartLineIcon, color: 'text-orange-500', bg: 'bg-orange-50' };
    }
    
    if (mimeType?.includes('document') || mimeType?.includes('msword')) {
      return { icon: DocumentIcon, color: 'text-blue-500', bg: 'bg-blue-50' };
    }
    
    return { icon: DocumentIcon, color: 'text-gray-500', bg: 'bg-gray-50' };
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    try {
      return formatDistanceToNow(new Date(dateString), { 
        addSuffix: true, 
        locale: ptBR 
      });
    } catch {
      return '';
    }
  };

  const { icon: Icon, color, bg } = getFileIcon(item.mimeType);

  const handleMenuAction = (action, e) => {
    e.stopPropagation();
    setShowMenu(false);
    
    switch (action) {
      case 'preview':
        onPreview?.(item);
        break;
      case 'download':
        downloadFile(item.id, item.name);
        break;
      case 'rename':
        onRename?.(item);
        break;
      case 'delete':
        onDelete?.(item);
        break;
      case 'link':
        if (item.webViewLink) {
          window.open(item.webViewLink, '_blank');
        }
        break;
      default:
        break;
    }
  };

  const menuItems = [
    ...(type === 'file' ? [
      { icon: EyeIcon, label: 'Visualizar', action: 'preview' },
      { icon: ArrowDownTrayIcon, label: 'Baixar', action: 'download' },
    ] : []),
    ...(item.webViewLink ? [
      { icon: LinkIcon, label: 'Abrir no Drive', action: 'link' }
    ] : []),
    { icon: PencilIcon, label: 'Renomear', action: 'rename' },
    { icon: TrashIcon, label: 'Excluir', action: 'delete', danger: true }
  ];

  if (viewMode === 'list') {
    return (
      <div 
        className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer group transition-colors"
        onClick={onClick}
      >
        {/* Icon */}
        <div className={`w-10 h-10 rounded-lg ${bg} flex items-center justify-center mr-3`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        
        {/* Name */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">
            {item.name}
          </p>
        </div>
        
        {/* Size */}
        <div className="w-20 text-right">
          <p className="text-sm text-gray-500">
            {type === 'file' ? formatFileSize(item.size) : '—'}
          </p>
        </div>
        
        {/* Date */}
        <div className="w-32 text-right">
          <p className="text-sm text-gray-500">
            {formatDate(item.modifiedTime)}
          </p>
        </div>
        
        {/* Menu */}
        <div className="w-8 flex justify-center">
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 rounded hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <EllipsisVerticalIcon className="w-4 h-4 text-gray-500" />
            </button>
            
            {showMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                  {menuItems.map((menuItem, index) => (
                    <button
                      key={index}
                      onClick={(e) => handleMenuAction(menuItem.action, e)}
                      className={`
                        w-full flex items-center px-3 py-2 text-sm text-left hover:bg-gray-50 transition-colors
                        ${index === 0 ? 'rounded-t-lg' : ''}
                        ${index === menuItems.length - 1 ? 'rounded-b-lg' : ''}
                        ${menuItem.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700'}
                      `}
                    >
                      <menuItem.icon className="w-4 h-4 mr-3" />
                      {menuItem.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div 
      className="group relative p-4 rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm cursor-pointer transition-all bg-white"
      onClick={onClick}
    >
      {/* Menu Button */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className="p-1 rounded hover:bg-gray-100"
        >
          <EllipsisVerticalIcon className="w-4 h-4 text-gray-500" />
        </button>
        
        {showMenu && (
          <>
            <div 
              className="fixed inset-0 z-10"
              onClick={() => setShowMenu(false)}
            />
            <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
              {menuItems.map((menuItem, index) => (
                <button
                  key={index}
                  onClick={(e) => handleMenuAction(menuItem.action, e)}
                  className={`
                    w-full flex items-center px-3 py-2 text-sm text-left hover:bg-gray-50 transition-colors
                    ${index === 0 ? 'rounded-t-lg' : ''}
                    ${index === menuItems.length - 1 ? 'rounded-b-lg' : ''}
                    ${menuItem.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700'}
                  `}
                >
                  <menuItem.icon className="w-4 h-4 mr-3" />
                  {menuItem.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      
      {/* Thumbnail */}
      <div className="flex justify-center mb-3">
        {item.thumbnailLink ? (
          <img 
            src={item.thumbnailLink}
            alt={item.name}
            className="w-12 h-12 object-cover rounded"
          />
        ) : (
          <div className={`w-12 h-12 rounded-lg ${bg} flex items-center justify-center`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        )}
      </div>
      
      {/* Name */}
      <h3 className="text-sm font-medium text-gray-900 text-center truncate mb-1">
        {item.name}
      </h3>
      
      {/* Details */}
      <div className="text-xs text-gray-500 text-center space-y-1">
        {type === 'file' && item.size && (
          <p>{formatFileSize(item.size)}</p>
        )}
        <p>{formatDate(item.modifiedTime)}</p>
      </div>
    </div>
  );
};

export default FileItem;
