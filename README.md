# Nutri App Backend

Backend API para o aplicativo de nutrição, construído com Node.js, Express e MySQL.

## Estrutura de Pastas

```
nutri-app-backend/
├── node_modules/          # Dependências do projeto
├── routes/                # Rotas da API
│   ├── auth.js           # Rotas de login/registro
│   └── students.js       # Rotas de alunos/nutricionista
├── utils/                # Utilitários
│   └── db.js             # Conexão com MySQL
├── middleware/           # Middlewares
│   └── auth.js           # Proteção de rotas com JWT
├── .env                  # Variáveis de ambiente (não comitar)
├── .env.example          # Exemplo de variáveis de ambiente
├── .gitignore            # Arquivos ignorados pelo Git
├── package.json          # Dependências do projeto
├── package-lock.json     # Lock de dependências
├── server.js             # Servidor principal
└── README.md             # Este arquivo
```

## Instalação

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar variáveis de ambiente:**
   - Copie `.env.example` para `.env`
   - Preencha com suas credenciais do Railway MySQL
   - Defina uma `JWT_SECRET` segura

3. **Executar o servidor:**
   ```bash
   # Desenvolvimento (com nodemon)
   npm run dev

   # Produção
   npm start
   ```

## Endpoints da API

### Autenticação

- **POST** `/api/auth/register` - Registrar novo usuário
  ```json
  {
    "email": "usuario@example.com",
    "password": "senha123",
    "name": "João Silva",
    "role": "nutritionist" // ou "student"
  }
  ```

- **POST** `/api/auth/login` - Fazer login
  ```json
  {
    "email": "usuario@example.com",
    "password": "senha123"
  }
  ```

### Alunos (Protegido com JWT)

- **GET** `/api/students` - Listar alunos
  - Nutricionista: vê apenas seus alunos
  - Admin: vê todos os alunos

- **GET** `/api/students/:id` - Buscar aluno específico

- **POST** `/api/students` - Criar novo aluno (apenas nutricionista)
  ```json
  {
    "name": "Maria Silva",
    "email": "maria@example.com",
    "age": 25,
    "weight": 70,
    "height": 1.65,
    "goal": "Perder peso"
  }
  ```

- **PUT** `/api/students/:id` - Atualizar aluno

- **DELETE** `/api/students/:id` - Deletar aluno

### Saúde

- **GET** `/api/health` - Verificar se o servidor está funcionando

## Autenticação

Todos os endpoints de alunos requerem um token JWT no header:

```
Authorization: Bearer seu_token_aqui
```

## Variáveis de Ambiente

| Variável | Descrição |
|----------|-----------|
| `MYSQLHOST` | Host do banco de dados MySQL |
| `MYSQLUSER` | Usuário do MySQL |
| `MYSQLPASSWORD` | Senha do MySQL |
| `MYSQLDATABASE` | Nome do banco de dados |
| `MYSQLPORT` | Porta do MySQL (padrão: 3306) |
| `JWT_SECRET` | Chave secreta para assinar JWTs |
| `PORT` | Porta do servidor (padrão: 3001) |

## Hospedagem no Railway

1. Crie um repositório Git e faça push do código
2. No Railway, crie um novo projeto e conecte seu repositório
3. Configure as variáveis de ambiente no Railway
4. O Railway automaticamente conectará as variáveis do MySQL

## Tecnologias Utilizadas

- **Express.js** - Framework web
- **MySQL2** - Cliente MySQL
- **bcryptjs** - Hash de senhas
- **jsonwebtoken** - Autenticação JWT
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Variáveis de ambiente

## Desenvolvimento

Para desenvolvimento local com hot reload:

```bash
npm run dev
```

Isso usará o `nodemon` para reiniciar o servidor automaticamente quando houver mudanças nos arquivos.

## Segurança

- Senhas são hasheadas com bcryptjs
- Autenticação via JWT
- Nutricionistas só podem acessar seus próprios alunos
- CORS configurado para aceitar requisições do frontend

## Próximas Etapas

1. Criar o script SQL para criar as tabelas (`create_db_mysql.sql`)
2. Conectar o frontend React à API
3. Testar todos os endpoints
4. Fazer deploy no Railway
