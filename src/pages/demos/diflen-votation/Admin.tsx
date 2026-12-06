import { useId, useState, type FormEvent } from 'react'
import { useI18n } from '@/shared/i18n'
import type { Candidato, Categoria } from './data'
import { ACCENT, btnPrimary, inputCls } from './ui'

export interface AdminApi {
  addCat: (nome: string) => void
  renameCat: (id: number, nome: string) => void
  delCat: (id: number) => void
  addCand: (catId: number, nome: string) => void
  renameCand: (id: number, nome: string) => void
  delCand: (id: number) => void
}

function Row({
  label,
  selected,
  onSelect,
  onRename,
  onDelete,
  confirmText,
}: {
  label: string
  selected?: boolean
  onSelect?: () => void
  onRename: (v: string) => void
  onDelete: () => void
  confirmText: string
}) {
  const { t } = useI18n()
  const editId = useId()
  const [mode, setMode] = useState<'view' | 'edit' | 'del'>('view')
  const [val, setVal] = useState(label)
  const small = 'rounded-md border border-white/15 px-2 py-1 text-xs text-ice-200 hover:bg-white/5 focus-visible:outline-accent'

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (val.trim().length < 2) return
    onRename(val.trim())
    setMode('view')
  }

  if (mode === 'edit') {
    return (
      <li className="py-2">
        <form onSubmit={save} className="flex items-center gap-2">
          <label className="sr-only" htmlFor={editId}>{t({ pt: 'Novo nome', en: 'New name' })}</label>
          <input id={editId} className={inputCls} value={val} maxLength={40} onChange={(e) => setVal(e.target.value)} autoFocus />
          <button type="submit" className={small}>{t({ pt: 'Salvar', en: 'Save' })}</button>
          <button type="button" className={small} onClick={() => setMode('view')}>{t({ pt: 'Cancelar', en: 'Cancel' })}</button>
        </form>
      </li>
    )
  }

  return (
    <li className={`flex items-center justify-between gap-2 py-2 ${selected ? 'text-white' : 'text-ice-200'}`}>
      {onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          className={`min-w-0 flex-1 truncate rounded-md px-2 py-1 text-left text-sm transition-colors duration-150 focus-visible:outline-accent ${selected ? 'bg-white/10 font-medium' : 'hover:bg-white/5'}`}
        >
          {label}
        </button>
      ) : (
        <span className="min-w-0 flex-1 truncate px-2 text-sm">{label}</span>
      )}
      {mode === 'del' ? (
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="text-xs text-rose-300">{confirmText}</span>
          <button type="button" className="rounded-md bg-rose-400/20 px-2 py-1 text-xs font-medium text-rose-200 hover:bg-rose-400/30 focus-visible:outline-accent" onClick={onDelete}>
            {t({ pt: 'Sim', en: 'Yes' })}
          </button>
          <button type="button" className={small} onClick={() => setMode('view')}>{t({ pt: 'Não', en: 'No' })}</button>
        </span>
      ) : (
        <span className="flex shrink-0 items-center gap-1.5">
          <button type="button" className={small} aria-label={`${t({ pt: 'Renomear', en: 'Rename' })} ${label}`} onClick={() => { setVal(label); setMode('edit') }}>
            {t({ pt: 'Renomear', en: 'Rename' })}
          </button>
          <button type="button" className={`${small} hover:border-rose-400/50 hover:text-rose-200`} aria-label={`${t({ pt: 'Excluir', en: 'Delete' })} ${label}`} onClick={() => setMode('del')}>
            {t({ pt: 'Excluir', en: 'Delete' })}
          </button>
        </span>
      )}
    </li>
  )
}

function AddForm({ id, label, onAdd }: { id: string; label: string; onAdd: (v: string) => void }) {
  const { t } = useI18n()
  const [v, setV] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (v.trim().length < 2) return
    onAdd(v.trim())
    setV('')
  }
  return (
    <form onSubmit={submit} className="mt-3 flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ice-300">{label}</label>
        <input id={id} className={inputCls} value={v} maxLength={40} onChange={(e) => setV(e.target.value)} />
      </div>
      <button type="submit" className={btnPrimary} style={{ background: ACCENT }} disabled={v.trim().length < 2}>
        {t({ pt: 'Adicionar', en: 'Add' })}
      </button>
    </form>
  )
}

export function Admin({ cats, cands, api, log }: { cats: Categoria[]; cands: Candidato[]; api: AdminApi; log: string }) {
  const { t, lang } = useI18n()
  const [selId, setSelId] = useState<number>(cats[0]?.id ?? 0)
  const sel = cats.find((c) => c.id === selId) ?? cats[0]
  const list = sel ? cands.filter((x) => x.categoriaId === sel.id) : []

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-white/10 bg-navy-800/50 p-4" aria-label={t({ pt: 'Categorias', en: 'Categories' })}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white">{t({ pt: 'Categorias', en: 'Categories' })} <span className="font-normal text-slate2-400">({cats.length})</span></h4>
            <span className="font-mono text-[11px] text-slate2-400">/categoria</span>
          </div>
          <ul className="max-h-72 list-none divide-y divide-white/5 overflow-y-auto pr-1">
            {cats.length === 0 && <li className="py-6 text-center text-sm text-slate2-400">{t({ pt: 'Nenhuma categoria.', en: 'No categories.' })}</li>}
            {cats.map((c) => (
              <Row
                key={c.id}
                label={lang === 'pt' ? c.pt : c.en}
                selected={sel?.id === c.id}
                onSelect={() => setSelId(c.id)}
                onRename={(v) => api.renameCat(c.id, v)}
                onDelete={() => api.delCat(c.id)}
                confirmText={t({ pt: 'Excluir (e candidatos)?', en: 'Delete (and candidates)?' })}
              />
            ))}
          </ul>
          <AddForm id="dv-add-cat" label={t({ pt: 'Nova categoria', en: 'New category' })} onAdd={api.addCat} />
        </section>

        <section className="min-w-0 rounded-xl border border-white/10 bg-navy-800/50 p-4" aria-label={t({ pt: 'Candidatos', en: 'Candidates' })}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h4 className="min-w-0 truncate text-sm font-semibold text-white">
              {t({ pt: 'Candidatos', en: 'Candidates' })}
              {sel && <span className="font-normal text-slate2-400"> · {lang === 'pt' ? sel.pt : sel.en}</span>}
            </h4>
            <span className="font-mono text-[11px] text-slate2-400">/candidato</span>
          </div>
          {!sel ? (
            <p className="py-6 text-center text-sm text-slate2-400">{t({ pt: 'Crie uma categoria primeiro.', en: 'Create a category first.' })}</p>
          ) : (
            <>
              <ul className="max-h-72 list-none divide-y divide-white/5 overflow-y-auto pr-1">
                {list.length === 0 && <li className="py-6 text-center text-sm text-slate2-400">{t({ pt: 'Sem candidatos.', en: 'No candidates.' })}</li>}
                {list.map((x) => (
                  <Row key={x.id} label={x.nome} onRename={(v) => api.renameCand(x.id, v)} onDelete={() => api.delCand(x.id)} confirmText={t({ pt: 'Excluir?', en: 'Delete?' })} />
                ))}
              </ul>
              <AddForm id="dv-add-cand" label={t({ pt: 'Novo candidato', en: 'New candidate' })} onAdd={(v) => api.addCand(sel.id, v)} />
            </>
          )}
        </section>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate2-400">
        <span>{t({ pt: 'Dados em memória: voltam ao original ao recarregar.', en: 'In-memory data: resets on reload.' })}</span>
        <span role="status" className="font-mono text-ice-300">{log}</span>
      </div>
    </div>
  )
}
