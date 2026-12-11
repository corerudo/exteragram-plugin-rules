# ExteraGram — Plugin Rules

Правила публикации плагинов для exteraGram и AyuGram: статическая документация
на русском и английском языках. Собрана на Astro и Starlight.

## Стек

| Слой | Решение |
| --- | --- |
| Framework | [Astro](https://astro.build/) 7.4.13 |
| Docs engine | [Starlight](https://starlight.astro.build/) 0.43.2 |
| Поиск | [Pagefind](https://pagefind.app/) 1.6.0 через Starlight |
| Стили | нативный CSS, токены `--eg-*` и точечные `--sl-*` |
| Скрипты | нативный JavaScript, `public/ui.js` |
| Шрифты | Geist Sans и Geist Mono, SIL OFL 1.1 |
| Node.js | 26.13.1 в `.nvmrc`, `>=22.23.4 <27` в `engines` |

## Команды

```bash
npm ci
npm run dev       # http://localhost:4321
npm run build     # создаёт dist/
npm run preview   # просмотр собранного сайта
```

## Структура

```text
src/
  components/      Header, Sidebar, SidebarBrand, ThemeToggle,
                   LanguageSelect и MobileMenuToggle
  content/docs/    русские страницы (корневая локаль)
  content/docs/en/ английские страницы
  content/i18n/    русские строки Pagefind
  lib/labels.ts    общие подписи интерфейса
  styles/          tokens.css, fonts.css, layout.css, content.css
public/
  ui.js            поиск, TOC, сайдбар, reveal и каскады
  fonts/           Geist Sans, Geist Mono и текст лицензии
astro.config.mjs   локали, навигация, переопределения и head-скрипты
```

## Контент

Шесть страниц в каждой локали: обзор и FAQ, технические требования,
запрещённые плагины, причины отказа и форки, подача и модерация, связь.
Русская версия находится в корне, английская — в `/en/`.

- минимальная версия клиента — **13.2.2**;
- правило об ответе ИИ в апелляции не смягчается;
- исключения оформлены callout-блоками Starlight;
- Markdown не зависит от React, JSX и компонентов сайта.

## Интерфейс и движение

- шапка — 56 px, сайдбар — 256 px, статья — 860 px, правое оглавление — 260 px;
- контрольные ширины — 800 px для desktop-сайдбара и 1024 px для desktop-TOC;
- светлая и тёмная темы; палитра меняется мгновенно, активная плашка
  переключателя переезжает и поддерживает перетаскивание;
- поиск открывается по `Ctrl/Cmd+K`, использует Pagefind и оформлен как
  компактная палитра с локализованными системными строками;
- сайдбар сворачивается с сохранением состояния; на мобильных открывается
  drawer с каскадом строк и обратным каскадом при закрытии;
- строки сайдбара анимируются при первом открытии сайта за сессию, а не при
  каждом переходе между страницами;
- блоки статьи появляются каскадом только при движении вниз; при прокрутке
  вверх они показываются сразу, а после полного выхода из вьюпорта снова
  готовы к анимации;
- при `prefers-reduced-motion: reduce` анимации отключаются;
- шапка размывает содержимое под собой; на touch-устройствах системная синяя
  подсветка нажатий отключена, фокус остаётся видимым.

## Сборка

`npm run build` собирает 12 контентных страниц, `/404.html` и индекс Pagefind.
Готовый сайт появляется в `dist/`.

Сайт публикуется в GitHub Pages через `.github/workflows/deploy.yml`.
При пуше в `main` workflow собирает `dist/` и разворачивает его. Адрес:
`https://corerudo.github.io/exteragram-plugin-rules/`.

## Лицензия

- **Код** — Apache License 2.0, полный текст в [LICENSE](LICENSE).
- **Ресурсы ExteraGram** — логотип, favicon и текст правил — GNU GPL 2.0,
  полный текст в [LICENSES/GPL-2.0.txt](LICENSES/GPL-2.0.txt).
- **Шрифты Geist** — SIL Open Font License 1.1: `LICENSES/Geist-OFL.txt` и
  `public/fonts/Geist-OFL.txt`.