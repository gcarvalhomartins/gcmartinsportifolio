import type { L10n } from '@/shared/i18n'

export const profile = {
  name: 'Gabriel Martins',
  email: 'gcarvalhomartins23@gmail.com',
  github: 'https://github.com/gcarvalhomartins',
  githubUser: 'gcarvalhomartins',
  linkedin: 'https://www.linkedin.com/in/gabriel-martins-3474a4182/',
  youtube: 'https://www.youtube.com/@Gmartinsdev',
  discord: 'https://discord.gg/M9FKKgqVf',
  /** Coloque o PDF em public/ e informe o caminho (ex.: './GabrielMartins-CV.pdf'). */
  cv: '',
  photo: 'img/gabriel.webp',
}

export const summary: L10n = {
  pt: 'Analista de sistemas e desenvolvedor full stack de nível pleno, com 6 anos de experiência e base sólida em back-end: sistemas distribuídos escaláveis, aplicações em tempo real e soluções em nuvem orientadas a eventos. Atuo também com engenharia de dados, business intelligence, mobile e front-end, integrações com ERP e gestão de infraestrutura em nuvem, com bagagem em sistemas de baixo nível como embarcados e compiladores/interpretadores.',
  en: 'Systems analyst and mid-level (pleno) full stack developer with 6 years of experience and a solid back-end foundation: scalable distributed systems, real-time applications and event-driven cloud solutions. I also work with data engineering, business intelligence, mobile and front-end, ERP integrations and cloud infrastructure, with a background in lower-level systems such as embedded systems and compilers/interpreters.',
}

export const pitch: L10n = {
  pt: 'Construo sistemas full stack: de APIs distribuídas e serverless na AWS a interfaces web e mobile, com dados, ETL e integrações com ERP.',
  en: 'I build full stack systems: from distributed and serverless APIs on AWS to web and mobile interfaces, with data, ETL and ERP integrations.',
}

export const heroTech = ['Golang', 'TypeScript', 'React', 'AWS', 'PostgreSQL', 'SAP']

export const stats:{ value: string; label: L10n }[] = [
  { value: '6', label: { pt: 'anos de experiência', en: 'years of experience' } },
  { value: '300+', label: { pt: 'usuários ativos no Awpy', en: 'active users on Awpy' } },
  { value: 'Guinness', label: { pt: 'recorde mundial com BI em tempo real', en: 'world record with real-time BI' } },
  { value: '13', label: { pt: 'projetos com demo', en: 'projects with a demo' } },
]

export interface Job {
  company: string
  role: L10n
  place: string
  period: L10n
  bullets: L10n[]
  tags: string[]
}

export const experience: Job[] = [
  {
    company: 'VF PAR',
    role: { pt: 'Forward Deployed Engineer', en: 'Forward Deployed Engineer' },
    place: 'Sinop – MT',
    period: { pt: 'Jun 2026 – Atual', en: 'Jun 2026 – Present' },
    bullets: [
      {
        pt: 'Atuo diretamente junto ao cliente para levar soluções da demonstração à produção real, dentro dos sistemas, dados e fluxos de trabalho já existentes. Na VF Locações, desenvolvo um ERP customizado integrado diretamente ao SAP Business One Service Layer, para os fluxos de locação, frota e faturamento.',
        en: 'I work directly with the client to take solutions from demo to real production, inside their existing systems, data and workflows. At VF Locações, I build a custom ERP integrated directly with the SAP Business One Service Layer, covering rental, fleet and billing workflows.',
      },
      {
        pt: 'Projeto Via Norte Sul: colaboro em um sistema de emissão de notas fiscais eletrônicas (NF-e / NFS-e) de alto volume, integrado às APIs fiscais governamentais, com back-end em Golang e RabbitMQ para filas assíncronas.',
        en: 'Via Norte Sul project: contributing to a high-throughput electronic invoice system (NF-e / NFS-e) integrated with government fiscal APIs, with a Golang back-end and RabbitMQ for asynchronous queues.',
      },
    ],
    tags: ['NestJS', 'PostgreSQL', 'SAP Service Layer', 'Go', 'RabbitMQ'],
  },
  {
    company: 'SASI',
    role: { pt: 'Analista de Sistemas e Desenvolvedor Júnior', en: 'Junior Systems Analyst and Developer' },
    place: 'Manaus – AM',
    period: { pt: 'Set 2023 – Out 2026', en: 'Sep 2023 – Oct 2026' },
    bullets: [
      {
        pt: 'Back-end serverless para o setor público: serviços e microsserviços escaláveis em AWS Lambda para plataformas governamentais de grande porte.',
        en: 'Serverless back-end for the public sector: scalable services and microservices on AWS Lambda for large government platforms.',
      },
      {
        pt: 'Projeto SEPET (recorde Guinness): solução de Business Intelligence e camada de analytics em tempo real da campanha de bem-estar animal que bateu o recorde mundial de maior evento simultâneo de castração.',
        en: 'SEPET project (Guinness World Record): Business Intelligence solution and real-time analytics layer for the animal welfare campaign that set the world record for the largest simultaneous spay/neuter event.',
      },
      {
        pt: 'Engenharia de dados e infraestrutura: pipelines de ingestão/ETL e gestão da infraestrutura AWS para garantir disponibilidade, integridade dos dados e desempenho.',
        en: 'Data engineering and infrastructure: ingestion/ETL pipelines and AWS infrastructure management to ensure availability, data integrity and performance.',
      },
    ],
    tags: ['AWS Lambda', 'Terraform', 'ETL', 'Python', 'Supabase', 'BI'],
  },
  {
    company: 'Awpy',
    role: { pt: 'Co-fundador e Desenvolvedor Mobile/Full-Stack', en: 'Co-Founder and Mobile/Full-Stack Developer' },
    place: 'Manaus – AM',
    period: { pt: 'Startup', en: 'Startup' },
    bullets: [
      {
        pt: 'Co-fundei e desenvolvi um aplicativo mobile de sustentabilidade em React Native com Supabase, em que usuários trocam materiais recicláveis por cashback.',
        en: 'Co-founded and built a sustainability mobile app in React Native with Supabase, where users exchange recyclables for cashback.',
      },
      {
        pt: 'Liderei o desenvolvimento mobile de ponta a ponta, o deploy e a gestão de releases na Google Play, escalando o app em produção para mais de 300 usuários ativos.',
        en: 'Led mobile development end to end, deployment and release management on Google Play, scaling the app in production to 300+ active users.',
      },
      {
        pt: 'Conduzi o ciclo de vida completo do produto até o fim da sociedade. O projeto foi encerrado e o app saiu da Play Store.',
        en: 'Managed the full product lifecycle until the partnership ended. The project was closed and the app left the Play Store.',
      },
    ],
    tags: ['React Native', 'Expo', 'Supabase', 'Google Play'],
  },
]

export interface SkillGroup {
  title: L10n
  items: string[]
}

export const skills: SkillGroup[] = [
  { title: { pt: 'Linguagens', en: 'Languages' }, items: ['Go', 'TypeScript', 'JavaScript', 'Java', 'C#', 'Python', 'SQL'] },
  {
    title: { pt: 'Cloud e infraestrutura', en: 'Cloud and infrastructure' },
    items: ['AWS (Lambda, S3, RDS, IAM)', 'Terraform', 'Kubernetes', 'Docker', 'RabbitMQ', 'REST', 'GitHub Actions'],
  },
  {
    title: { pt: 'Dados e BI', en: 'Data and BI' },
    items: ['Pipelines ETL', 'Data Analytics', 'Dashboards de BI'],
  },
  { title: { pt: 'Bancos de dados', en: 'Databases' }, items: ['PostgreSQL', 'MySQL', 'SQLite', 'SQL', 'NoSQL'] },
  {
    title: { pt: 'Frameworks e bibliotecas', en: 'Frameworks and libraries' },
    items: ['Node.js', 'React', 'React Native', 'ExpressJS', 'Fastify', 'FastAPI', 'Flask', 'Prisma'],
  },
  { title: { pt: 'ERP', en: 'ERP' }, items: ['SAP Business One Service Layer'] },
]

export const education = {
  course: {
    pt: 'Formado em Análise e Desenvolvimento de Sistemas',
    en: 'Graduated in Systems Analysis and Development',
  } as L10n,
  school: 'Faculdade Martha Falcão — Manaus – AM',
  languages: [
    { name: { pt: 'Português', en: 'Portuguese' } as L10n, level: { pt: 'Nativo', en: 'Native' } as L10n },
    { name: { pt: 'Inglês', en: 'English' } as L10n, level: { pt: 'Básico', en: 'Basic' } as L10n },
  ],
}
