// The line is typed when the terminal comes into view, not before.
const terminal = document.querySelector<HTMLElement>('.cta');
const typed = terminal?.querySelector<HTMLElement>('.cta-typed');
const line = terminal?.querySelector<HTMLElement>('.cta-line');
const prompt = terminal?.querySelector<HTMLElement>('.cta-prompt');
if (terminal && typed && line && prompt) {
    // The real width of the text, measured once the font is there: the line grows up to it.
    // If it does not fit in one line (a narrow phone), it is not typed: it wraps like normal text.
    const measure = () => {
        terminal.classList.remove('is-wrapped');
        const full = typed.scrollWidth;
        typed.style.setProperty('--full', `${full}px`);
        // Room left after the prompt, the space and the cursor (about 1.6ch, taken as 1em).
        const em = parseFloat(getComputedStyle(typed).fontSize);
        const room = line.clientWidth - prompt.offsetWidth - em * 1.6;
        terminal.classList.toggle('is-wrapped', full > room);
    };
    document.fonts.ready.then(measure);
    measure();
    let frame = 0;
    window.addEventListener('resize', () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
    });

    if ('IntersectionObserver' in window) {
        terminal.classList.add('is-armed');
        new IntersectionObserver(
            ([entry], observer) => {
                if (!entry.isIntersecting) return;
                terminal.classList.add('is-typing');
                observer.disconnect();
            },
            { threshold: 0.4 },
        ).observe(terminal);
    } else {
        // No observer: type it right away.
        terminal.classList.add('is-typing');
    }
}

export {};
