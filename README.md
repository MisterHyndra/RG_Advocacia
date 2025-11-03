# 🚀 Google Drive Dashboard

Um dashboard moderno e intuitivo para gerenciar seus arquivos do Google Drive diretamente pela web. Faça upload, download, organize pastas e visualize arquivos com uma interface elegante e responsiva.

## ✨ Funcionalidades

### 🔐 Autenticação Segura
- Login com Google OAuth 2.0
- Sessões seguras com JWT
- Renovação automática de tokens

### 📁 Gerenciamento de Arquivos
- **Upload**: Arrastar e soltar arquivos (até 100MB)
- **Download**: Baixar arquivos individuais
- **Visualização**: Prévia de imagens, PDFs e documentos
- **Busca**: Encontrar arquivos rapidamente
- **Filtros**: Por tipo de arquivo e data

### 📂 Gerenciamento de Pastas
- Criar pastas e subpastas
- Navegação em árvore
- Breadcrumb navigation
- Renomear e excluir pastas

### 📊 Estatísticas e Analytics
- Gráficos de uso de armazenamento
- Distribuição por tipo de arquivo
- Contadores de arquivos e pastas
- Visualização em tempo real

### 🎨 Interface Moderna
- Design responsivo (mobile-first)
- Modo de visualização em grade e lista
- Drag & drop intuitivo
- Notificações em tempo real
- Tema moderno com Tailwind CSS

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18** - Framework principal
- **Tailwind CSS** - Estilização
- **React Router** - Navegação
- **Axios** - Requisições HTTP
- **React Dropzone** - Upload de arquivos
- **Recharts** - Gráficos e estatísticas
- **React Hot Toast** - Notificações
- **Heroicons** - Ícones

### Backend
- **Node.js** - Runtime
- **Express** - Framework web
- **Google APIs** - Integração com Drive
- **JWT** - Autenticação
- **Multer** - Upload de arquivos
- **Helmet** - Segurança
- **CORS** - Cross-origin requests

## 🚀 Como Executar

### Pré-requisitos
- Node.js 16+ 
- NPM ou Yarn
- Conta Google Cloud Platform
- Credenciais OAuth 2.0 do Google

### 1. Configuração do Google Cloud

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Ative a **Google Drive API**
4. Vá em **Credenciais** > **Criar Credenciais** > **ID do cliente OAuth 2.0**
5. Configure as URLs de redirecionamento:
   - `http://localhost:5000/auth/google/callback` (desenvolvimento)
   - `https://seudominio.com/auth/google/callback` (produção)

### 2. Instalação

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/google-drive-dashboard.git
cd google-drive-dashboard

# Instale todas as dependências
npm run install-all
```

### 3. Configuração das Variáveis de Ambiente

Crie um arquivo `.env` na pasta `server/`:

```env
# Google OAuth 2.0 Credentials
GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback

# JWT Secret (gere uma string aleatória segura)
JWT_SECRET=sua_chave_jwt_super_secreta_aqui

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 4. Executar o Projeto

```bash
# Executar frontend e backend simultaneamente
npm run dev

# Ou executar separadamente:
# Backend (porta 5000)
npm run server

# Frontend (porta 3000)
npm run client
```

### 5. Acessar a Aplicação

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 📁 Estrutura do Projeto

```
google-drive-dashboard/
├── client/                 # Frontend React
│   ├── public/
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   ├── contexts/       # Context API
│   │   ├── pages/          # Páginas principais
│   │   └── index.css       # Estilos globais
│   ├── package.json
│   └── tailwind.config.js
├── server/                 # Backend Node.js
│   ├── config/             # Configurações
│   ├── middleware/         # Middlewares
│   ├── routes/             # Rotas da API
│   ├── index.js            # Servidor principal
│   └── package.json
├── package.json            # Scripts principais
└── README.md
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Executar frontend + backend
npm run server          # Apenas backend
npm run client          # Apenas frontend

# Produção
npm run build           # Build do frontend
npm start              # Executar em produção

# Instalação
npm run install-all    # Instalar todas as dependências
```

## 🔒 Segurança

- **HTTPS**: Obrigatório em produção
- **CORS**: Configurado para domínios específicos
- **Rate Limiting**: Proteção contra spam
- **Helmet**: Headers de segurança
- **JWT**: Tokens seguros com expiração
- **Validação**: Sanitização de inputs

## 🌐 Deploy

### Vercel (Frontend)
1. Conecte seu repositório ao Vercel
2. Configure as variáveis de ambiente
3. Deploy automático a cada push

### Railway/Heroku (Backend)
1. Configure as variáveis de ambiente
2. Atualize as URLs de callback no Google Cloud
3. Deploy da pasta `server/`

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 🆘 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Verifique se todas as dependências estão instaladas
2. Confirme se as credenciais do Google estão corretas
3. Verifique os logs do console para erros
4. Abra uma [issue](https://github.com/seu-usuario/google-drive-dashboard/issues) no GitHub

## 🎯 Roadmap

- [ ] Modo escuro
- [ ] Compartilhamento de arquivos
- [ ] Histórico de atividades
- [ ] Sincronização offline
- [ ] App mobile (React Native)
- [ ] Integração com outros serviços de nuvem

---

Desenvolvido com ❤️ usando React e Node.js
