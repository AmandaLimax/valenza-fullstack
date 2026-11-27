# Factory Insight – frontend (Valenza)

Interface web em **React + TanStack Router + Recharts**, que consome a API REST do backend Spring Boot.

## Telas
- **Acesso**: login e cadastro (demonstrativos nesta versão, ver "Pendências").
- **Visão geral**: produção realizada, cumprimento da meta, eficiência média, perdas, planejado x realizado por dia, utilização do tempo e últimos registros.
- **Produção**: planejado x realizado e desempenho (eficiência média) por linha e por turno.
- **Paradas e perdas**: tempo parado, perdas e ocorrências, minutos por motivo de parada e detalhamento.
- **Registros**: cadastro, edição e exclusão de registros (CRUD na API), com pesquisa e paginação.

Todas as telas de análise têm filtros por período, linha, turno e status (ou motivo, na tela de paradas), além de pesquisa.
As opções dos filtros vêm do banco, pela API (`/api/linhas`, `/api/turnos`, `/api/status`, `/api/motivos-parada`).

## Como executar
1. Instale o Node.js 22 ou superior.
2. Deixe o backend rodando (veja o README do backend). Por padrão, ele fica em `http://localhost:8080`.
3. Copie `.env.example` para `.env` e ajuste `VITE_API_URL` se a API estiver em outro endereço.
4. Na pasta do projeto:
   ```sh
   npm install
   npm run dev
   ```
5. Abra o endereço exibido no terminal (normalmente http://localhost:5173).

Para gerar os arquivos de publicação: `npm run build` (pasta `dist/`, que vai para o bucket S3 no marco M6).
Antes do build de produção, defina `VITE_API_URL` com o endereço da API na EC2.

## Testes
`npm test` verifica a conversão dos dados da API, as chamadas GET/POST/PUT/DELETE, o tratamento de erros, os filtros, os indicadores, as regras de status e as notificações.

## Onde editar
- `src/lib/api.js`: endereço e chamadas HTTP da API.
- `src/lib/valenza.js`: conversão dos dados, filtros e cálculo dos indicadores.
- `src/lib/status.js`: cores dos status (Operando, Parada, Setup) e regra de motivo obrigatório.
- `src/routes/*.jsx`: telas.
- `src/components/*.jsx`: menu, filtros, cartões de indicadores e mensagens de carregamento/erro.
- `src/styles.css`: cores e aparência.

## O que mudou nesta versão (M4)
- Os dados fictícios e o armazenamento no navegador (`localStorage`) foram removidos. Todos os dados vêm da API.
- As telas foram alinhadas ao dataset real: turnos Manhã/Tarde/Noite, status Operando/Parada/Setup, motivos de parada e nenhuma referência a "produto", que não existe nos dados.
- Perdas, eficiência e utilização deixaram de ser calculadas no navegador ao cadastrar: a API calcula e devolve.
- A tela de paradas passou a usar os registros com status Parada ou Setup, que têm motivo associado no banco.
- Tabelas grandes ganharam paginação ("Mostrar mais") para lidar com os 5.000 registros.

## Pendências (próximos marcos)
- **Autenticação real (RF01 / RNF10):** o login ainda é demonstrativo (`src/lib/local-auth.js`). Basta trocar esse arquivo por chamadas a um endpoint de login quando o backend tiver autenticação.
- **Manual de utilização da interface** (entregável de Frameworks Front-end).
