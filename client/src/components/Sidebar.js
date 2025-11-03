import React from 'react';
import { useDrive } from '../contexts/DriveContext';
import { useAuth } from '../contexts/AuthContext';
import {
  HomeIcon,
  FolderIcon,
  ChartBarIcon,
  PlusIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const Sidebar = ({ isOpen, onToggle, onShowStats, onCreateFolder }) => {
  const { folderPath, navigateToBreadcrumb, stats } = useDrive();
  const { logout } = useAuth();

  const menuItems = [
    {
      icon: HomeIcon,
      label: 'Início',
      onClick: () => navigateToBreadcrumb(0),
      active: folderPath.length === 1
    },
    {
      icon: ChartBarIcon,
      label: 'Estatísticas',
      onClick: onShowStats
    },
    {
      icon: PlusIcon,
      label: 'Nova Pasta',
      onClick: onCreateFolder
    }
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-all duration-300
        ${isOpen ? 'w-64' : 'w-16'}
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {isOpen && (
              <h2 className="text-lg font-semibold text-gray-900">
                Drive Manager
              </h2>
            )}
            <button
              onClick={onToggle}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {isOpen ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <Bars3Icon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className={`
                w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors
                ${item.active 
                  ? 'bg-primary-50 text-primary-700 border border-primary-200' 
                  : 'text-gray-700 hover:bg-gray-100'
                }
                ${!isOpen ? 'justify-center' : ''}
              `}
              title={!isOpen ? item.label : ''}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {isOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Breadcrumb Navigation */}
        {isOpen && folderPath.length > 1 && (
          <div className="px-4 py-2 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Localização</h3>
            <div className="space-y-1">
              {folderPath.map((folder, index) => (
                <button
                  key={folder.id}
                  onClick={() => navigateToBreadcrumb(index)}
                  className={`
                    w-full flex items-center space-x-2 px-2 py-1 rounded text-sm transition-colors text-left
                    ${index === folderPath.length - 1 
                      ? 'text-primary-600 bg-primary-50' 
                      : 'text-gray-600 hover:bg-gray-50'
                    }
                  `}
                >
                  <FolderIcon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Storage Info */}
        {isOpen && stats && (
          <div className="px-4 py-2 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Armazenamento</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Usado</span>
                <span className="font-medium">
                  {formatBytes(stats.storage?.usage || 0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total</span>
                <span className="font-medium">
                  {formatBytes(stats.storage?.limit || 0)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary-600 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((stats.storage?.usage || 0) / (stats.storage?.limit || 1)) * 100,
                      100
                    )}%`
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={logout}
            className={`
              w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-colors
              ${!isOpen ? 'justify-center' : ''}
            `}
            title={!isOpen ? 'Sair' : ''}
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5 flex-shrink-0" />
            {isOpen && <span className="font-medium">Sair</span>}
          </button>
        </div>
      </div>
    </>
  );
};

// Função auxiliar para formatar bytes
const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export default Sidebar;
