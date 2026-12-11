import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

const base = '/exteragram-plugin-rules/';

export default defineConfig({
  site: 'https://corerudo.github.io',
  base,
  // The dev toolbar is a development-only overlay; keep it out of every preview.
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'exteraGram',
      components: {
        Header: './src/components/Header.astro',
        LanguageSelect: './src/components/LanguageSelect.astro',
        MobileMenuToggle: './src/components/MobileMenuToggle.astro',
        Sidebar: './src/components/Sidebar.astro',
        ThemeSelect: './src/components/ThemeToggle.astro',
      },
      logo: {
        src: './src/assets/logo.svg',
        alt: 'ExteraGram',
      },
      favicon: '/favicon.ico',
      head: [
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` },
        },
        {
          tag: 'link',
          attrs: { rel: 'apple-touch-icon', href: `${base}logo.svg` },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            content: '#0a0a0a',
            media: '(prefers-color-scheme: dark)',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'theme-color',
            content: '#ffffff',
            media: '(prefers-color-scheme: light)',
          },
        },
        {
          tag: 'script',
          content:
            "try{document.documentElement.classList.add('eg-preload');if(localStorage.getItem('eg-sidebar-collapsed')==='1')document.documentElement.setAttribute('data-sidebar-collapsed','');if(!sessionStorage.getItem('eg-sidebar-intro')){document.documentElement.classList.add('eg-sidebar-intro');sessionStorage.setItem('eg-sidebar-intro','1')}}catch(e){}",
        },
        {
          // Hide article blocks before the first paint so the entrance cascade
          // never flashes the fully rendered page first. `ui.js` takes the
          // class over as soon as it has tagged the blocks; the timeout is
          // only a safety net in case the script fails to load.
          tag: 'script',
          content:
            "try{if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('eg-reveal-ready');setTimeout(function(){document.documentElement.classList.remove('eg-reveal-ready')},3000)}}catch(e){}",
        },
        {
          tag: 'script',
          attrs: { src: `${base}ui.js`, defer: true },
        },
      ],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/exteraSquad',
        },
      ],
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Русский',
          lang: 'ru',
        },
        en: {
          label: 'English',
          lang: 'en',
        },
      },
      sidebar: [
        {
          label: 'Правила публикации',
          translations: {
            en: 'Publishing rules',
          },
          items: [
            {
              slug: 'index',
              label: 'Обзор и FAQ',
              translations: { en: 'Overview & FAQ' },
            },
            {
              slug: 'technical-requirements',
              label: 'Технические требования',
              translations: { en: 'Technical requirements' },
            },
            {
              slug: 'prohibited-plugins',
              label: 'Запрещённые плагины',
              translations: { en: 'Prohibited plugins' },
            },
            {
              slug: 'rejection-and-forks',
              label: 'Причины отказа и форки',
              translations: { en: 'Rejections & forks' },
            },
            {
              slug: 'submission-and-moderation',
              label: 'Подача и модерация',
              translations: { en: 'Submission & moderation' },
            },
          ],
        },
        {
          slug: 'contact',
          label: 'Связь',
          translations: { en: 'Contact' },
        },
      ],
      customCss: [
        './src/styles/tokens.css',
        './src/styles/fonts.css',
        './src/styles/layout.css',
        './src/styles/content.css',
      ],
      expressiveCode: {
        styleOverrides: {
          borderRadius: '0.5rem',
        },
      },
    }),
  ],
});
