# 🚀 Guia de Instalação - Google Drive Dashboard

## ⚠️ IMPORTANTE: Configuração do Google Cloud

Suas credenciais estão configuradas, mas você precisa **atualizar a URL de redirecionamento** no Google Cloud Console:

### 1. Acesse o Google Cloud Console
1. Vá para [console.cloud.google.com](https://console.cloud.google.com)
2. Selecione seu projeto
3. Vá em **APIs e Serviços** > **Credenciais**
4. Clique no seu **ID do cliente OAuth 2.0**
5. Em **URIs de redirecionamento autorizados**, adicione:
   ```
   http://localhost:5000/auth/google/callback
   ```
6. Salve as alterações

### 2. Verificar APIs Habilitadas
Certifique-se de que estas APIs estão habilitadas:
- ✅ **Google Drive API**
- ✅ **Google+ API** (para informações do usuário)

## 📦 Instalação do Projeto

### Pré-requisitos
- **Node.js 16+** ([baixar aqui](https://nodejs.org/))
- **NPM** (vem com Node.js)

### Passo 1: Instalar Dependências

```bash
# Instalar dependências do projeto principal
npm install

# Instalar dependências do servidor
cd server
npm install

# Instalar dependências do cliente
cd ../client
npm install

# Voltar para a raiz
cd ..
```

**OU use o comando rápido:**
```bash
npm run install-all
```

### Passo 2: Configurar Variáveis de Ambiente

O arquivo `server/config.env` já está configurado com suas credenciais. Se precisar alterar algo:

```env
GOOGLE_CLIENT_ID=seu_client_id_aqui
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
JWT_SECRET=sua_chave_jwt_super_secreta_mude_em_producao
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

## 🚀 Executar o Projeto

### Opção 1: Executar Tudo Junto (Recomendado)
```bash
npm run dev
```
Isso vai iniciar:
- **Backend** na porta 5000
- **Frontend** na porta 3000

### Opção 2: Executar Separadamente
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend  
npm run client
```

## 🌐 Acessar a Aplicação

Após executar, acesse:
- **Dashboard**: http://localhost:3000
- **API Backend**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## ✅ Testando a Instalação

1. **Acesse** http://localhost:3000
2. **Clique** em "Entrar com Google"
3. **Faça login** com sua conta Google
4. **Permita** o acesso ao Google Drive
5. **Você será redirecionado** para o dashboard

## 🔧 Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Frontend + Backend
npm run server          # Apenas backend
npm run client          # Apenas frontend

# Instalação
npm run install-all     # Instalar todas as dependências

# Build para produção
npm run build           # Build do frontend
```

## 🐛 Resolução de Problemas

### Erro: "redirect_uri_mismatch"
- ✅ Verifique se adicionou `http://localhost:5000/auth/google/callback` no Google Cloud Console

### Erro: "Access blocked"
- ✅ Certifique-se de que as APIs estão habilitadas
- ✅ Verifique se o projeto está no modo de teste (adicione seu email como usuário de teste)

### Erro: "Cannot connect to server"
- ✅ Verifique se o backend está rodando na porta 5000
- ✅ Verifique se não há conflito de portas

### Erro: "Module not found"
- ✅ Execute `npm run install-all` novamente
- ✅ Verifique se está na pasta correta

## 📱 Funcionalidades Disponíveis

Após a instalação, você terá acesso a:

### 🔐 Autenticação
- Login seguro com Google
- Sessões persistentes

### 📁 Gerenciamento de Arquivos
- Upload por drag & drop (até 100MB)
- Download de arquivos
- Visualização de imagens e documentos
- Busca avançada

### 📂 Gerenciamento de Pastas
- Criar/renomear/excluir pastas
- Navegação em árvore
- Breadcrumb navigation

### 📊 Estatísticas
- Gráficos de uso do Drive
- Distribuição por tipo de arquivo
- Informações de armazenamento

## 🎯 Próximos Passos

1. **Teste** todas as funcionalidades
2. **Personalize** as configurações se necessário
3. **Deploy** em produção (Vercel + Railway/Heroku)

## 🆘 Suporte

Se tiver problemas:
1. Verifique os logs no console do navegador (F12)
2. Verifique os logs do terminal onde o servidor está rodando
3. Confirme se todas as dependências foram instaladas
4. Verifique se as URLs no Google Cloud estão corretas

---

✅ **Projeto pronto para uso!** 🎉
