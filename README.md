<div align="center">
  <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1200&auto=format&fit=crop" alt="Backend and Database Code Banner" style="border-radius: 10px; margin-bottom: 20px;" />
</div>

# Linketinder - Arquitetura Limpa, API RESTful & Integração Full-Stack

Projeto Full-Stack desenvolvido para o desafio **ZG-HERO** (`K2-T4: Integrar Front/Back sem framework`).
Um sistema inovador de recrutamento que une o modelo de networking do LinkedIn com a dinâmica ágil de "Match" do Tinder, aplicando o conceito de **recrutamento às cegas** para focar em competências técnicas antes da revelação de identidade.

**Desenvolvedor:** Michel Lavanere Sampaio

---

## 1. Refatoração MVC (Model-View-Controller)
Nesta versão, a aplicação (Frontend e Backend) foi estruturada para aderir estritamente ao padrão arquitetural **MVC**, operando de forma desacoplada no modelo Cliente-Servidor sem uso de frameworks web.

- **View (Frontend Web e Terminal Groovy):** Interfaces exclusivas para apresentação e coleta de dados. Nenhuma regra de negócio reside aqui. A View capta a entrada do usuário e transfere o estado (Model) para o Controller responsável.
- **Controller (Orquestradores):** Atuam como roteadores do sistema. Recebem as requisições HTTP nos Servlets ou eventos da interface, delegam a validação para a camada de `Service` e retornam um status (`boolean`) ou payloads JSON limpos para a View.
- **Model (Domínio e Persistência):** Compreende as entidades clássicas (`Candidato`, `Empresa`, `Vaga`, `Competencia`, `Recrutador`) juntamente com as regras de negócio segregadas nos `Services` e o acesso a dados contido nos `DAOs`.

### Fluxo Arquitetural de Requisições MVC

<div align="center">
  <img src="./assets/mvc-fluxo.svg" alt="Diagrama de Fluxo MVC" width="100%" />
</div>

---

## 2. Refatoração SOLID e Clean Architecture
A aplicação foi construída com base nos 5 princípios **SOLID** e nas boas práticas de **Clean Code** de Robert C. Martin:

1. **(S) Responsabilidade Única (SRP):**
- *Backend:* Separação estrita entre `Models` (estado), `DTOs` (projeção segura), `Services` (regras de negócio), `DAOs` (persistência) e `Servlets` (camada HTTP). A classe `GerenciadorDePerfis` atua como padrão *Facade*.
- *Frontend:* A lógica das páginas foi dividida no padrão MVC, isolando validações nativas em classes especialistas (`RegexValidator` e `DocumentValidator`) e a comunicação de rede em serviços `*ApiService`.
2. **(O) Aberto/Fechado (OCP):**
- Criação de contratos que permitem a expansão do sistema (ex: alternar persistência entre `LocalStorage` e API REST) sem modificar as regras de negócio existentes.
3. **(L) Substituição de Liskov (LSP):**
- Utilização correta de herança clássica nos domínios (ex: `Candidato extends Pessoa` e `Empresa extends Pessoa`), garantindo que subclasses substituam as classes pai sem quebrar a integridade estrutural.
4. **(I) Segregação de Interface (ISP):**
- Substituição de interfaces infladas por interfaces coesas: `ICrudDAO`, `IMatchDAO`, `IRecrutadorDAO` e `IDatabaseConnection` no Backend; `ICrudService` e `IAuthService` no Frontend.
5. **(D) Inversão de Dependência (DIP):**
- *Core da Arquitetura:* Classes de alto nível não instanciam integrações concretas; dependem exclusivamente de **Interfaces injetadas via Construtor** (nos `Services` do Backend e nos *Composition Roots* de cada página no Frontend).
- *Impacto nos Testes:* Graças ao DIP, a suíte de testes com **Spock Framework** mocka interfaces nativamente, tornando os testes de unidade independentes da infraestrutura.

---

## 3. Design Patterns (Padrões de Projeto)

Para garantir escalabilidade, testabilidade e baixo acoplamento na infraestrutura, a camada de persistência e orquestração foi desenhada utilizando padrões do catálogo GoF (*Gang of Four*) e padrões corporativos:

### Estrutura dos Padrões

<div align="center">
  <img src="./assets/design-patterns.svg" alt="Diagrama de Padrões de Projeto" width="60%" />
</div>

- **Facade:** Aplicado no `GerenciadorDePerfis`, isola as Views interativas do console da complexidade dos múltiplos subsistemas (`Controllers` e `Services`).
- **Factory Method:** Implementado na `ConnectionFactory` para abstrair a criação de conexões com o banco de dados. Os DAOs desconhecem a string de conexão ou o driver do PostgreSQL, consumindo apenas a interface `IDatabaseConnection`.
- **Singleton:** Aplicado à fábrica de conexões (via anotação `@Singleton` do Groovy) para garantir uma única instância da fábrica na JVM.
- **DTO (Data Transfer Object):** Aplicado em `RecrutadorDTO` e nas projeções dos Servlets `GET` para filtrar dados sensíveis antes da serialização JSON.

---

## 4. API RESTful & Integração Client-Server (Sem Frameworks)

Para atender aos requisitos do desafio **K2-T4**, a comunicação entre Frontend e Backend foi implementada utilizando exclusivamente recursos nativos da plataforma Web e da JVM, sem frameworks como Spring Boot, Micronaut ou Axios:

### Backend (Java Servlets + Apache Tomcat 9)
- **Mapeamento via `@WebServlet`:** Cada domínio expõe seus recursos REST estendendo `javax.servlet.http.HttpServlet` (`LoginServlet`, `CandidatoServlet`, `EmpresaServlet`, `CompetenciaServlet`, `VagaServlet`, `CurtidaServlet`, `MatchServlet` e `RecrutadorServlet`).
- **CORS e Encoding UTF-8:** Tratamento manual de requisições preflight (`doOptions`) e configuração explícita de cabeçalhos `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods` e `UTF-8` em todas as rotas.
- **Serialização JSON Nativa:** Uso de `groovy.json.JsonSlurper` para leitura dos payloads recebidos e `groovy.json.JsonOutput` para respostas JSON padronizadas com códigos HTTP semânticos (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `500 Internal Server Error`).
- **Bypass de ClassLoader no Tomcat:** Para evitar isolamento de drivers no `WebappClassLoader` do Tomcat (`No suitable driver found`), a classe `PostgresConnection` instancia fisicamente `org.postgresql.Driver` e conecta via `Properties`.

### Frontend (TypeScript + Fetch API)
- **HTTP Client Nativo (`Fetch API`):** Todas as operações assíncronas (`GET`, `POST`, `DELETE`) utilizam `fetch()` nativo com `async/await` encapsulado nos serviços `AuthApiService`, `CandidatoApiService`, `EmpresaApiService`, `CompetenciaApiService`, `VagaApiService`, `MatchApiService` e `RecrutadorApiService`.
- **Injeção de Dependência nas Páginas:** Os *Composition Roots* (`src/pages/*/*.ts`) injetam os serviços HTTP nos Controllers (`LoginController`, `CadastroCandidatoController`, `CadastroEmpresaController`, `CadastroRecrutadorController`, `VagasController`, `DashboardController`), substituindo o antigo `LocalStorage` sem alterar as regras de interface.

### Contrato dos Endpoints REST (`/api/*`)

| Verbo | Endpoint | Descrição | Status de Sucesso |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Autentica candidato ou empresa por `email` e `senha` | `200 OK` / `401` |
| `POST` | `/api/candidatos` | Cadastra novo candidato e retorna o `id` gerado | `201 Created` |
| `GET` | `/api/candidatos` | Lista candidatos de forma anônima (descrição e competências) | `200 OK` |
| `DELETE` | `/api/candidatos?id={id}` | Exclui a conta do candidato | `204 No Content` |
| `POST` | `/api/empresas` | Cadastra nova empresa corporativa | `201 Created` |
| `GET` | `/api/empresas` | Lista empresas de forma confidencial | `200 OK` |
| `DELETE` | `/api/empresas?id={id}` | Exclui a conta da empresa e suas vagas vinculadas | `204 No Content` |
| `GET` | `/api/competencias` | Lista todas as competências cadastradas no banco | `200 OK` |
| `POST` | `/api/competencias` | Vincula competências existentes ou novas a um candidato | `201 Created` |
| `POST` | `/api/vagas` | Publica nova vaga com vínculo N:N em `vaga_competencia` | `201 Created` |
| `GET` | `/api/vagas` | Lista vagas disponíveis com local e competências exigidas | `200 OK` |
| `DELETE` | `/api/vagas?id={id}` | Remove uma vaga publicada | `204 No Content` |
| `POST` | `/api/curtidas` | Registra interesse (`candidato` → `vaga` ou `empresa`/`recrutador` → `candidato`) e verifica Match | `201 Created` |
| `GET` | `/api/matches?tipo={tipo}&id={id}` | Lista matches confirmados revelando nome e e-mail de contato | `200 OK` |
| `GET` / `POST` / `DELETE` | `/api/recrutadores` | Gerencia recrutadores vinculados à empresa protegidos por `RecrutadorDTO` | `200` / `201` / `204` |

---

## 5. Funcionalidades, Anonimato e Arquitetura de Dados

### Princípio do Anonimato (Recrutamento às Cegas)
- **Visão da Empresa / Recrutador (Pré-Match):** Candidatos são exibidos no Dashboard como **"Candidato Anônimo"**, apresentando apenas suas competências técnicas e resumo profissional — sem expor nome, sobrenome, e-mail, CPF ou idade.
- **Visão do Candidato (Pré-Match):** As vagas são exibidas no Mural com **"🏢 Empresa Confidencial"**, mostrando apenas título, local da vaga, descrição e competências exigidas — sem expor nome da empresa, CNPJ, e-mail ou localização cadastral da empresa.
- **Pós-Match:** Quando há interesse mútuo registrado em `curtidas_candidatos` e `curtidas_empresas`, o sistema gera o registro em `matches` e libera nome e e-mail para contato direto entre as partes.

### Índice de Afinidade (K1-T7)
Para potencializar a qualidade dos matches mantendo o **recrutamento às cegas**, foi implementado o cálculo de afinidade percentual (`%`) entre candidato e empresa em ambas as visões do sistema:

- **Lógica de Rastreio e Cálculo (`AfinidadeService`):** Seguindo o Princípio da Responsabilidade Única (SRP) e a Inversão de Dependência (DIP), o serviço `frontend/src/services/AfinidadeService.ts` agrega e normaliza (*case-insensitive*) as competências exigidas em todas as vagas de cada empresa e calcula a aderência do candidato sobre o conjunto de competências da empresa:
    - `Afinidade (%) = Math.round((competências em comum / total de competências da empresa) * 100)`
    - Classificação visual por faixa: **Alta** (`≥ 70%`, verde), **Média** (`40%–69%`, laranja) e **Baixa** (`< 40%`, cinza).
- **Mural de Vagas — Visão do Candidato (`VagasController`):** Cada anúncio exibe o selo e a barra de progresso com a porcentagem de afinidade do candidato logado em relação à empresa detentora da vaga, com listagem ordenada da maior para a menor afinidade e preservando `"🏢 Empresa Confidencial"` antes do match.
- **Dashboard Corporativo — Visão da Empresa (`DashboardController`):** Requisito opcional implementado exibindo a porcentagem de afinidade em cada card do banco de talentos, ordenado pelos perfis mais aderentes e preservando `"Candidato Anônimo"` antes do match.

### Arquitetura de Dados (PostgreSQL)
A modelagem seguiu as regras de normalização (1FN até 3FN), incluindo tabelas associativas N:N (`candidato_competencia`, `vaga_competencia`), tabelas de interesse e cruzamento (`curtidas_candidatos`, `curtidas_empresas`, `matches`) e delegação corporativa (`recrutadores`). O detalhamento e scripts DDL/DML encontram-se na [Pasta Database](./database).

<div align="center">
  <a href="./database">
    <img src="database/assets/modelo_logico_match.png" alt="Modelo Lógico - Clique para ver mais" width="80%" />
  </a>
  <p><i>Acesse a pasta /database para ver a Lógica de Match detalhada.</i></p>
</div>

### Telas do Frontend (Web Vanilla TS)
- **Home (`index.html`):** Acesso ao login e fluxos de cadastro de candidato e empresa.
- **Cadastro de Candidato (`cadastro-candidato.html`):** Coleta dados pessoais, consulta competências existentes no banco (`GET /api/competencias`) e vincula habilidades selecionadas ou digitadas (`POST /api/competencias`).
- **Cadastro de Empresa (`cadastro-empresa.html`):** Cadastro corporativo integrado via `POST /api/empresas`.
- **Login (`login.html`):** Autenticação unificada para candidatos e empresas via `POST /api/login`.
- **Mural de Vagas (`vagas.html`):** Listagem de vagas confidenciais com índice de afinidade (%) e ordenação por aderência, registro de interesse ("Tenho Interesse") e exibição dos Matches confirmados com dados da empresa revelados.
- **Dashboard Corporativo (`dashboard.html`):** Publicação/exclusão de vagas, avaliação anônima de candidatos com índice de afinidade (%), gestão de recrutadores vinculados, revelação de candidatos após Match e gráfico dinâmico (**Chart.js**) de competências mais populares.


---

## 6. Tecnologias Utilizadas

**Backend & Dados:**
- Groovy (4.0.22) & Java JDK 8 (Zulu)
- Java Servlets (`javax.servlet-api:4.0.1`) & `groovy-json`
- Apache Tomcat 9 (via plugin Gretty 3.1.1)
- PostgreSQL & JDBC Driver (`42.7.12`)
- Spock Framework (2.3) — *Testes de unidade guiados a comportamento (BDD)*
- Gradle

**Frontend:**
- TypeScript
- Fetch API *(HTTP Client nativo do navegador, sem frameworks)*
- Vite
- Chart.js
- HTML5 & CSS3 modular *(Sem frameworks de estilo)*

---

## 7. Como Executar a Aplicação

### Passo 1: Inicializando o Banco de Dados (PostgreSQL)
Configure Usuário e Senha do Banco de Dados:
```bash
export DB_USER=seu_usuario
export DB_PASSWORD=sua_senha
```

### Passo 2: Rodando o Backend Web (API REST no Tomcat 9)
```bash
./gradlew appRun
```
### Passo 3: Rodando o Frontend Web (TypeScript)

```bash
cd frontend
npm install
npm run dev
```
