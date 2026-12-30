// @ts-check
import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import node from '@astrojs/node'

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://www.omjiconstruction.in',
  output: 'server',
  build: { inlineStylesheets: 'always' },
  markdown: { processor: unified() },
  adapter: node({
    mode: 'standalone',
  }),
  integrations: [],
})
