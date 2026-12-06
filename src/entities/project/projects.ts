import type { Project } from './types'

const gh = (name: string) => `https://github.com/gcarvalhomartins/${name}`

/**
 * Projetos exibidos no portfólio. Projetos de clientes são anonimizados (sem marca/nome) e
 * as demos usam dados fictícios. A ordem aqui é a ordem na grade.
 */
export const projects: Project[] = [
  {
    slug: 'erp-frotas-sap',
    tier: 'A',
    name: { pt: 'ERP de Frotas e Locação integrado ao SAP', en: 'Fleet & Rental ERP integrated with SAP' },
    tagline: {
      pt: 'Plataforma customizada de locação, frota e faturamento sobre o SAP Business One Service Layer.',
      en: 'Custom rental, fleet and billing platform on top of the SAP Business One Service Layer.',
    },
    summary: {
      pt: 'Case de cliente (anonimizado). ERP próprio que cobre contratos de locação, frota, manutenção e faturamento, e que envia faturas, pagamentos e notas de crédito ao SAP Business One por meio do Service Layer. Atuo como Forward Deployed Engineer, junto ao cliente, levando a solução do levantamento à produção.',
      en: 'Client case (anonymized). A custom ERP covering rental contracts, fleet, maintenance and billing, sending invoices, payments and credit notes to SAP Business One through the Service Layer. I work as a Forward Deployed Engineer, side by side with the client, taking the solution from discovery to production.',
    },
    role: { pt: 'Forward Deployed Engineer (FDE)', en: 'Forward Deployed Engineer (FDE)' },
    status: 'production',
    categories: ['backend', 'fullstack'],
    stack: ['NestJS', 'TypeORM', 'PostgreSQL', 'BullMQ', 'SAP Service Layer', 'React', 'TanStack Query', 'Orval', 'Tailwind', 'Docker'],
    highlights: [
      {
        pt: 'Microsserviço que abstrai o SAP Service Layer (parceiros de negócio, contratos, faturas, recebimentos e notas de crédito), com fila BullMQ para as requisições.',
        en: 'Microservice that abstracts the SAP Service Layer (business partners, agreements, invoices, payments and credit notes), with a BullMQ queue for requests.',
      },
      {
        pt: 'Folha espelho de faturamento gerada automaticamente e enviada ao SAP como fatura, com fluxo de aprovação e janela de 48h.',
        en: 'Billing mirror sheet generated automatically and sent to SAP as an invoice, with an approval workflow and a 48h window.',
      },
      {
        pt: 'Rotinas agendadas (cron) para vencimento de documentos, sincronização financeira com o SAP, backup de banco e retenção de logs.',
        en: 'Scheduled jobs (cron) for document expiration, financial sync with SAP, database backup and log retention.',
      },
      {
        pt: 'Confirmação de chegada de veículo com foto e GPS por link enviado por e-mail.',
        en: 'Vehicle arrival confirmation with photo and GPS through an emailed link.',
      },
      {
        pt: 'Frontend com hooks gerados a partir do OpenAPI (Orval); backend com mais de 130 migrations e cerca de 100 testes unitários.',
        en: 'Frontend with hooks generated from OpenAPI (Orval); backend with 130+ migrations and about 100 unit tests.',
      },
    ],
    flow: [
      { label: 'React', sub: 'TanStack Query' },
      { label: 'NestJS API', sub: 'TypeORM · PostgreSQL' },
      { label: 'BullMQ', sub: 'fila de requisições' },
      { label: 'Service Layer', sub: 'REST/JSON' },
      { label: 'SAP Business One' },
    ],
    cover: { kind: 'icon', icon: 'truck' },
    hue: '#3B82F6',
  },
  {
    slug: 'emissor-nfe',
    tier: 'A',
    name: { pt: 'Emissor de NF-e / NFS-e de alto volume', en: 'High-throughput NF-e / NFS-e issuer' },
    tagline: {
      pt: 'Emissão de notas fiscais eletrônicas integrada às APIs fiscais governamentais.',
      en: 'Electronic invoice issuing integrated with government fiscal APIs.',
    },
    summary: {
      pt: 'Sistema de emissão de notas fiscais eletrônicas (NF-e e NFS-e) de alto volume, com back-end em Go e RabbitMQ para o gerenciamento assíncrono da fila de requisições, integrado diretamente às APIs fiscais governamentais. Colaboro no time de back-end.',
      en: 'High-throughput electronic invoice system (NF-e and NFS-e) with a Go back-end and RabbitMQ for asynchronous request queue management, integrated directly with government fiscal APIs. I collaborate on the back-end team.',
    },
    role: { pt: 'Desenvolvedor back-end (colaboração)', en: 'Back-end developer (collaboration)' },
    status: 'wip',
    categories: ['backend'],
    stack: ['Go', 'RabbitMQ', 'REST', 'APIs fiscais (NF-e / NFS-e)'],
    highlights: [
      { pt: 'Back-end em Golang pensado para alta vazão.', en: 'Golang back-end designed for high throughput.' },
      {
        pt: 'RabbitMQ para o gerenciamento assíncrono das filas de requisição de emissão.',
        en: 'RabbitMQ for asynchronous management of issuing request queues.',
      },
      {
        pt: 'Integração direta com as APIs fiscais governamentais para NF-e e NFS-e.',
        en: 'Direct integration with government fiscal APIs for NF-e and NFS-e.',
      },
      {
        pt: 'A demo é uma simulação ilustrativa de filas, workers concorrentes e reprocessamento. Não é o código do projeto.',
        en: 'The demo is an illustrative simulation of queues, concurrent workers and retries. It is not the project code.',
      },
    ],
    flow: [
      { label: 'Produtores', sub: 'pedidos de emissão' },
      { label: 'RabbitMQ', sub: 'fila' },
      { label: 'Workers Go', sub: 'concorrentes' },
      { label: 'API fiscal', sub: 'NF-e / NFS-e' },
      { label: 'Retorno', sub: 'autorizada / rejeitada' },
    ],
    illustrative: true,
    cover: { kind: 'icon', icon: 'file' },
    hue: '#22D3EE',
  },
  {
    slug: 'bi-campanha-publica',
    tier: 'A',
    name: { pt: 'BI de campanha pública de bem-estar animal', en: 'Public animal-welfare campaign BI' },
    tagline: {
      pt: 'Painel analítico em tempo real do evento que bateu o recorde mundial Guinness.',
      en: 'Real-time analytics dashboard for the event that set a Guinness World Record.',
    },
    summary: {
      pt: 'Solução de Business Intelligence e camada de analytics em tempo real da campanha de castração que alcançou o recorde mundial Guinness de maior evento simultâneo do tipo. Dashboard em Python lendo materialized views no PostgreSQL. A demo usa dados sintéticos.',
      en: 'Business Intelligence solution and real-time analytics layer for the spay/neuter campaign that set the Guinness World Record for the largest simultaneous event of its kind. Python dashboard reading materialized views on PostgreSQL. The demo uses synthetic data.',
    },
    role: { pt: 'Engenharia de BI e analytics', en: 'BI and analytics engineering' },
    status: 'production',
    categories: ['data'],
    stack: ['Python', 'Dash', 'Plotly', 'pandas', 'PostgreSQL', 'Supabase', 'psycopg2', 'SQL', 'openpyxl'],
    highlights: [
      {
        pt: 'Materialized views (`vw_bi_*`) como camada de dados entre o banco operacional e o dashboard.',
        en: 'Materialized views (`vw_bi_*`) as the data layer between the operational database and the dashboard.',
      },
      {
        pt: 'Cinco áreas no painel: visão geral, campanhas ativas, recorde, downloads e solicitações.',
        en: 'Five areas in the dashboard: overview, active campaigns, record, downloads and requests.',
      },
      {
        pt: 'Filtros por município, bairro e telefone, e meta de atendimentos em medidor.',
        en: 'Filters by city, district and phone, and an attendance goal gauge.',
      },
      {
        pt: 'Exportação de termos em XLSX e PDF.',
        en: 'Export of signed terms to XLSX and PDF.',
      },
    ],
    flow: [
      { label: 'Fontes operacionais' },
      { label: 'PostgreSQL', sub: 'Supabase' },
      { label: 'Materialized views', sub: 'vw_bi_*' },
      { label: 'Dash / Plotly', sub: 'pandas' },
      { label: 'Painel de BI' },
    ],
    cover: { kind: 'icon', icon: 'chart' },
    hue: '#34D399',
  },
  {
    slug: 'documentos-serverless',
    tier: 'B',
    name: { pt: 'Geração de documentos serverless', en: 'Serverless document generation' },
    tagline: {
      pt: 'PDFs oficiais gerados sob demanda em AWS Lambda, com infraestrutura como código.',
      en: 'Official PDFs generated on demand on AWS Lambda, with infrastructure as code.',
    },
    summary: {
      pt: 'Monorepo de funções Lambda para o setor público que geram PDFs com pdfmake a partir de template e JSON, gravam no S3 e enviam por e-mail. A infraestrutura é definida com AWS CDK, e o deploy roda no GitHub Actions com OIDC. Parte da lógica foi extraída para uma biblioteca TypeScript reutilizável de templates.',
      en: 'Monorepo of Lambda functions for the public sector that generate PDFs with pdfmake from a template and JSON, store them on S3 and send them by email. Infrastructure is defined with AWS CDK and deploys run on GitHub Actions with OIDC. Part of the logic was extracted into a reusable TypeScript template library.',
    },
    role: { pt: 'Desenvolvedor back-end e infraestrutura', en: 'Back-end and infrastructure developer' },
    status: 'production',
    categories: ['cloud', 'backend'],
    stack: ['AWS Lambda', 'AWS CDK', 'Lerna', 'esbuild', 'pdfmake', 'S3', 'TypeScript', 'Node.js', 'GitHub Actions'],
    highlights: [
      {
        pt: 'Uma stack do CDK varre `packages/functions` e cria uma Lambda por pasta.',
        en: 'A CDK stack scans `packages/functions` and creates one Lambda per folder.',
      },
      {
        pt: 'Motor de templates com chaves `{{campo}}` preenchidas por JSON, rodando em Node e no navegador.',
        en: 'Template engine with `{{field}}` keys filled from JSON, running on Node and in the browser.',
      },
      {
        pt: 'Pipeline de deploy no GitHub Actions autenticado por OIDC, sem chaves de longa duração.',
        en: 'Deploy pipeline on GitHub Actions authenticated through OIDC, with no long-lived keys.',
      },
      {
        pt: 'Código compartilhado (S3, e-mail, templates) separado em um pacote do monorepo.',
        en: 'Shared code (S3, email, templates) split into a monorepo package.',
      },
    ],
    flow: [
      { label: 'Requisição', sub: 'template + JSON' },
      { label: 'AWS Lambda', sub: 'pdfmake' },
      { label: 'Amazon S3', sub: 'PDF' },
      { label: 'E-mail', sub: 'envio ao gestor' },
    ],
    cover: { kind: 'icon', icon: 'cloud' },
    hue: '#F59E0B',
  },
  {
    slug: 'etl-manager',
    tier: 'A',
    name: { pt: 'ETL Manager', en: 'ETL Manager' },
    tagline: {
      pt: 'CLI e daemon que gerenciam sincronizações de ETL entre bancos MySQL, com a ergonomia do Docker.',
      en: 'CLI and daemon that manage ETL syncs between MySQL databases, with Docker-like ergonomics.',
    },
    summary: {
      pt: 'Gerenciador de processos ETL para sincronizar bancos MySQL/MariaDB (AWS RDS e Aurora). Comandos como `ps`, `logs`, `run` e `restart`, um daemon agendador com PID file e estado persistido, e um motor que clona o schema da origem automaticamente. Escrito em Python com praticamente só a biblioteca padrão.',
      en: 'ETL process manager to sync MySQL/MariaDB databases (AWS RDS and Aurora). Commands like `ps`, `logs`, `run` and `restart`, a scheduler daemon with a PID file and persisted state, and an engine that clones the source schema automatically. Written in Python using almost only the standard library.',
    },
    role: { pt: 'Autoria e desenvolvimento', en: 'Author and developer' },
    status: 'production',
    categories: ['data', 'backend'],
    stack: ['Python 3.11', 'PyMySQL', 'MySQL / Aurora', 'AWS RDS', 'argparse', 'Windows Service'],
    highlights: [
      {
        pt: 'Clonagem automática de schema a partir de `SHOW CREATE TABLE`, removendo chaves estrangeiras e índices incompatíveis.',
        en: 'Automatic schema cloning from `SHOW CREATE TABLE`, stripping foreign keys and incompatible indexes.',
      },
      {
        pt: 'Duas estratégias de sincronização: incremental por `MAX(id)` e truncate + reload.',
        en: 'Two sync strategies: incremental by `MAX(id)` and truncate + reload.',
      },
      {
        pt: 'Falha isolada por tabela, com status `partial` e erro por tabela registrado.',
        en: 'Per-table failure isolation, with a `partial` status and the error recorded per table.',
      },
      {
        pt: 'Daemon com tratamento de SIGTERM/SIGINT e execução multiplataforma (serviço do Windows e POSIX).',
        en: 'Daemon handling SIGTERM/SIGINT with cross-platform execution (Windows service and POSIX).',
      },
    ],
    flow: [
      { label: 'MySQL origem', sub: 'src_<id>' },
      { label: 'ETL Runner', sub: 'clona schema' },
      { label: 'Daemon', sub: 'agenda · state.json' },
      { label: 'MySQL destino', sub: 'dst_<id>' },
    ],
    cover: { kind: 'icon', icon: 'terminal' },
    hue: '#A78BFA',
    repos: [{ label: 'etl-manager', url: gh('etl-manager') }],
  },
  {
    slug: 'solo-fitt',
    tier: 'A',
    name: { pt: 'Solo Fitt', en: 'Solo Fitt' },
    tagline: {
      pt: 'RPG fitness gamificado: treine, ganhe XP, suba de rank e dispute com seu squad.',
      en: 'Gamified fitness RPG: train, earn XP, rank up and compete with your squad.',
    },
    summary: {
      pt: 'Aplicação full-stack focada em disciplina. O usuário registra treinos, evolui atributos (Stamina, Força, Agilidade, Destreza), sobe de rank por XP e dias ativos e entra em squads com ranking. Projeto autoral, do banco de dados à interface.',
      en: 'Full-stack application focused on discipline. Users log workouts, grow attributes (Stamina, Strength, Agility, Dexterity), rank up by XP and active days and join squads with leaderboards. A solo project, from the database to the interface.',
    },
    role: { pt: 'Autoria e desenvolvimento full-stack', en: 'Author and full-stack developer' },
    status: 'prototype',
    categories: ['fullstack'],
    stack: ['React', 'Vite', 'React Router', 'Chart.js', 'Node.js', 'Express', 'SQLite', 'JWT', 'bcrypt'],
    highlights: [
      {
        pt: 'Gamificação: atributos por esporte, XP, sete ranks (E a SS) e sequências (streaks).',
        en: 'Gamification: attributes by sport, XP, seven ranks (E to SS) and streaks.',
      },
      {
        pt: 'Biblioteca de treinos por esporte com Strategy Pattern.',
        en: 'Workout library per sport using the Strategy Pattern.',
      },
      {
        pt: 'Ranking de squads com SQL agregado e dois critérios: consistência e esforço.',
        en: 'Squad leaderboard with aggregate SQL and two criteria: consistency and hard work.',
      },
      {
        pt: 'Autenticação JWT, upload validado por tipo e tamanho, e cartão de progresso exportável em PNG.',
        en: 'JWT authentication, uploads validated by type and size, and a progress card exportable as PNG.',
      },
    ],
    flow: [
      { label: 'React + Vite', sub: 'Chart.js' },
      { label: 'API Express', sub: 'JWT' },
      { label: 'Models / Services', sub: 'regras de XP e rank' },
      { label: 'SQLite', sub: 'better-sqlite3' },
    ],
    cover: { kind: 'image', src: 'img/solo-fitt.webp' },
    hue: '#8B5CF6',
    repos: [{ label: 'solo_fitt', url: gh('solo_fitt') }],
  },
  {
    slug: 'emi-iot',
    tier: 'A',
    name: { pt: 'EMI — Estação Meteorológica Inteligente', en: 'EMI — Smart Weather Station' },
    tagline: {
      pt: 'IoT de ponta a ponta: sensor, Raspberry Pi, nuvem e app mobile com controle de irrigação.',
      en: 'End-to-end IoT: sensor, Raspberry Pi, cloud and a mobile app with irrigation control.',
    },
    summary: {
      pt: 'Um Raspberry Pi lê temperatura e umidade de um sensor DHT22 e envia as leituras ao Supabase. O app em React Native mostra os dados em tempo real, gráficos e filtros por data, e aciona a irrigação remotamente por uma tabela de comandos.',
      en: 'A Raspberry Pi reads temperature and humidity from a DHT22 sensor and sends the readings to Supabase. The React Native app shows real-time data, charts and date filters, and triggers irrigation remotely through a commands table.',
    },
    role: { pt: 'Autoria: hardware, nuvem e mobile', en: 'Author: hardware, cloud and mobile' },
    status: 'prototype',
    categories: ['iot', 'mobile'],
    stack: ['React Native', 'Expo 53', 'Supabase', 'PostgREST', 'Raspberry Pi 3', 'DHT22', 'Python', 'EAS Build'],
    highlights: [
      {
        pt: 'Fila de comandos na nuvem: o app grava `pendente` e o Raspberry executa a irrigação.',
        en: 'Cloud command queue: the app writes `pending` and the Raspberry runs the irrigation.',
      },
      {
        pt: 'Cache de leituras por dia, com datas em UTC para evitar erros de fuso horário.',
        en: 'Readings cached per day, with UTC dates to avoid timezone bugs.',
      },
      {
        pt: 'Tratamento das falhas comuns de leitura do DHT22 com nova tentativa.',
        en: 'Handling of common DHT22 read failures with retries.',
      },
      {
        pt: 'App com Material Design 3, animações, feedback tátil e build com EAS.',
        en: 'App with Material Design 3, animations, haptic feedback and EAS builds.',
      },
    ],
    flow: [
      { label: 'DHT22', sub: 'GPIO18' },
      { label: 'Raspberry Pi 3', sub: 'Python' },
      { label: 'Supabase', sub: 'PostgREST' },
      { label: 'App Expo', sub: 'React Native' },
    ],
    cover: { kind: 'image', src: 'img/emi.webp' },
    hue: '#4285F4',
    repos: [
      { label: 'emi_mobile', url: gh('emi_mobile') },
      { label: 'estacao_meteorologica_inteligente', url: gh('estacao_meteorologica_inteligente') },
    ],
  },
  {
    slug: 'awpy',
    tier: 'A',
    name: { pt: 'Awpy', en: 'Awpy' },
    tagline: {
      pt: 'App de reciclagem com cashback em React Native, que chegou a mais de 300 usuários ativos na Google Play.',
      en: 'Recycling app with cashback built in React Native, which reached 300+ active users on Google Play.',
    },
    summary: {
      pt: 'Startup que co-fundei. Os usuários trocam materiais recicláveis por cashback. Desenvolvi o app em React Native com Supabase e conduzi o ciclo completo do produto, do desenvolvimento aos releases na Google Play. O projeto foi encerrado e o app saiu da Play Store porque a sociedade terminou.',
      en: 'A startup I co-founded. Users exchange recyclables for cashback. I built the app in React Native with Supabase and handled the full product cycle, from development to Google Play releases. The project ended and the app is no longer on the Play Store because the partnership ended.',
    },
    role: { pt: 'Co-fundador e desenvolvedor mobile/full-stack', en: 'Co-founder and mobile/full-stack developer' },
    status: 'ended',
    categories: ['mobile', 'fullstack'],
    stack: ['React Native', 'Expo', 'Supabase', 'PostgreSQL', 'Google Sign-In', 'Google Play'],
    highlights: [
      { pt: 'Mais de 300 usuários ativos em produção.', en: '300+ active users in production.' },
      {
        pt: 'Autenticação com Google e Apple via Supabase Auth.',
        en: 'Google and Apple authentication through Supabase Auth.',
      },
      {
        pt: 'Modelagem de dados: usuários com saldo em kg, coletas, cupons, parceiros, pontos de coleta e tabela de preços.',
        en: 'Data modeling: users with a kg balance, collections, coupons, partners, collection points and a price table.',
      },
      {
        pt: 'Gestão de releases na Google Play e ciclo de vida completo do produto.',
        en: 'Release management on Google Play and the full product lifecycle.',
      },
      {
        pt: 'Projeto encerrado: o app saiu da Play Store porque a sociedade terminou.',
        en: 'Project ended: the app left the Play Store because the partnership ended.',
      },
    ],
    flow: [
      { label: 'App React Native', sub: 'Expo' },
      { label: 'Supabase Auth', sub: 'Google · Apple' },
      { label: 'PostgreSQL', sub: 'coletas · cupons' },
      { label: 'Google Play', sub: 'retirado do ar' },
    ],
    cover: { kind: 'icon', icon: 'leaf' },
    hue: '#34D399',
  },
  {
    slug: 'painel-andon',
    tier: 'B',
    name: { pt: 'Gestor de Manufatura e Painel Andon', en: 'Manufacturing Manager and Andon Board' },
    tagline: {
      pt: 'Protótipo de MES para uma indústria: OEE, painel Andon para TV, apontamento digital e manutenção.',
      en: 'MES prototype for an industrial plant: OEE, TV Andon board, digital logging and maintenance.',
    },
    summary: {
      pt: 'Protótipo de apresentação (cliente anonimizado) para acompanhar 14 injetoras em 3 turnos: dashboard de OEE/OER, painel Andon, apontamento digital com leitor de etiquetas, conciliação com o SAP, manutenção TPM e absenteísmo. Usa dados mockados e foi pensado para validação antes do back-end.',
      en: 'Presentation prototype (anonymized client) to track 14 injection machines across 3 shifts: OEE/OER dashboard, Andon board, digital logging with a label reader, SAP reconciliation, TPM maintenance and absenteeism. It uses mocked data and was designed for validation before the back-end.',
    },
    role: { pt: 'Desenvolvimento front-end e domínio', en: 'Front-end and domain development' },
    status: 'prototype',
    categories: ['fullstack'],
    stack: ['React 19', 'TypeScript', 'Vite 7', 'React Router 7', 'Recharts', 'Feature-Sliced Design', 'node:test'],
    highlights: [
      {
        pt: 'Arquitetura Feature-Sliced Design (entities, features, widgets, pages).',
        en: 'Feature-Sliced Design architecture (entities, features, widgets, pages).',
      },
      {
        pt: 'Regras de domínio (OEE, parser de etiquetas, conciliação) cobertas por testes com `node:test`.',
        en: 'Domain rules (OEE, label parser, reconciliation) covered by `node:test` tests.',
      },
      {
        pt: 'Metas de negócio na interface: OEE ≥ 88% e absenteísmo ≤ 2%.',
        en: 'Business targets in the UI: OEE ≥ 88% and absenteeism ≤ 2%.',
      },
      { pt: 'PRD completo e deploy no GitHub Pages.', en: 'Full PRD and deployment on GitHub Pages.' },
    ],
    flow: [
      { label: 'Apontamento', sub: 'etiquetas' },
      { label: 'Domínio', sub: 'OEE · OER' },
      { label: 'Dashboard / Andon', sub: 'React 19' },
      { label: 'Conciliação SAP', sub: 'planejado' },
    ],
    cover: { kind: 'icon', icon: 'factory' },
    hue: '#F97316',
  },
  {
    slug: 'api-livros',
    tier: 'B',
    name: { pt: 'API de Livros', en: 'Books API' },
    tagline: {
      pt: 'CRUD REST com Spring Boot, PostgreSQL, migrations Flyway e Swagger.',
      en: 'REST CRUD with Spring Boot, PostgreSQL, Flyway migrations and Swagger.',
    },
    summary: {
      pt: 'API de gerenciamento de livros que começou como exercício e ganhou banco de dados versionado, documentação interativa e Docker. É o projeto que mostra meu caminho em Java e Spring.',
      en: 'Book management API that started as an exercise and gained a versioned database, interactive docs and Docker. It shows my path in Java and Spring.',
    },
    role: { pt: 'Desenvolvimento back-end', en: 'Back-end development' },
    status: 'study',
    categories: ['backend'],
    stack: ['Java 17', 'Spring Boot 3', 'Spring Data JPA', 'PostgreSQL', 'Flyway', 'Swagger / OpenAPI', 'Docker Compose', 'Maven'],
    highlights: [
      { pt: 'CRUD completo (`POST`, `GET`, `PUT`, `DELETE`) em `/livros`.', en: 'Full CRUD (`POST`, `GET`, `PUT`, `DELETE`) on `/livros`.' },
      { pt: 'Schema versionado com Flyway (`V1__Initial_Setup.sql`).', en: 'Schema versioned with Flyway (`V1__Initial_Setup.sql`).' },
      { pt: 'Swagger UI configurado por grupo e banco em container com Docker Compose.', en: 'Swagger UI configured by group and a containerized database with Docker Compose.' },
      { pt: 'Padrão DTO + Facade e contribuição de outro desenvolvedor via pull request.', en: 'DTO + Facade pattern and a contribution from another developer through a pull request.' },
    ],
    flow: [
      { label: 'Controller', sub: '/livros' },
      { label: 'Facade', sub: 'regras' },
      { label: 'JPA Repository', sub: 'Spring Data' },
      { label: 'PostgreSQL 16', sub: 'Flyway · Docker' },
    ],
    cover: { kind: 'icon', icon: 'book' },
    hue: '#EF4444',
    repos: [{ label: 'api_livros_java', url: gh('api_livros_java') }],
  },
  {
    slug: 'banco-digital',
    tier: 'B',
    name: { pt: 'Banco Digital', en: 'Digital Bank' },
    tagline: {
      pt: 'API em C# e .NET para clientes PF/PJ, contas e transações, com validação de CPF/CNPJ.',
      en: 'C# and .NET API for individual/business customers, accounts and transactions, with CPF/CNPJ validation.',
    },
    summary: {
      pt: 'Projeto de estudo em C#/.NET com separação em camadas (API e Domain), modelagem de herança para pessoa física e jurídica e um serviço com CRUD de clientes, validação de CPF e verificação de maioridade. A demo mostra como seria a experiência completa em cima desse domínio.',
      en: 'Study project in C#/.NET with layer separation (API and Domain), inheritance modeling for individuals and companies, and a service with customer CRUD, CPF validation and age checks. The demo shows how the full experience on top of this domain could look.',
    },
    role: { pt: 'Desenvolvimento back-end', en: 'Back-end development' },
    status: 'study',
    categories: ['backend'],
    stack: ['C#', '.NET 6', 'ASP.NET Core', 'EF Core 6', 'SQL Server', 'Swagger'],
    highlights: [
      { pt: 'Camadas separadas: projeto de API e projeto de Domain.', en: 'Separated layers: an API project and a Domain project.' },
      { pt: 'Herança `Usuario` → `UsuarioPF` / `UsuarioPJ` e interface de repositório.', en: '`Usuario` → `UsuarioPF` / `UsuarioPJ` inheritance and a repository interface.' },
      { pt: 'Validação de CPF/CNPJ e regra de maioridade (18+).', en: 'CPF/CNPJ validation and an age rule (18+).' },
    ],
    flow: [
      { label: 'Web API', sub: 'ASP.NET Core' },
      { label: 'Domain', sub: 'Models · Services' },
      { label: 'EF Core 6', sub: 'DbContext' },
      { label: 'SQL Server' },
    ],
    cover: { kind: 'icon', icon: 'bank' },
    hue: '#14B8A6',
    repos: [{ label: 'Banco_Digital_KM', url: gh('Banco_Digital_KM') }],
  },
  {
    slug: 'urna-eletronica',
    tier: 'B',
    name: { pt: 'Urna Eletrônica', en: 'Electronic Voting Machine' },
    tagline: {
      pt: 'Urna de votação em C# com camadas Domain, CLI e API, e uma urna estilo TSE na demo.',
      en: 'C# voting machine with Domain, CLI and API layers, and a TSE-style machine in the demo.',
    },
    summary: {
      pt: 'Projeto de estudo em C# e .NET Core 3.1 para treinar organização em camadas (Domain, CLI e API), DAO e serviços. O código é um esqueleto de estudo, por isso a demo reconstrói a experiência da urna no navegador.',
      en: 'Study project in C# and .NET Core 3.1 to practice layered organization (Domain, CLI and API), DAO and services. The code is a study skeleton, so the demo rebuilds the voting machine experience in the browser.',
    },
    role: { pt: 'Desenvolvimento', en: 'Development' },
    status: 'study',
    categories: ['backend'],
    stack: ['C#', '.NET Core 3.1', 'CLI', 'ASP.NET Core', 'DAO'],
    highlights: [
      { pt: 'Separação em Domain, CLI e API.', en: 'Separation into Domain, CLI and API.' },
      { pt: 'Menu de console para ver candidatos e votar, com confirmação e voto nulo.', en: 'Console menu to list candidates and vote, with confirmation and null vote.' },
      { pt: 'Histórico de refatorações em mais de 20 commits.', en: 'Refactoring history across 20+ commits.' },
    ],
    flow: [
      { label: 'CLI', sub: 'menus' },
      { label: 'Services', sub: 'regras' },
      { label: 'DAO', sub: 'em memória' },
      { label: 'Domain', sub: 'Candidato · Voto' },
    ],
    cover: { kind: 'icon', icon: 'vote' },
    hue: '#EAB308',
    repos: [{ label: 'Urna-Eletronica', url: gh('Urna-Eletronica') }],
  },
  {
    slug: 'diflen-votation',
    tier: 'B',
    name: { pt: 'Diflen Votation', en: 'Diflen Votation' },
    tagline: {
      pt: 'Votação de destaques de um acampamento, rodando offline na intranet do evento.',
      en: 'Awards voting for a youth camp, running offline on the event intranet.',
    },
    summary: {
      pt: 'Sistema de votação usado em um acampamento de jovens, pensado para funcionar sem internet, em uma rede local com roteadores Wi-Fi. Back-end em Node com Express e Sequelize, PostgreSQL e Nginx como reverse proxy, tudo orquestrado com Docker Compose.',
      en: 'Voting system used at a youth camp, designed to work without internet on a local network with Wi-Fi routers. Node back-end with Express and Sequelize, PostgreSQL and Nginx as reverse proxy, all orchestrated with Docker Compose.',
    },
    role: { pt: 'Desenvolvimento back-end e infraestrutura', en: 'Back-end and infrastructure development' },
    status: 'production',
    categories: ['backend', 'fullstack'],
    stack: ['Node.js 20', 'Express', 'Sequelize', 'PostgreSQL', 'Docker', 'Docker Compose', 'Nginx'],
    highlights: [
      { pt: 'Requisito de operar 100% offline na intranet do evento.', en: 'Requirement to operate 100% offline on the event intranet.' },
      { pt: 'Docker multi-stage e Compose com quatro serviços (back-end, banco, Nginx e um contêiner de diagnóstico de rede).', en: 'Multi-stage Docker and Compose with four services (back-end, database, Nginx and a network-diagnostics container).' },
      { pt: 'Arquitetura MVC com camada de services e eager loading no Sequelize.', en: 'MVC architecture with a services layer and eager loading in Sequelize.' },
    ],
    flow: [
      { label: 'Navegador', sub: 'Wi-Fi local' },
      { label: 'Nginx', sub: ':80' },
      { label: 'Express', sub: ':3000' },
      { label: 'PostgreSQL 14', sub: ':5432' },
    ],
    cover: { kind: 'icon', icon: 'users' },
    hue: '#22C55E',
    repos: [{ label: 'diflen_votation', url: gh('diflen_votation') }],
  },
]

export const projectBySlug = (slug: string | undefined) => projects.find((p) => p.slug === slug)
