#!/usr/bin/env node
/**
 * Writes copies of the guides, ready to put in the league's Google Drive, into drive-docs/.
 * Each copy is named after its Google Doc title, says where the current version lives, and has
 * its links pointed at GitHub, since links between files don't work inside Google Drive.
 *
 *   npm run docs:drive
 *
 * Then upload the changed files to the "Guides for running the website" folder in the league's
 * Drive and choose "Replace existing file" (docs/WEBMASTER_GUIDE.md, "Copies in Google Drive").
 * Google Docs opens the Markdown files directly.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'https://github.com/ma-senior-pool-league/website/blob/main';

/** Source file -> Google Doc title. */
const GUIDES = {
  'docs/COMMISSIONER_GUIDE.md': 'Commissioner guide',
  'docs/WEBMASTER_GUIDE.md': 'Webmaster guide',
  'docs/GOOGLE_SETUP.md': 'Google setup',
  'src/data/league/README.md': 'Spreadsheet tabs and columns',
  'docs/PROJECT_PLAN.md': 'Project plan',
  'docs/SCORE_SHEET_AGENT.md': 'Score-sheet agent instructions',
  'README.md': 'About the website code',
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'drive-docs');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir);

const today = new Date().toLocaleDateString('en-US', { timeZone: 'America/New_York', dateStyle: 'long' });

for (const [source, title] of Object.entries(GUIDES)) {
  const dir = path.posix.dirname(source);
  let text = fs.readFileSync(path.join(root, source), 'utf8');

  // [text](#heading) -> text; [text](relative/path) -> [text](GitHub URL). A link to another
  // guide is labelled with that guide's Google Doc title instead of its file name.
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, href, offset) => {
    if (/^[a-z]+:/i.test(href)) return whole;
    if (href.startsWith('#')) return label;
    const target = path.posix.normalize(path.posix.join(dir, href));
    const guide = GUIDES[target];
    if (guide && label.replace(/`/g, '').endsWith('.md')) {
      const before = text.slice(0, offset);
      if (before.endsWith('| ')) label = guide;
      else label = `${/[.!?]\s*$/.test(before) ? 'The' : 'the'} ${guide}`;
    }
    return `[${label}](${REPO}/${target})`;
  });

  const note =
    `> This is a copy of \`${source}\` from the website's code, made ${today}. The current ` +
    `version is [on GitHub](${REPO}/${source}). Changes go there; edits made to this copy ` +
    `aren't copied back.`;
  // Put the note under the first heading.
  text = /^# .*\n/.test(text) ? text.replace(/^(# .*\n)/, `$1\n${note}\n`) : `${note}\n\n${text}`;

  fs.writeFileSync(path.join(outDir, `${title}.md`), text);
  console.log(`${source} -> drive-docs/${title}.md`);
}
