# OutFlow — frontend

Interface para organizar contas, parcelas, categorias e destinos de pagamento. O frontend usa React, Vite, TypeScript, Tailwind CSS v4 e Axios.

## Desenvolvimento

1. Na raiz do repositório, configure e inicie a API e o banco:

   ```sh
   cp .env.example .env
   docker compose up -d --build db backend
   docker compose exec backend alembic upgrade head
   ```

2. Instale as dependências e crie a configuração local do frontend:

   ```sh
   cd frontend
   npm install
   cp .env.example .env
   npm run dev
   ```

3. Abra o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

`VITE_API_URL` aponta para a URL base da API e, por padrão, usa `http://localhost:8000`. Para acessar o frontend por outro endereço, inclua a origem em `CORS_ORIGINS` no `.env` da raiz, separando múltiplas origens por vírgula.

## Scripts

- `npm run dev` inicia o servidor de desenvolvimento.
- `npm run build` gera os arquivos de produção em `dist/`.
- `npm run preview` serve localmente a versão de produção.
