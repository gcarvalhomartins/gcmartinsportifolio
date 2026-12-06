import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { DemoPanel, Chip, Icon } from '@/shared/ui'
import { useI18n, type L10n } from '@/shared/i18n'
import {
  apiCreate,
  apiDelete,
  apiList,
  apiUpdate,
  errorMessage,
  filterLivros,
  loadDb,
  maxYear,
  saveDb,
  seedDb,
  type ApiCall,
  type Db,
  type Field,
  type FieldError,
  type Livro,
  type LivroForm,
} from './data'
import { Inspector } from './Inspector'

const ACCENT = '#F5A55B'

const emptyForm: LivroForm = { titulo: '', autor: '', isbn: '', ano: '' }

interface FormState {
  mode: 'new' | number
  values: LivroForm
  errors: FieldError[]
}

const inputCls =
  'w-full rounded-lg border border-white/10 bg-navy-950 px-3 py-2 text-sm text-white placeholder:text-slate2-400 transition-colors duration-150 hover:border-white/25 focus-visible:outline-accent aria-[invalid=true]:border-rose-400/70'
const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm text-ice-200 transition-colors duration-150 hover:border-white/40 hover:bg-white/5 focus-visible:outline-accent'

function FieldBox({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ice-300">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Demo() {
  const { t } = useI18n()
  const [db, setDb] = useState<Db>(loadDb)
  const [query, setQuery] = useState('')
  const [dq, setDq] = useState('')
  const [call, setCall] = useState<ApiCall | null>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)
  const [notice, setNotice] = useState<L10n | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const id = setTimeout(() => setDq(query), 250)
    return () => clearTimeout(id)
  }, [query])

  // GET /livros (ou ?busca=) a cada mudança de busca, inclusive na montagem
  useEffect(() => {
    setCall(apiList(db, dq))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq])

  useEffect(() => {
    saveDb(db)
  }, [db])

  const formMode = form?.mode
  useEffect(() => {
    if (formMode !== undefined) titleRef.current?.focus({ preventScroll: true })
  }, [formMode])

  const rows = useMemo(() => filterLivros(db.items, dq), [db.items, dq])

  const openNew = () => {
    setConfirmId(null)
    setForm({ mode: 'new', values: emptyForm, errors: [] })
  }
  const openEdit = (l: Livro) => {
    setConfirmId(null)
    setForm({ mode: l.id, values: { titulo: l.titulo, autor: l.autor, isbn: l.isbn, ano: String(l.anoPublicacao) }, errors: [] })
  }
  const setValue = (k: keyof LivroForm, v: string) =>
    setForm((f) => (f ? { ...f, values: { ...f.values, [k]: v }, errors: f.errors.filter((e) => (e.campo === 'anoPublicacao' ? 'ano' : e.campo) !== k) } : f))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!form) return
    const res = form.mode === 'new' ? apiCreate(db, form.values, t) : apiUpdate(db, form.mode, form.values, t)
    setCall(res.call)
    if (res.errors.length > 0) {
      setForm({ ...form, errors: res.errors })
      return
    }
    setDb(res.db)
    setNotice(
      form.mode === 'new'
        ? { pt: 'Livro criado (201 Created).', en: 'Book created (201 Created).' }
        : { pt: 'Livro atualizado (200 OK).', en: 'Book updated (200 OK).' },
    )
    setForm(null)
  }

  const remove = (id: number) => {
    const res = apiDelete(db, id)
    setCall(res.call)
    setDb(res.db)
    setConfirmId(null)
    setNotice({ pt: 'Livro excluído (204 No Content).', en: 'Book deleted (204 No Content).' })
  }

  const restore = () => {
    const fresh = seedDb()
    setDb(fresh)
    setQuery('')
    setDq('')
    setForm(null)
    setConfirmId(null)
    setCall(apiList(fresh, ''))
    setNotice({ pt: 'Dados originais restaurados.', en: 'Original data restored.' })
  }

  const err = (campo: Field) => {
    const e = form?.errors.find((x) => x.campo === campo)
    return e ? errorMessage(e.code, t) : undefined
  }
  const errAttrs = (campo: Field, id: string) => ({
    'aria-invalid': err(campo) ? true : undefined,
    'aria-describedby': err(campo) ? `${id}-err` : undefined,
  })

  return (
    <DemoPanel>
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5" style={{ color: ACCENT }}>
            <Icon name="book" size={18} />
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">{t({ pt: 'Acervo de livros', en: 'Book catalog' })}</h3>
            <p className="font-mono text-xs text-slate2-400">/livros · REST</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Chip tone="dark">Spring Boot 3.1</Chip>
          <Chip tone="dark">PostgreSQL 16</Chip>
          <Chip tone="dark">Flyway</Chip>
          <Chip tone="dark">Swagger</Chip>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className="flex min-w-0 flex-col gap-4" aria-label={t({ pt: 'Livros', en: 'Books' })}>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[10rem] flex-1">
              <label htmlFor="livros-busca" className="mb-1.5 block text-xs font-medium text-ice-300">
                {t({ pt: 'Buscar por título ou autor', en: 'Search by title or author' })}
              </label>
              <input
                id="livros-busca"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t({ pt: 'ex.: Machado', en: 'e.g. Machado' })}
                className={inputCls}
              />
            </div>
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-navy-950 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-accent"
              style={{ background: ACCENT }}
            >
              <Icon name="book" size={16} />
              {t({ pt: 'Novo livro', en: 'New book' })}
            </button>
            <button type="button" onClick={restore} className={btnGhost}>
              {t({ pt: 'Restaurar dados', en: 'Restore data' })}
            </button>
          </div>

          <p role="status" className="min-h-[1.25rem] text-xs text-emerald-300">
            {notice ? t(notice) : ''}
          </p>

          {form && (
            <form onSubmit={submit} noValidate className="rounded-xl border border-white/10 bg-navy-800/50 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-white">
                  {form.mode === 'new' ? t({ pt: 'Novo livro', en: 'New book' }) : `${t({ pt: 'Editar livro', en: 'Edit book' })} #${form.mode}`}
                </h4>
                <span className="font-mono text-xs text-slate2-400">{form.mode === 'new' ? 'POST /livros' : `PUT /livros/${form.mode}`}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <FieldBox id="lv-titulo" label={t({ pt: 'Título', en: 'Title' })} error={err('titulo')}>
                  <input
                    id="lv-titulo"
                    ref={titleRef}
                    className={inputCls}
                    value={form.values.titulo}
                    maxLength={120}
                    onChange={(e) => setValue('titulo', e.target.value)}
                    {...errAttrs('titulo', 'lv-titulo')}
                  />
                </FieldBox>
                <FieldBox id="lv-autor" label={t({ pt: 'Autor', en: 'Author' })} error={err('autor')}>
                  <input
                    id="lv-autor"
                    className={inputCls}
                    value={form.values.autor}
                    maxLength={120}
                    onChange={(e) => setValue('autor', e.target.value)}
                    {...errAttrs('autor', 'lv-autor')}
                  />
                </FieldBox>
                <FieldBox id="lv-isbn" label="ISBN-13" error={err('isbn')}>
                  <input
                    id="lv-isbn"
                    className={`${inputCls} font-mono`}
                    inputMode="numeric"
                    placeholder="9789990000000"
                    value={form.values.isbn}
                    onChange={(e) => setValue('isbn', e.target.value.replace(/\D/g, '').slice(0, 13))}
                    {...errAttrs('isbn', 'lv-isbn')}
                  />
                </FieldBox>
                <FieldBox id="lv-ano" label={t({ pt: 'Ano de publicação', en: 'Publication year' })} error={err('anoPublicacao')}>
                  <input
                    id="lv-ano"
                    className={inputCls}
                    inputMode="numeric"
                    placeholder={String(maxYear())}
                    value={form.values.ano}
                    onChange={(e) => setValue('ano', e.target.value.replace(/\D/g, '').slice(0, 4))}
                    {...errAttrs('anoPublicacao', 'lv-ano')}
                  />
                </FieldBox>
              </div>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" onClick={() => setForm(null)} className={btnGhost}>
                  {t({ pt: 'Cancelar', en: 'Cancel' })}
                </button>
                <button
                  type="submit"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-navy-950 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-accent"
                  style={{ background: ACCENT }}
                >
                  {t({ pt: 'Salvar', en: 'Save' })}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">{t({ pt: 'Lista de livros', en: 'Book list' })}</caption>
              <thead>
                <tr className="border-b border-white/10 bg-navy-800/60 text-xs text-slate2-400">
                  <th scope="col" className="px-3 py-2.5 font-medium">ID</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Título', en: 'Title' })}</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Autor', en: 'Author' })}</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">ISBN</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">{t({ pt: 'Ano', en: 'Year' })}</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">
                    <span className="sr-only">{t({ pt: 'Ações', en: 'Actions' })}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-10 text-center text-sm text-slate2-400">
                      {t({ pt: 'Nenhum livro encontrado.', en: 'No books found.' })}
                    </td>
                  </tr>
                )}
                {rows.map((l) => (
                  <tr key={l.id} className="border-b border-white/5 text-ice-200 transition-colors duration-150 last:border-0 hover:bg-white/[0.03]">
                    <td className="px-3 py-2.5 font-mono text-xs text-slate2-400">{l.id}</td>
                    <td className="px-3 py-2.5 font-medium text-white">{l.titulo}</td>
                    <td className="px-3 py-2.5">{l.autor}</td>
                    <td className="px-3 py-2.5 font-mono text-xs">{l.isbn}</td>
                    <td className="px-3 py-2.5 tabular-nums">{l.anoPublicacao}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right">
                      {confirmId === l.id ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="text-xs text-rose-300">{t({ pt: 'Excluir?', en: 'Delete?' })}</span>
                          <button
                            type="button"
                            onClick={() => remove(l.id)}
                            className="rounded-md bg-rose-400/20 px-2 py-1 text-xs font-medium text-rose-200 hover:bg-rose-400/30 focus-visible:outline-accent"
                          >
                            {t({ pt: 'Sim', en: 'Yes' })}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(null)}
                            className="rounded-md border border-white/15 px-2 py-1 text-xs text-ice-200 hover:bg-white/5 focus-visible:outline-accent"
                          >
                            {t({ pt: 'Não', en: 'No' })}
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(l)}
                            aria-label={`${t({ pt: 'Editar', en: 'Edit' })} ${l.titulo}`}
                            className="rounded-md border border-white/15 px-2 py-1 text-xs text-ice-200 hover:bg-white/5 focus-visible:outline-accent"
                          >
                            {t({ pt: 'Editar', en: 'Edit' })}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmId(l.id)}
                            aria-label={`${t({ pt: 'Excluir', en: 'Delete' })} ${l.titulo}`}
                            className="rounded-md border border-white/15 px-2 py-1 text-xs text-ice-200 hover:border-rose-400/50 hover:text-rose-200 focus-visible:outline-accent"
                          >
                            {t({ pt: 'Excluir', en: 'Delete' })}
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate2-400">
            {rows.length} / {db.items.length} {t({ pt: 'livros', en: 'books' })}
          </p>
        </section>

        <Inspector call={call} />
      </div>
    </DemoPanel>
  )
}
