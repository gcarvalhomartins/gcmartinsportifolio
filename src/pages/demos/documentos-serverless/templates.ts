export type L = { pt: string; en: string }

export interface Field {
  key: string
  label: L
  value: L
  multiline?: boolean
}

export interface Template {
  id: string
  name: L
  title: L
  body: L
  fields: Field[]
}

export const TEMPLATES: Template[] = [
  {
    id: 'auto-constatacao',
    name: { pt: 'Auto de constatação', en: 'Finding report' },
    title: { pt: 'AUTO DE CONSTATAÇÃO', en: 'FINDING REPORT' },
    body: {
      pt: 'Aos {{date}}, no local situado em {{place}}, o agente {{agent}} constatou o seguinte: {{description}} Lavra-se o presente auto para os devidos fins.',
      en: 'On {{date}}, at the location {{place}}, agent {{agent}} found the following: {{description}} This report is drawn up for the due purposes.',
    },
    fields: [
      { key: 'number', label: { pt: 'Número', en: 'Number' }, value: { pt: 'AC-2026/0142', en: 'AC-2026/0142' } },
      { key: 'date', label: { pt: 'Data', en: 'Date' }, value: { pt: '02/12/2026', en: '12/02/2026' } },
      { key: 'place', label: { pt: 'Local', en: 'Place' }, value: { pt: 'Rua das Acácias, 120', en: 'Acacia Street, 120' } },
      { key: 'agent', label: { pt: 'Agente', en: 'Agent' }, value: { pt: 'Agente Exemplo', en: 'Sample Agent' } },
      {
        key: 'description',
        label: { pt: 'Descrição', en: 'Description' },
        value: { pt: 'ausência de alvará de funcionamento exposto ao público.', en: 'no operating permit displayed to the public.' },
        multiline: true,
      },
    ],
  },
  {
    id: 'notificacao',
    name: { pt: 'Notificação', en: 'Notice' },
    title: { pt: 'NOTIFICAÇÃO', en: 'NOTICE' },
    body: {
      pt: 'Fica {{recipient}} notificado(a) para, no prazo de {{days}} dias, providenciar {{subject}}, sob pena das sanções cabíveis.',
      en: '{{recipient}} is hereby notified to, within {{days}} days, arrange {{subject}}, under penalty of the applicable sanctions.',
    },
    fields: [
      { key: 'number', label: { pt: 'Número', en: 'Number' }, value: { pt: 'NT-2026/0087', en: 'NT-2026/0087' } },
      { key: 'recipient', label: { pt: 'Destinatário', en: 'Recipient' }, value: { pt: 'Empresa Exemplo Ltda.', en: 'Sample Company Ltd.' } },
      { key: 'days', label: { pt: 'Prazo (dias)', en: 'Deadline (days)' }, value: { pt: '10', en: '10' } },
      {
        key: 'subject',
        label: { pt: 'Assunto', en: 'Subject' },
        value: { pt: 'a regularização da documentação', en: 'the regularization of the documents' },
        multiline: true,
      },
    ],
  },
  {
    id: 'relatorio-visita',
    name: { pt: 'Relatório de visita', en: 'Visit report' },
    title: { pt: 'RELATÓRIO DE VISITA', en: 'VISIT REPORT' },
    body: {
      pt: 'Em {{date}}, {{owner}} realizou visita técnica à {{unit}}. Observações: {{notes}}',
      en: 'On {{date}}, {{owner}} made a technical visit to {{unit}}. Notes: {{notes}}',
    },
    fields: [
      { key: 'number', label: { pt: 'Número', en: 'Number' }, value: { pt: 'RV-2026/0311', en: 'RV-2026/0311' } },
      { key: 'date', label: { pt: 'Data', en: 'Date' }, value: { pt: '03/12/2026', en: '12/03/2026' } },
      { key: 'unit', label: { pt: 'Unidade', en: 'Unit' }, value: { pt: 'Unidade Modelo 03', en: 'Model Unit 03' } },
      { key: 'owner', label: { pt: 'Responsável', en: 'Responsible' }, value: { pt: 'Técnica Exemplo', en: 'Sample Technician' } },
      {
        key: 'notes',
        label: { pt: 'Observações', en: 'Notes' },
        value: { pt: 'instalações em boas condições; recomenda-se revisão da sinalização.', en: 'facilities in good condition; signage review is recommended.' },
        multiline: true,
      },
    ],
  },
]

/** Hash determinístico simples (FNV-1a) para métricas fictícias estáveis. */
export function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export const CDK_SNIPPET = `import { readdirSync } from 'node:fs'
import { Duration } from 'aws-cdk-lib'
import * as lambda from 'aws-cdk-lib/aws-lambda'

const root = 'packages/functions'
const names = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)

for (const name of names) {
  new lambda.Function(this, \`Fn-\${name}\`, {
    runtime: lambda.Runtime.NODEJS_20_X,
    handler: 'index.handler',
    code: lambda.Code.fromAsset(\`\${root}/\${name}/dist\`), // esbuild bundle
    memorySize: 512,
    timeout: Duration.seconds(30),
  })
}`
