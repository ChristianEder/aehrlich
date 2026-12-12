// @ts-check
import { defineConfig } from 'astro/config';

/*
 * GitHub Pages ohne eigene Domain: https://christianeder.github.io/aehrlich/
 * Mit eigener Domain: site auf die Domain setzen, base auf '/' und
 * eine Datei public/CNAME mit der Domain anlegen.
 */
export default defineConfig({
  site: 'https://christianeder.github.io',
  base: '/aehrlich',
  trailingSlash: 'always',
});
