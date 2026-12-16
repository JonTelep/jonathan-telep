/* Shelf rows, caption placement, and the touch-to-preview pattern. */
const host = document.getElementById('projects');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function pieces() {
    return [...host.querySelectorAll('.piece')];
}

function perRow() {
    const w = document.documentElement.clientWidth;
    if (w < 540) return 2;
    if (w < 800) return 3;
    if (w < 1100) return 4;
    if (w < 1360) return 6;
    return 9;
}

function layout() {
    const items = pieces();
    const n = Math.min(perRow(), items.length);
    if (host.dataset.cols === String(n) && host.querySelector('.shelf')) return;
    host.dataset.cols = String(n);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < items.length; i += n) {
        const shelf = document.createElement('div');
        shelf.className = 'shelf';
        shelf.append(...items.slice(i, i + n));
        frag.append(shelf);
    }
    host.replaceChildren(frag);
}

function nudge(piece) {
    const card = piece.querySelector('.caption');
    if (!card) return;
    card.style.setProperty('--nudge', '0px');
    const rect = card.getBoundingClientRect();
    const pad = 10;
    let shift = 0;
    if (rect.left < pad) shift = pad - rect.left;
    else if (rect.right > window.innerWidth - pad) shift = window.innerWidth - pad - rect.right;
    if (shift) card.style.setProperty('--nudge', `${Math.round(shift)}px`);
}

function closeOthers(except) {
    pieces().forEach((piece) => {
        if (piece !== except) piece.classList.remove('is-open');
    });
}

layout();

if (fine) {
    host.addEventListener('mouseover', (event) => {
        const piece = event.target.closest('.piece');
        if (!piece || piece.classList.contains('is-open')) return;
        closeOthers(piece);
        piece.classList.add('is-open');
        nudge(piece);
    });
    host.addEventListener('mouseout', (event) => {
        const piece = event.target.closest('.piece');
        if (!piece) return;
        const next = event.relatedTarget && event.relatedTarget.closest
            ? event.relatedTarget.closest('.piece')
            : null;
        if (next === piece || piece.matches(':focus-visible')) return;
        piece.classList.remove('is-open');
    });
}

host.addEventListener('focusin', (event) => {
    const piece = event.target.closest('.piece');
    if (piece) nudge(piece);
});

host.addEventListener('click', (event) => {
    const piece = event.target.closest('.piece');
    if (!piece || fine || event.detail === 0) return;
    if (!piece.classList.contains('is-open')) {
        event.preventDefault();
        closeOthers(piece);
        piece.classList.add('is-open');
        nudge(piece);
    }
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('.piece')) closeOthers(null);
});

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeOthers(null);
    if (document.activeElement && host.contains(document.activeElement)) document.activeElement.blur();
});

let frame = 0;
window.addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
});
