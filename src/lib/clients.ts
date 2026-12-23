import claude from '@lobehub/icons-static-svg/icons/claude.svg?raw';
import codex from '@lobehub/icons-static-svg/icons/codex.svg?raw';
import antigravity from '@lobehub/icons-static-svg/icons/antigravity.svg?raw';
import gemini from '@lobehub/icons-static-svg/icons/gemini.svg?raw';
import { config } from './config';
import { docsLinks } from './docs-links';

export function guideUrl(slug: string) {
  return docsLinks.find(d => d.url.endsWith(`/guides/${slug}/`))?.url ?? config.docs_base_url;
}

export const clients = [
  { id:'claude', label:'Claude Code', icon:claude, guide:'claude-code', command:'claude' },
  { id:'codex', label:'Codex', icon:codex, guide:'codex', command:'codex' },
  { id:'antigravity', label:'Google Antigravity CLI', icon:antigravity, guide:'gemini-cli', command:'gemini --client antigravity' },
  { id:'gemini', label:'Google Gemini CLI', icon:gemini, guide:'gemini-cli', command:'gemini --client gemini' },
];
