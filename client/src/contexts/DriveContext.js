import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const DriveContext = createContext();

export const useDrive = () => {
  const context = useContext(DriveContext);
  if (!context) {
    throw new Error('useDrive deve ser usado dentro de um DriveProvider');
  }
  return context;
};

export const DriveProvider = ({ children }) => {
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentFolder, setCurrentFolder] = useState('root');
  const [folderPath, setFolderPath] = useState([{ id: 'root', name: 'Meu Drive' }]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stats, setStats] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Listar arquivos e pastas
  const loadFiles = useCallback(async (folderId = 'root', showToast = false) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/drive/files?folderId=${folderId}`);
      setFiles(response.data.files);
      setFolders(response.data.folders);
      
      if (showToast) {
        toast.success('Arquivos atualizados');
      }
    } catch (error) {
      console.error('Erro ao carregar arquivos:', error);
      toast.error('Erro ao carregar arquivos');
    } finally {
      setLoading(false);
    }
  }, []);

  // Navegar para uma pasta
  const navigateToFolder = useCallback(async (folderId, folderName) => {
    setCurrentFolder(folderId);
    
    if (folderId === 'root') {
      setFolderPath([{ id: 'root', name: 'Meu Drive' }]);
    } else {
      // Adicionar pasta ao caminho se não estiver lá
      const existingIndex = folderPath.findIndex(folder => folder.id === folderId);
      if (existingIndex === -1) {
        setFolderPath(prev => [...prev, { id: folderId, name: folderName }]);
      } else {
        // Se já existe, cortar o caminho até essa pasta
        setFolderPath(prev => prev.slice(0, existingIndex + 1));
      }
    }
    
    await loadFiles(folderId);
  }, [folderPath, loadFiles]);

  // Navegar usando breadcrumb
  const navigateToBreadcrumb = useCallback(async (index) => {
    const targetFolder = folderPath[index];
    setFolderPath(prev => prev.slice(0, index + 1));
    setCurrentFolder(targetFolder.id);
    await loadFiles(targetFolder.id);
  }, [folderPath, loadFiles]);

  // Criar pasta
  const createFolder = useCallback(async (name, parentId = currentFolder) => {
    try {
      const response = await axios.post('/api/drive/folder', {
        name,
        parentId
      });
      
      toast.success('Pasta criada com sucesso');
      await loadFiles(currentFolder);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar pasta:', error);
      toast.error('Erro ao criar pasta');
      throw error;
    }
  }, [currentFolder, loadFiles]);

  // Upload de arquivo
  const uploadFile = useCallback(async (file, parentId = currentFolder, replaceFileId = null) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('parentId', parentId);
      
      if (replaceFileId) {
        formData.append('replaceFileId', replaceFileId);
      }

      const response = await axios.post('/api/drive/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          // Você pode usar isso para mostrar progresso
          console.log(`Upload: ${percentCompleted}%`);
        },
      });

      const message = replaceFileId ? 'Arquivo substituído com sucesso' : 'Upload concluído com sucesso';
      toast.success(message);
      await loadFiles(currentFolder);
      return response.data;
    } catch (error) {
      console.error('Erro no upload:', error);
      toast.error('Erro no upload do arquivo');
      throw error;
    } finally {
      setUploading(false);
    }
  }, [currentFolder, loadFiles]);

  // Download de arquivo
  const downloadFile = useCallback(async (fileId, fileName) => {
    try {
      const response = await axios.get(`/api/drive/download/${fileId}`, {
        responseType: 'blob',
      });

      // Criar URL para download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download iniciado');
    } catch (error) {
      console.error('Erro no download:', error);
      toast.error('Erro no download do arquivo');
    }
  }, []);

  // Excluir arquivo ou pasta
  const deleteFile = useCallback(async (fileId, fileName) => {
    try {
      await axios.delete(`/api/drive/file/${fileId}`);
      toast.success(`${fileName} excluído com sucesso`);
      await loadFiles(currentFolder);
    } catch (error) {
      console.error('Erro ao excluir:', error);
      toast.error('Erro ao excluir arquivo');
    }
  }, [currentFolder, loadFiles]);

  // Renomear arquivo ou pasta
  const renameFile = useCallback(async (fileId, newName) => {
    try {
      await axios.patch(`/api/drive/file/${fileId}`, { name: newName });
      toast.success('Renomeado com sucesso');
      await loadFiles(currentFolder);
    } catch (error) {
      console.error('Erro ao renomear:', error);
      toast.error('Erro ao renomear');
    }
  }, [currentFolder, loadFiles]);

  // Buscar arquivos
  const searchFiles = useCallback(async (query, type = 'all') => {
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      const response = await axios.get(`/api/drive/search?q=${encodeURIComponent(query)}&type=${type}`);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Erro na busca:', error);
      toast.error('Erro na busca');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Limpar busca
  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setIsSearching(false);
  }, []);

  // Carregar estatísticas
  const loadStats = useCallback(async () => {
    try {
      const response = await axios.get('/api/drive/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  }, []);

  const value = {
    files,
    folders,
    currentFolder,
    folderPath,
    loading,
    uploading,
    stats,
    searchResults,
    isSearching,
    loadFiles,
    navigateToFolder,
    navigateToBreadcrumb,
    createFolder,
    uploadFile,
    downloadFile,
    deleteFile,
    renameFile,
    searchFiles,
    clearSearch,
    loadStats
  };

  return (
    <DriveContext.Provider value={value}>
      {children}
    </DriveContext.Provider>
  );
};
