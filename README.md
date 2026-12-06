# Portfólio — Gabriel Martins

Site estático (React + TypeScript + Tailwind + Vite) para o GitHub Pages. Bilíngue (PT/EN), com uma demo mockada para cada projeto.

## Rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # typecheck + build em dist/
npm run preview  # serve o build localmente
```

## Publicar no GitHub Pages

1. Suba este projeto para um repositório no GitHub (branch `main`).
2. Em **Settings → Pages**, escolha **Source: GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` faz o build e o deploy a cada push.

O site usa `base: './'` e `HashRouter`, então funciona tanto em `usuario.github.io` quanto em `usuario.github.io/repo/`.

## O que preencher

- **Links e currículo**: em `src/shared/content/profile.ts` (`linkedin`, `youtube`, `github` e `cv`). Os links só aparecem quando preenchidos. Para o PDF do currículo, coloque o arquivo em `public/` e use `./nome.pdf` em `cv`.
- **Textos do perfil e experiência**: `src/shared/content/profile.ts`.
- **Projetos**: `src/entities/project/projects.ts` (um objeto por projeto; textos em `{ pt, en }`).

## Estrutura

```
src/
  app/        App, Header, navegação por seções
  pages/      HomePage, ProjectPage e demos/<slug>/ (cada demo é um chunk carregado sob demanda)
  widgets/    seções da home
  entities/   projetos (dados, card, capa, diagrama)
  shared/     i18n, UI, gráficos SVG, conteúdo, utilitários
```

## Observações

- As demos usam **dados fictícios** e não exibem marca nem nome de clientes.
- `npm run images` regera as imagens de `public/img` a partir dos originais (que ficam fora do git).
- Nunca coloque chaves de API no código: tudo que vai para o site fica público.
