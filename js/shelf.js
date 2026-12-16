/* Two studio shelves. Narrow viewports wrap each shelf to three objects per plank. */
const host = document.getElementById('projects');
const narrow = window.matchMedia('(max-width: 1099px)');
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function bands() {
    return [...host.querySelectorAll('.band')];
}

function pieces() {
    return [...host.querySelectorAll('.piece')];
}

function setOpen(piece, open) {
    piece.classList.toggle('is-open', open);
    const button = piece.querySelector('.hit');
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
    const visit = piece.querySelector('.visit');
    if (visit) visit.tabIndex = open ? 0 : -1;
}

function closeOthers(except) {
    pieces().forEach((piece) => {
        if (piece !== except) setOpen(piece, false);
    });
}

function nudge(piece) {
    const card = piece.querySelector('.caption');
    if (!card) return;
    card.style.setProperty('--nudge', '0px');
    const rect = card.getBoundingClientRect();
    const pad = 12;
    let shift = 0;
    if (rect.left < pad) shift = pad - rect.left;
    else if (rect.right > window.innerWidth - pad) shift = window.innerWidth - pad - rect.right;
    if (shift) card.style.setProperty('--nudge', `${Math.round(shift)}px`);
}

function layout() {
    const perNarrow = narrow.matches;
    bands().forEach((band) => {
        const per = perNarrow ? 3 : Number(band.dataset.per);
        if (band.dataset.laid === String(per) && band.querySelector('.shelf')) return;
        const items = [...band.querySelectorAll('.piece')];
        const plank = band.querySelector('.plank');
        if (!plank || !items.length) return;
        const frag = document.createDocumentFragment();
        for (let i = 0; i < items.length; i += per) {
            const shelf = document.createElement('div');
            shelf.className = 'shelf';
            const row = document.createElement('div');
            row.className = 'items';
            row.append(...items.slice(i, i + per));
            shelf.append(row, plank.cloneNode(true));
            frag.append(shelf);
        }
        band.replaceChildren(frag);
        band.dataset.laid = String(per);
    });
}

layout();

if (fine) {
    host.addEventListener('pointerover', (event) => {
        const piece = event.target.closest('.piece');
        if (!piece || piece.classList.contains('is-hot')) return;
        piece.classList.add('is-hot');
        nudge(piece);
    });
    host.addEventListener('pointerout', (event) => {
        const piece = event.target.closest('.piece');
        if (!piece) return;
        const next = event.relatedTarget && event.relatedTarget.closest
            ? event.relatedTarget.closest('.piece')
            : null;
        if (next === piece) return;
        piece.classList.remove('is-hot');
    });
}

host.addEventListener('click', (event) => {
    const button = event.target.closest('.hit');
    if (!button || !host.contains(button)) return;
    event.preventDefault();
    const piece = button.closest('.piece');
    const open = !piece.classList.contains('is-open');
    closeOthers(open ? piece : null);
    setOpen(piece, open);
    if (open) nudge(piece);
});

host.addEventListener('focusin', (event) => {
    const piece = event.target.closest('.piece');
    if (!piece) return;
    const visit = piece.querySelector('.visit');
    if (visit) visit.tabIndex = 0;
    nudge(piece);
});

host.addEventListener('focusout', (event) => {
    const piece = event.target.closest('.piece');
    if (!piece) return;
    requestAnimationFrame(() => {
        if (piece.contains(document.activeElement) || piece.classList.contains('is-open')) return;
        const visit = piece.querySelector('.visit');
        if (visit) visit.tabIndex = -1;
    });
});

document.addEventListener('click', (event) => {
    if (!event.target.closest('.piece')) closeOthers(null);
});

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeOthers(null);
    if (document.activeElement && host.contains(document.activeElement)) document.activeElement.blur();
});

narrow.addEventListener('change', layout);

let frame = 0;
window.addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
});
