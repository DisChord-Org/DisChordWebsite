import { LANGUAGE_WORDS } from '@/data/words';

const SVG_NS = 'http://www.w3.org/2000/svg';
const BLOW_MS = 260;
const AUTO_MS = 1000;
const WORD_MS = 1400;
const REST_MS = 2200;
// Blows needed to break the boulder, and the blow after which each crack opens.
const BLOWS_TO_BREAK = 4;
const CRACKS: Record<number, string> = { 1: 'has-crack-a', 3: 'has-crack-b' };

const site = document.querySelector<SVGSVGElement>('[data-site]');
const words = site?.querySelector<SVGGElement>('.site-words');

if (site && words) {
    const wordX = Number(site.dataset.wordX);
    const wordY = Number(site.dataset.wordY);
    let blows = 0;
    let resting = false;

    // A random word, never the same one twice in a row.
    let last = -1;
    const pickWord = () => {
        let i = Math.floor(Math.random() * LANGUAGE_WORDS.length);
        if (i === last) i = (i + 1) % LANGUAGE_WORDS.length;
        last = i;
        return LANGUAGE_WORDS[i];
    };

    const throwWord = () => {
        const { text, color } = pickWord();
        const el = document.createElementNS(SVG_NS, 'text');
        el.textContent = text;
        // A little spread, so consecutive words do not start on the same spot.
        el.setAttribute('x', String(wordX + Math.round((Math.random() - 0.5) * 6)));
        el.setAttribute('y', String(wordY));
        el.setAttribute('fill', color);
        el.setAttribute('text-anchor', 'middle');
        el.classList.add('site-word');
        // It rises swaying from side to side; the first direction is random, so two
        // words in the air do not sway in unison.
        const side = Math.random() < 0.5 ? -1 : 1;
        el.style.setProperty('--sway', `${side * (2 + Math.round(Math.random()))}px`);
        words.append(el);
        setTimeout(() => el.remove(), WORD_MS);
    };

    // A whole new boulder, with no cracks.
    let restTimer: ReturnType<typeof setTimeout> | undefined;
    const renewBoulder = () => {
        clearTimeout(restTimer);
        site.classList.remove('is-broken', ...Object.values(CRACKS));
        blows = 0;
        resting = false;
    };

    const strike = (byVisitor: boolean) => {
        if (resting) {
            // On its own the ghost waits for the next boulder to show up, but a visitor
            // who keeps clicking gets a new one right away, and it goes on hitting.
            if (!byVisitor) return;
            renewBoulder();
        }

        site.classList.add('is-striking');
        setTimeout(() => site.classList.remove('is-striking'), BLOW_MS);
        throwWord();

        blows++;
        const crack = CRACKS[blows];
        if (crack) site.classList.add(crack);

        if (blows >= BLOWS_TO_BREAK) {
            resting = true;
            site.classList.add('is-broken');
            restTimer = setTimeout(renewBoulder, REST_MS);
        }
    };

    /*
     * Stamina. Only the blows the visitor asks for tire the ghost; its own work is free.
     *  - ok:     every click costs stamina, and it recovers when left alone.
     *  - tired:  out of stamina; the bar fills again over a few seconds. Clicking now
     *            starts the recovery over. Do it three times and...
     *  - crying: it cries, for as long as the visitor keeps clicking.
     */
    const STAMINA_MAX = 100;
    const CLICK_COST = 20;
    const IDLE_MS = 700;
    const OK_REGEN = 6; // per tick, once the visitor has left it alone
    const TIRED_RECOVERY_MS = 3500;
    const NAGS_TO_CRY = 3;
    const CRY_MS = 3200;
    const TICK_MS = 100;

    type Mood = 'ok' | 'tired' | 'crying';
    const fill = site.querySelector<SVGRectElement>('.site-stamina-fill');
    const barCells = Number(fill?.dataset.cells ?? 0);

    let mood: Mood = 'ok';
    let stamina = STAMINA_MAX;
    let lastClick = 0;
    let recoveryStart = 0;
    let cryUntil = 0;
    let nags = 0;

    const showStamina = () => {
        // The bar is shown while it is not full, in whole cells.
        fill?.setAttribute('width', String(Math.round((stamina / STAMINA_MAX) * barCells)));
        site.classList.toggle('has-stamina', stamina < STAMINA_MAX || mood !== 'ok');
    };

    const setMood = (next: Mood) => {
        mood = next;
        site.classList.toggle('is-tired', next === 'tired');
        site.classList.toggle('is-crying', next === 'crying');
        showStamina();
    };

    const startRecovery = () => {
        recoveryStart = performance.now();
        stamina = 0;
        showStamina();
    };

    const onVisitorClick = () => {
        const now = performance.now();
        lastClick = now;

        if (mood === 'ok') {
            strike(true);
            stamina = Math.max(0, stamina - CLICK_COST);
            if (stamina === 0) {
                nags = 0;
                setMood('tired');
                startRecovery();
            } else showStamina();
        } else if (mood === 'tired') {
            // Insisting while it recovers sends the recovery back to the start.
            startRecovery();
            if (++nags >= NAGS_TO_CRY) {
                cryUntil = now + CRY_MS;
                setMood('crying');
            }
        } else {
            // Still clicking: it keeps crying.
            cryUntil = now + CRY_MS;
        }
    };

    const tick = () => {
        const now = performance.now();

        if (mood === 'ok') {
            if (stamina < STAMINA_MAX && now - lastClick > IDLE_MS) {
                stamina = Math.min(STAMINA_MAX, stamina + OK_REGEN);
                showStamina();
            }
        } else if (mood === 'tired') {
            stamina = Math.min(STAMINA_MAX, ((now - recoveryStart) / TIRED_RECOVERY_MS) * STAMINA_MAX);
            if (stamina >= STAMINA_MAX) {
                nags = 0;
                setMood('ok');
            } else showStamina();
        } else if (now >= cryUntil) {
            // It stopped crying, but it still has to recover.
            nags = 0;
            setMood('tired');
            startRecovery();
        }
    };
    setInterval(tick, TICK_MS);

    // The whole ghost counts, not only the transparent rect behind it.
    site.querySelector('.site-lean')?.addEventListener('click', onVisitorClick);

    // It works on its own while it is on screen, unless the visitor asked for no motion.
    // A tired or crying ghost does not.
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
        let timer: ReturnType<typeof setInterval> | undefined;
        new IntersectionObserver(([entry]) => {
            clearInterval(timer);
            if (entry.isIntersecting) {
                timer = setInterval(() => {
                    if (mood === 'ok') strike(false);
                }, AUTO_MS);
            }
        }).observe(site);
    }
}
