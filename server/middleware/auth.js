const jwt = require('jsonwebtoken');
const { setCredentials } = require('../config/google');

// Middleware para verificar autenticação
const authenticateToken = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso requerido' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    
    // Configurar credenciais do Google
    if (decoded.tokens) {
      req.auth = setCredentials(decoded.tokens);
    }
    
    next();
  } catch (error) {
    console.error('Erro na verificação do token:', error);
    return res.status(403).json({ error: 'Token inválido' });
  }
};

// Middleware para verificar se o token do Google ainda é válido
const checkGoogleTokenValidity = async (req, res, next) => {
  try {
    if (req.auth && req.user.tokens) {
      // Verificar se o token ainda é válido fazendo uma chamada simples
      const { google } = require('googleapis');
      const oauth2 = google.oauth2({ version: 'v2', auth: req.auth });
      await oauth2.userinfo.get();
    }
    next();
  } catch (error) {
    console.error('Token do Google expirado ou inválido:', error);
    
    // Limpar cookie e retornar erro
    res.clearCookie('token');
    return res.status(401).json({ 
      error: 'Sessão expirada', 
      message: 'Por favor, faça login novamente' 
    });
  }
};

module.exports = {
  authenticateToken,
  checkGoogleTokenValidity
};
