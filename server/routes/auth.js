const express = require('express');
const jwt = require('jsonwebtoken');
const { getAuthUrl, getTokens, setCredentials, getUserInfo } = require('../config/google');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Iniciar processo de autenticação
router.get('/google', (req, res) => {
  try {
    const authUrl = getAuthUrl();
    res.json({ authUrl });
  } catch (error) {
    console.error('Erro ao gerar URL de autenticação:', error);
    res.status(500).json({ error: 'Erro ao iniciar autenticação' });
  }
});

// Callback do Google OAuth
router.get('/google/callback', async (req, res) => {
  const { code, error } = req.query;

  // Se houve erro na autorização
  if (error) {
    console.error('Erro na autorização Google:', error);
    return res.redirect(`${process.env.CLIENT_URL}?error=auth_denied`);
  }

  if (!code) {
    console.error('Código de autorização não recebido');
    return res.redirect(`${process.env.CLIENT_URL}?error=no_code`);
  }

  try {
    console.log('Processando callback com código:', code.substring(0, 20) + '...');
    
    // Obter tokens
    const tokens = await getTokens(code);
    console.log('Tokens obtidos com sucesso');
    
    // Configurar credenciais
    const auth = setCredentials(tokens);
    
    // Obter informações do usuário
    const userInfo = await getUserInfo(auth);
    console.log('Informações do usuário obtidas:', userInfo.email);
    
    // Criar JWT
    const jwtPayload = {
      id: userInfo.id,
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
      tokens: tokens
    };
    
    const token = jwt.sign(jwtPayload, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // Definir cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
    });
    
    console.log('Login realizado com sucesso para:', userInfo.email);
    
    // Redirecionar para o frontend
    res.redirect(`${process.env.CLIENT_URL}/dashboard`);
    
  } catch (error) {
    console.error('Erro no callback do Google:', error);
    console.error('Stack trace:', error.stack);
    res.redirect(`${process.env.CLIENT_URL}?error=auth_failed&message=${encodeURIComponent(error.message)}`);
  }
});

// Verificar status de autenticação
router.get('/status', authenticateToken, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      picture: req.user.picture
    }
  });
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logout realizado com sucesso' });
});

// Refresh token (renovar sessão)
router.post('/refresh', authenticateToken, async (req, res) => {
  try {
    // Verificar se o token ainda é válido
    const { google } = require('googleapis');
    const oauth2 = google.oauth2({ version: 'v2', auth: req.auth });
    const userInfo = await oauth2.userinfo.get();
    
    // Criar novo JWT
    const jwtPayload = {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      picture: req.user.picture,
      tokens: req.user.tokens
    };
    
    const newToken = jwt.sign(jwtPayload, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // Atualizar cookie
    res.cookie('token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
    
    res.json({ message: 'Token renovado com sucesso' });
    
  } catch (error) {
    console.error('Erro ao renovar token:', error);
    res.clearCookie('token');
    res.status(401).json({ error: 'Erro ao renovar sessão' });
  }
});

module.exports = router;
