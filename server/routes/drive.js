const express = require('express');
const multer = require('multer');
const { getDriveInstance } = require('../config/google');
const { authenticateToken, checkGoogleTokenValidity } = require('../middleware/auth');

const router = express.Router();

// Configurar multer para upload de arquivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB
  }
});

// Aplicar middleware de autenticação em todas as rotas
router.use(authenticateToken);
router.use(checkGoogleTokenValidity);

// Listar arquivos e pastas
router.get('/files', async (req, res) => {
  try {
    const { folderId = 'root', pageSize = 50, pageToken, q } = req.query;
    
    const drive = getDriveInstance(req.auth);
    
    let query = `'${folderId}' in parents and trashed=false`;
    if (q) {
      query += ` and name contains '${q}'`;
    }
    
    const response = await drive.files.list({
      q: query,
      pageSize: parseInt(pageSize),
      pageToken,
      fields: 'nextPageToken, files(id, name, mimeType, size, modifiedTime, createdTime, parents, webViewLink, thumbnailLink)',
      orderBy: 'folder,name'
    });
    
    // Separar pastas e arquivos
    const folders = response.data.files.filter(file => 
      file.mimeType === 'application/vnd.google-apps.folder'
    );
    
    const files = response.data.files.filter(file => 
      file.mimeType !== 'application/vnd.google-apps.folder'
    );
    
    res.json({
      folders,
      files,
      nextPageToken: response.data.nextPageToken,
      totalItems: folders.length + files.length
    });
    
  } catch (error) {
    console.error('Erro ao listar arquivos:', error);
    res.status(500).json({ error: 'Erro ao listar arquivos' });
  }
});

// Obter informações de uma pasta específica
router.get('/folder/:folderId', async (req, res) => {
  try {
    const { folderId } = req.params;
    const drive = getDriveInstance(req.auth);
    
    const folderInfo = await drive.files.get({
      fileId: folderId,
      fields: 'id, name, parents, createdTime, modifiedTime'
    });
    
    res.json(folderInfo.data);
    
  } catch (error) {
    console.error('Erro ao obter informações da pasta:', error);
    res.status(500).json({ error: 'Erro ao obter informações da pasta' });
  }
});

// Criar pasta
router.post('/folder', async (req, res) => {
  try {
    const { name, parentId = 'root' } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Nome da pasta é obrigatório' });
    }
    
    const drive = getDriveInstance(req.auth);
    
    const folderMetadata = {
      name,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId]
    };
    
    const response = await drive.files.create({
      resource: folderMetadata,
      fields: 'id, name, mimeType, createdTime, parents'
    });
    
    res.json(response.data);
    
  } catch (error) {
    console.error('Erro ao criar pasta:', error);
    res.status(500).json({ error: 'Erro ao criar pasta' });
  }
});

// Upload de arquivo
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { parentId = 'root', replaceFileId } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'Arquivo é obrigatório' });
    }
    
    const drive = getDriveInstance(req.auth);
    
    const fileMetadata = {
      name: req.file.originalname,
      parents: [parentId]
    };
    
    const media = {
      mimeType: req.file.mimetype,
      body: require('stream').Readable.from(req.file.buffer)
    };
    
    let response;
    
    if (replaceFileId) {
      // Substituir arquivo existente
      response = await drive.files.update({
        fileId: replaceFileId,
        media,
        fields: 'id, name, mimeType, size, modifiedTime, parents'
      });
    } else {
      // Criar novo arquivo
      response = await drive.files.create({
        resource: fileMetadata,
        media,
        fields: 'id, name, mimeType, size, modifiedTime, parents'
      });
    }
    
    res.json(response.data);
    
  } catch (error) {
    console.error('Erro no upload:', error);
    res.status(500).json({ error: 'Erro no upload do arquivo' });
  }
});

// Download de arquivo
router.get('/download/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const drive = getDriveInstance(req.auth);
    
    // Obter informações do arquivo
    const fileInfo = await drive.files.get({
      fileId,
      fields: 'name, mimeType'
    });
    
    // Download do arquivo
    const response = await drive.files.get({
      fileId,
      alt: 'media'
    }, { responseType: 'stream' });
    
    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.data.name}"`);
    res.setHeader('Content-Type', fileInfo.data.mimeType);
    
    response.data.pipe(res);
    
  } catch (error) {
    console.error('Erro no download:', error);
    res.status(500).json({ error: 'Erro no download do arquivo' });
  }
});

// Excluir arquivo ou pasta
router.delete('/file/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const drive = getDriveInstance(req.auth);
    
    await drive.files.delete({ fileId });
    
    res.json({ message: 'Arquivo excluído com sucesso' });
    
  } catch (error) {
    console.error('Erro ao excluir arquivo:', error);
    res.status(500).json({ error: 'Erro ao excluir arquivo' });
  }
});

// Renomear arquivo ou pasta
router.patch('/file/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }
    
    const drive = getDriveInstance(req.auth);
    
    const response = await drive.files.update({
      fileId,
      resource: { name },
      fields: 'id, name, mimeType, modifiedTime'
    });
    
    res.json(response.data);
    
  } catch (error) {
    console.error('Erro ao renomear:', error);
    res.status(500).json({ error: 'Erro ao renomear arquivo' });
  }
});

// Obter estatísticas do Drive
router.get('/stats', async (req, res) => {
  try {
    const drive = getDriveInstance(req.auth);
    
    // Obter informações sobre o espaço de armazenamento
    const about = await drive.about.get({
      fields: 'storageQuota, user'
    });
    
    // Contar arquivos por tipo
    const allFiles = await drive.files.list({
      q: 'trashed=false',
      fields: 'files(mimeType)',
      pageSize: 1000
    });
    
    const fileTypes = {};
    let totalFiles = 0;
    let totalFolders = 0;
    
    allFiles.data.files.forEach(file => {
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        totalFolders++;
      } else {
        totalFiles++;
        const type = getFileType(file.mimeType);
        fileTypes[type] = (fileTypes[type] || 0) + 1;
      }
    });
    
    res.json({
      storage: about.data.storageQuota,
      user: about.data.user,
      totalFiles,
      totalFolders,
      fileTypes
    });
    
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({ error: 'Erro ao obter estatísticas' });
  }
});

// Buscar arquivos
router.get('/search', async (req, res) => {
  try {
    const { q, type } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Termo de busca é obrigatório' });
    }
    
    const drive = getDriveInstance(req.auth);
    
    let query = `name contains '${q}' and trashed=false`;
    
    if (type && type !== 'all') {
      const mimeTypes = getMimeTypesByCategory(type);
      if (mimeTypes.length > 0) {
        const mimeQuery = mimeTypes.map(mime => `mimeType='${mime}'`).join(' or ');
        query += ` and (${mimeQuery})`;
      }
    }
    
    const response = await drive.files.list({
      q: query,
      pageSize: 50,
      fields: 'files(id, name, mimeType, size, modifiedTime, parents, webViewLink, thumbnailLink)',
      orderBy: 'name'
    });
    
    res.json(response.data.files);
    
  } catch (error) {
    console.error('Erro na busca:', error);
    res.status(500).json({ error: 'Erro na busca' });
  }
});

// Função auxiliar para categorizar tipos de arquivo
function getFileType(mimeType) {
  if (mimeType.includes('image/')) return 'Imagens';
  if (mimeType.includes('video/')) return 'Vídeos';
  if (mimeType.includes('audio/')) return 'Áudios';
  if (mimeType.includes('pdf')) return 'PDFs';
  if (mimeType.includes('document') || mimeType.includes('msword')) return 'Documentos';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'Planilhas';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'Apresentações';
  if (mimeType.includes('text/')) return 'Textos';
  return 'Outros';
}

// Função auxiliar para obter mime types por categoria
function getMimeTypesByCategory(category) {
  const categories = {
    images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    documents: [
      'application/vnd.google-apps.document',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    spreadsheets: [
      'application/vnd.google-apps.spreadsheet',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ],
    presentations: [
      'application/vnd.google-apps.presentation',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ],
    pdfs: ['application/pdf'],
    videos: ['video/mp4', 'video/avi', 'video/mov', 'video/wmv'],
    audios: ['audio/mp3', 'audio/wav', 'audio/ogg']
  };
  
  return categories[category] || [];
}

module.exports = router;
