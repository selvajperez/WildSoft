import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';

const site = 'https://www.wildsoft.com.ar';

// Generate the sitemap from actual HTML routes on every build, including
// published content collections. No additional dependency or manual URL list.
const sitemap = {
  name: 'wildsoft-sitemap',
  hooks: {
    'astro:build:done': async ({ dir, pages }) => {
      const urls = [...new Set(pages.map(({ pathname }) => {
        const path = new URL(pathname, site).pathname.replace(/\/+$/, '') || '/';
        return path;
      }).filter(path => path !== '/404' && !/\.[^/]+$/.test(path))
        .map(path => new URL(path, site).href))].sort();
      const escapeXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
        + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + urls.map(url => '  <url><loc>' + escapeXml(url) + '</loc></url>').join('\n')
        + '\n</urlset>\n';
      await writeFile(new URL('sitemap.xml', dir), xml, 'utf8');
    },
  },
};

export default defineConfig({ site, integrations: [sitemap] });
