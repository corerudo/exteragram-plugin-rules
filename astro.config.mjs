import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  server: { port: 4322 },
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'exteraGram',
      components: {
        Header: './src/components/Header.astro',
        LanguageSelect: './src/components/LanguageSelect.astro',
        MobileMenuToggle: './src/components/MobileMenuToggle.astro',
        PageSidebar: './src/components/PageSidebar.astro',
        Sidebar: './src/components/Sidebar.astro',
        ThemeProvider: './src/components/ThemeProvider.astro',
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
          attrs: { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' },
        },
        {
          tag: 'link',
          attrs: { rel: 'apple-touch-icon', href: '/logo.svg' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: '/fonts/geist-sans.woff2',
            crossorigin: 'anonymous',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: '/fonts/geist-mono.woff2',
            crossorigin: 'anonymous',
          },
        },
        {
          tag: 'meta',
          attrs: {
            name: 'referrer',
            content: 'strict-origin-when-cross-origin',
          },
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
          tag: 'script',
          content:
            "try{if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('eg-reveal-ready');setTimeout(function(){document.documentElement.classList.remove('eg-reveal-ready')},3000)}}catch(e){}",
        },
        {
          tag: 'script',
          attrs: { src: '/ui.js', defer: true },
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
