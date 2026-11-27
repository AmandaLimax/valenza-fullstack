# Factory Insight API – Valenza (backend)

API REST em **Java 17 + Spring Boot 3.3** para o Projeto Integrador (UniSENAI SP – 2º semestre ADS).
Ela lê e grava os registros de produção das linhas de envase no banco **`valenza_pi`** (MySQL 8.4 no Amazon RDS)
e é consumida pelo frontend React.

## Estrutura em camadas

```
src/main/java/br/com/valenza/factoryinsight
├── model/        Entidades JPA e regras de negócio (Producao, LinhaEnvase, Turno, StatusLinha, MotivoParada, Calendario)
├── repository/   Acesso ao banco (Spring Data JPA)
├── service/      Regras de aplicação (ProducaoService, CatalogoService)
├── controller/   Endpoints REST
├── dto/          Objetos de entrada e saída da API (records)
├── config/       CORS e Swagger
└── exception/    Exceções e tratamento padronizado de erros
```

Conceitos de POO aplicados (detalhes no diagrama de classes):

- **Encapsulamento:** `Producao` não tem setters. Os dados só mudam por `registrar(...)` e `atualizar(...)`, que validam e recalculam os indicadores.
- **Responsabilidade única:** perdas, tempo de parada, eficiência e utilização são calculados só na classe `Producao`. Foi a ausência dessa regra que gerou as inconsistências encontradas no dataset.
- **Interface e polimorfismo:** `LinhaEnvase`, `Turno`, `StatusLinha` e `MotivoParada` implementam `ItemCatalogo`. Cada uma decide como é exibida (`Linha_01` → `Linha 01`, `Manha` → `Manhã`), e o `CatalogoService` trata todas da mesma forma.
- **Regras do processo:** status Parada ou Setup exigem motivo de parada; o tempo produtivo não pode passar do tempo disponível; a meta deve ser maior que zero.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/producao` | Lista registros. Filtros opcionais: `dataInicio`, `dataFim` (AAAA-MM-DD), `idLinha`, `idTurno`, `idStatus` |
| GET | `/api/producao/{id}` | Busca um registro |
| POST | `/api/producao` | Cadastra (a API calcula os indicadores) |
| PUT | `/api/producao/{id}` | Altera |
| DELETE | `/api/producao/{id}` | Exclui |
| GET | `/api/linhas`, `/api/turnos`, `/api/status`, `/api/motivos-parada` | Listas de apoio |
| GET | `/api/health` | Verifica se a API está no ar |

Documentação interativa (Swagger): **http://localhost:8080/swagger-ui.html**

Exemplo de cadastro:

```json
POST /api/producao
{
  "dataHora": "2026-05-16T04:00:00",
  "idLinha": 2, "idTurno": 1, "idStatus": 2, "idMotivoParada": 2,
  "metaProducaoUnid": 760, "producaoRealizadaUnid": 300,
  "tempoDisponivelMin": 60, "tempoProdutivoMin": 25
}
```

## Como executar

Pré-requisitos: **JDK 17+** e **Maven 3.9+** (ou a IDE IntelliJ/VS Code com suporte a Maven).

### Opção 1 – usando o banco do RDS

1. No Security Group do RDS, libere a porta 3306 para o seu IP (e, depois, para a EC2).
2. Defina as variáveis de ambiente (veja `.env.example`). **Não coloque a senha no código nem no GitHub.**

   Windows (PowerShell):
   ```powershell
   $env:DB_URL="jdbc:mysql://SEU-ENDPOINT.rds.amazonaws.com:3306/valenza_pi?useSSL=true&serverTimezone=America/Sao_Paulo"
   $env:DB_USERNAME="admin"
   $env:DB_PASSWORD="sua-senha"
   ```
   Linux/macOS:
   ```bash
   export DB_URL="jdbc:mysql://SEU-ENDPOINT.rds.amazonaws.com:3306/valenza_pi?useSSL=true&serverTimezone=America/Sao_Paulo"
   export DB_USERNAME=admin
   export DB_PASSWORD=sua-senha
   ```
3. Rode: `mvn spring-boot:run`
4. Abra http://localhost:8080/api/health e http://localhost:8080/swagger-ui.html

### Opção 2 – tudo local com Docker

```bash
docker compose up --build
```

O MySQL sobe com o script da pasta `database/` (estrutura e dados) e a API fica em http://localhost:8080.

### Testes

```bash
mvn test
```

`ProducaoTest` cobre as regras de negócio: cálculo de indicadores, produção acima da meta, parada sem motivo, tempo produtivo inválido, turno noturno e calendário.

## Banco de dados

> Observação: o dataset tratado segue o método da atividade de Ciência de Dados (preenchimento por coluna). Por isso, cerca de 150 registros têm perdas, eficiência ou utilização que não batem exatamente com a fórmula. A API recalcula esses indicadores quando um registro é **salvo**; então, ao editar um desses registros pelo sistema, os valores podem mudar. Evitem editar registros antigos em demonstrações ao vivo.

- `database/01_valenza_pi_estrutura_e_dados.sql`: estrutura e dados do `valenza_pi`, extraídos do backup do RDS. Contém apenas o banco do projeto, sem usuários ou senhas.

> ⚠️ Não versionem o `backup.sql` completo: ele contém o banco de sistema `mysql`, com o usuário `admin` e o hash da senha.
> Para gerar um backup só do projeto: `mysqldump -h ENDPOINT -u admin -p --databases valenza_pi > valenza_pi.sql`

## Deploy na EC2 (marco M6)

```bash
mvn package -DskipTests
scp target/factory-insight-api-1.0.0.jar ec2-user@IP-DA-EC2:~
# na EC2 (Java 17 instalado), com as variáveis DB_* e CORS_ORIGINS definidas:
java -jar factory-insight-api-1.0.0.jar
```

Ou com Docker: `docker build -t factory-insight-api .` e `docker run -p 8080:8080 --env-file .env factory-insight-api`.
Em `CORS_ORIGINS`, inclua o endereço do site do frontend no S3.
