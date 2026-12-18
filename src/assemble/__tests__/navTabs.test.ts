import { JSDOM } from 'jsdom';
import { afterEach, describe, expect, it } from 'vitest';
import { assembleDeck } from '../index.ts';
import { makeDeckDir } from './helpers.ts';

interface DeckApi {
  currentKey(): string;
  goToKey(k: string): void;
}

interface SlideSpec {
  key: string;
  title?: string;
  agendaTitle?: string;
  agendaSection?: string;
  showOnTitleAgenda?: boolean;
}

function deckFiles(specs: SlideSpec[]): Record<string, string> {
  const files: Record<string, string> = {};
  for (const s of specs) {
    const mod: Record<string, unknown> = { title: s.title ?? s.key };
    if (s.agendaTitle !== undefined) mod.agendaTitle = s.agendaTitle;
    if (s.agendaSection !== undefined) mod.agendaSection = s.agendaSection;
    if (s.showOnTitleAgenda !== undefined) mod.showOnTitleAgenda = s.showOnTitleAgenda;
    files[`${s.key}.html`] =
      `<!doctype html><html><head><script>window.registerSlide(${JSON.stringify(mod)});</script></head>` +
      `<body><h1 class="slide-title">${s.key}</h1></body></html>`;
  }
  files['deck.json'] = JSON.stringify({ output: 'o.html', slides: specs.map((s) => `${s.key}.html`) });
  return files;
}

const doms: JSDOM[] = [];
afterEach(() => {
  for (const d of doms.splice(0)) d.window.close();
});

async function boot(files: Record<string, string>, opts: { stored?: Record<string, string> } = {}) {
  const { html } = await assembleDeck(makeDeckDir(files), {});
  const errors: string[] = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'http://localhost/',
    beforeParse(win) {
      const w = win as unknown as Record<string, unknown>;
      w.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} };
      win.Element.prototype.scrollIntoView ??= function () {};
      for (const [k, v] of Object.entries(opts.stored ?? {})) win.localStorage.setItem(k, v);
      win.addEventListener('error', (e) => errors.push(String((e as ErrorEvent).message)));
    },
  });
  doms.push(dom);
  const win = dom.window;
  const Deck = (win as unknown as { Deck: DeckApi }).Deck;
  const doc = win.document;
  const key = (k: string) => win.dispatchEvent(new win.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const text = (el: Element) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const tabs = () =>
    [...doc.querySelectorAll('#navTabsTrack .navtabs-tab')].map((b) => ({
      label: text(b.querySelector('.navtabs-label')!),
      hover: b.getAttribute('title'),
      current: b.classList.contains('is-current'),
      ariaCurrent: b.getAttribute('aria-current'),
      hasNum: !!b.querySelector('.navtabs-num'),
    }));
  const currentTab = () => tabs().find((t) => t.current)?.label ?? null;
  const chips = () => [...doc.querySelectorAll('#navTabsTrack .navtabs-chip')].map((c) => text(c.querySelector('.navtabs-label')!));
  const sections = () =>
    [...doc.querySelectorAll('#navTabsTrack .navtabs-section')].map((s) => ({
      label: text(s.querySelector('.navtabs-section-label')!),
      tabs: [...s.querySelectorAll('.navtabs-label')].map(text),
    }));
  const click = (el: Element | null | undefined) => (el as HTMLElement).click();
  return { win, Deck, doc, key, errors, tabs, currentTab, chips, sections, click };
}

describe('slide tab strip', () => {
  it('renders one tab per content slide in order, no home tab, current marked', async () => {
    const { Deck, doc, tabs, errors } = await boot(deckFiles([{ key: 'intro' }, { key: 'plan' }, { key: 'close' }]));
    expect(errors).toEqual([]);
    expect(doc.getElementById('navTabs')?.closest('header.chrome')).not.toBeNull();
    expect(doc.documentElement.classList.contains('is-deck-home')).toBe(true);
    expect(tabs().map((t) => t.label)).toEqual(['intro', 'plan', 'close']);
    expect(tabs().some((t) => t.current)).toBe(false);
    Deck.goToKey('plan');
    expect(doc.documentElement.classList.contains('is-deck-home')).toBe(false);
    expect(tabs()).toEqual([
      { label: 'intro', hover: 'intro', current: false, ariaCurrent: null, hasNum: false },
      { label: 'plan', hover: 'plan', current: true, ariaCurrent: 'true', hasNum: false },
      { label: 'close', hover: 'close', current: false, ariaCurrent: null, hasNum: false },
    ]);
  });

  it('navigates on tab click', async () => {
    const { Deck, doc, click, currentTab } = await boot(deckFiles([{ key: 'intro' }, { key: 'plan' }, { key: 'close' }]));
    Deck.goToKey('intro');
    click([...doc.querySelectorAll('#navTabsTrack .navtabs-tab')][2]);
    expect(Deck.currentKey()).toBe('close');
    expect(currentTab()).toBe('close');
  });

  it('prefers agendaTitle and puts the full label in the hover text', async () => {
    const long = 'A very long agenda label that will not fit inside a single tab';
    const { Deck, tabs } = await boot(
      deckFiles([
        { key: 'today', title: 'Where we are today and why it matters', agendaTitle: 'Today' },
        { key: 'long', title: long },
      ]),
    );
    Deck.goToKey('today');
    expect(tabs().map((t) => [t.label, t.hover])).toEqual([
      ['Today', 'Today'],
      [long, long],
    ]);
  });

  it('skips off-agenda slides and highlights the previous tab; counter still numbers', async () => {
    const { Deck, tabs, currentTab, doc } = await boot(
      deckFiles([{ key: 'a' }, { key: 'b' }, { key: 'bDetail', showOnTitleAgenda: false }, { key: 'c' }]),
    );
    Deck.goToKey('bDetail');
    expect(tabs().map((t) => t.label)).toEqual(['a', 'b', 'c']);
    expect(currentTab()).toBe('b');
    Deck.goToKey('c');
    expect(doc.getElementById('curNum')?.textContent).toBe('04');
    expect(currentTab()).toBe('c');
  });

  it('marks no tab when no tab precedes an off-agenda slide', async () => {
    const { Deck, tabs, currentTab } = await boot(deckFiles([{ key: 'pre', showOnTitleAgenda: false }, { key: 'a' }]));
    Deck.goToKey('pre');
    expect(tabs().map((t) => t.label)).toEqual(['a']);
    expect(currentTab()).toBeNull();
  });

  it('drops tabs for slides hidden in Settings', async () => {
    const { Deck, tabs } = await boot(deckFiles([{ key: 'a' }, { key: 'b' }, { key: 'c' }]), {
      stored: { 'hptx/o/hidden-slides': '["b"]' },
    });
    Deck.goToKey('c');
    expect(tabs().map((t) => t.label)).toEqual(['a', 'c']);
  });
});

describe('slide tab strip sections', () => {
  const sectioned: SlideSpec[] = [
    { key: 'a', agendaSection: 'Context' },
    { key: 'b', agendaSection: 'Context' },
    { key: 'c', agendaSection: 'Approach' },
    { key: 'd', agendaSection: 'Approach' },
    { key: 'e' },
  ];

  it('expands the current section and collapses others into chips', async () => {
    const { Deck, chips, sections, currentTab, errors } = await boot(deckFiles(sectioned));
    Deck.goToKey('c');
    expect(errors).toEqual([]);
    expect(chips()).toEqual(['Context']);
    expect(sections()).toEqual([{ label: 'Approach', tabs: ['c', 'd'] }]);
    expect(currentTab()).toBe('c');
  });

  it('renders sectionless slides as plain tabs', async () => {
    const { Deck, doc, chips } = await boot(deckFiles(sectioned));
    Deck.goToKey('e');
    expect(chips()).toEqual(['Context', 'Approach']);
    const plain = [...doc.querySelectorAll('#navTabsTrack > .navtabs-tab .navtabs-label')].map((l) => l.textContent);
    expect(plain).toEqual(['e']);
  });

  it('jumps to the first slide of a collapsed section', async () => {
    const { Deck, doc, click, sections } = await boot(deckFiles(sectioned));
    Deck.goToKey('d');
    click(doc.querySelector('#navTabsTrack .navtabs-chip'));
    expect(Deck.currentKey()).toBe('a');
    expect(sections()).toEqual([{ label: 'Context', tabs: ['a', 'b'] }]);
  });

  it('highlights the previous tab for an off-agenda slide (one-slide section stays plain)', async () => {
    const { Deck, sections, chips, tabs, currentTab } = await boot(
      deckFiles([
        { key: 'a', agendaSection: 'Context' },
        { key: 'aMore', agendaSection: 'Other', showOnTitleAgenda: false },
        { key: 'c', agendaSection: 'Approach' },
      ]),
    );
    Deck.goToKey('aMore');
    expect(sections()).toEqual([]);
    expect(chips()).toEqual([]);
    expect(tabs().map((t) => t.label)).toEqual(['a', 'c']);
    expect(currentTab()).toBe('a');
  });

  it('uses flat tabs when no slide has a section', async () => {
    const { Deck, chips, sections, tabs } = await boot(deckFiles([{ key: 'a' }, { key: 'b' }]));
    Deck.goToKey('a');
    expect(chips()).toEqual([]);
    expect(sections()).toEqual([]);
    expect(tabs()).toHaveLength(2);
  });

  it('renders a one-slide section as a plain tab', async () => {
    const { Deck, chips, sections, tabs, doc } = await boot(
      deckFiles([
        { key: 'code' },
        { key: 'photo', agendaSection: 'Media' },
        { key: 'blank' },
      ]),
    );
    Deck.goToKey('photo');
    expect(chips()).toEqual([]);
    expect(sections()).toEqual([]);
    expect(tabs().map((t) => t.label)).toEqual(['code', 'photo', 'blank']);
    expect(doc.querySelector('#navTabsTrack .navtabs-section-label')).toBeNull();
  });

  it('keeps the same tab elements when navigating within a section', async () => {
    const { Deck, doc } = await boot(deckFiles(sectioned));
    Deck.goToKey('c');
    const before = doc.querySelector('#navTabsTrack .navtabs-tab[data-slide-idx="4"]');
    Deck.goToKey('d');
    expect(doc.querySelector('#navTabsTrack .navtabs-tab[data-slide-idx="4"]')).toBe(before);
  });
});

describe('slide tab strip docs', () => {
  it('lists --deck-navtabs-display in the Generate-theme prompt', async () => {
    const { doc, key, errors } = await boot(deckFiles([{ key: 'a' }]));
    expect(errors).toEqual([]);
    key(',');
    const prompt = (doc.getElementById('tcPromptOut') as HTMLTextAreaElement | null)?.value ?? '';
    expect(prompt).toContain('--deck-navtabs-display: <flex|none>;');
    expect(prompt).toContain('--deck-navdots-display');
  });
});
