/* Studio shelves. Narrow viewports wrap each shelf to three objects per plank.
   The description card is hover and focus only. It opens upward, and drops below
   the object when that would cover the header. It closes when the page is shown again. */
const host = document.getElementById('projects');
const narrow = window.matchMedia('(max-width: 1099px)');
const coarse = window.matchMedia('(hover: none) and (pointer: coarse)');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

function syncPointer() {
    document.documentElement.classList.toggle('fine-pointer', !coarse.matches);
}

syncPointer();
coarse.addEventListener('change', syncPointer);

let suppressHover = false;
let restX = null;
let restY = null;

function bands() {
    return [...host.querySelectorAll('.band')];
}

function pieces() {
    return [...host.querySelectorAll('.piece')];
}

function closePiece(piece) {
    piece.classList.remove('is-open', 'is-hot', 'is-touching');
    const visit = piece.querySelector('.visit');
    if (visit) visit.tabIndex = -1;
}

function closeAll() {
    pieces().forEach(closePiece);
    const active = document.activeElement;
    if (active && host.contains(active)) active.blur();
}

/* Drop a stuck card after Back, a tab switch, or leaving the page.
   Ignore a hover that is still sitting on the same pixel until the pointer actually moves. */
function dismiss() {
    closeAll();
    suppressHover = true;
    restX = null;
    restY = null;
}

function hoverUnlocked(event) {
    if (event.pointerType === 'touch' || coarse.matches) return false;
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        document.documentElement.classList.remove('from-touch');
    }
    if (!suppressHover) return true;
    if (restX === null) {
        restX = event.clientX;
        restY = event.clientY;
        return false;
    }
    if (Math.hypot(event.clientX - restX, event.clientY - restY) < 4) return false;
    suppressHover = false;
    restX = null;
    restY = null;
    return true;
}

function nudge(piece) {
    const card = piece.querySelector('.caption');
    if (!card) return;
    card.classList.remove('is-below');
    card.style.setProperty('--nudge', '0px');
    const header = document.querySelector('.top');
    const limit = (header ? header.getBoundingClientRect().bottom : 0) + 14;
    let rect = card.getBoundingClientRect();
    if (rect.top < limit) {
        card.classList.add('is-below');
        rect = card.getBoundingClientRect();
    }
    const pad = 12;
    let shift = 0;
    if (rect.left < pad) shift = pad - rect.left;
    else if (rect.right > window.innerWidth - pad) shift = window.innerWidth - pad - rect.right;
    if (shift) card.style.setProperty('--nudge', `${Math.round(shift)}px`);
}

function show(piece) {
    if (piece.classList.contains('is-hot')) return;
    piece.classList.add('is-hot');
    nudge(piece);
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
    pieces().forEach((piece) => {
        if (piece.classList.contains('is-hot') || piece.matches(':focus-within')) nudge(piece);
    });
}

layout();

host.addEventListener('pointerover', (event) => {
    if (!hoverUnlocked(event)) return;
    const piece = event.target.closest('.piece');
    if (!piece || !host.contains(piece)) return;
    show(piece);
});

host.addEventListener('pointermove', (event) => {
    if (!hoverUnlocked(event)) return;
    const piece = event.target.closest('.piece');
    if (!piece || !host.contains(piece)) return;
    show(piece);
});

host.addEventListener('pointerout', (event) => {
    const piece = event.target.closest('.piece');
    if (!piece || !host.contains(piece)) return;
    const next = event.relatedTarget && event.relatedTarget.closest
        ? event.relatedTarget.closest('.piece')
        : null;
    if (next === piece) return;
    piece.classList.remove('is-hot');
});

host.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    document.documentElement.classList.add('from-touch');
    if (reduced.matches) return;
    const object = event.target.closest('a.object');
    if (!object || !host.contains(object)) return;
    const piece = object.closest('.piece');
    piece.classList.add('is-touching');
    window.setTimeout(() => piece.classList.remove('is-touching'), 250);
});

host.addEventListener('click', (event) => {
    const link = event.target.closest('a.object, a.visit');
    if (!link || !host.contains(link)) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const piece = link.closest('.piece');
    window.setTimeout(() => {
        if (!piece) return;
        piece.classList.remove('is-open', 'is-hot');
        const visit = piece.querySelector('.visit');
        if (visit) visit.tabIndex = -1;
        if (piece.contains(document.activeElement)) document.activeElement.blur();
        suppressHover = true;
        restX = null;
        restY = null;
    }, 0);
});

host.addEventListener('focusin', (event) => {
    if (coarse.matches || document.documentElement.classList.contains('from-touch')) return;
    const piece = event.target.closest('.piece');
    if (!piece || !host.contains(piece)) return;
    const visit = piece.querySelector('.visit');
    if (visit) visit.tabIndex = 0;
    nudge(piece);
});

host.addEventListener('focusout', (event) => {
    const piece = event.target.closest('.piece');
    if (!piece || !host.contains(piece)) return;
    requestAnimationFrame(() => {
        if (piece.contains(document.activeElement)) return;
        const visit = piece.querySelector('.visit');
        if (visit) visit.tabIndex = -1;
    });
});

document.addEventListener('click', (event) => {
    if (event.target.closest('#projects .piece')) return;
    dismiss();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        dismiss();
        return;
    }
    document.documentElement.classList.remove('from-touch');
});

window.addEventListener('pageshow', (event) => {
    closeAll();
    if (event.persisted) {
        suppressHover = true;
        restX = null;
        restY = null;
    }
});

document.addEventListener('visibilitychange', () => {
    dismiss();
});

window.addEventListener('pagehide', () => {
    dismiss();
});

narrow.addEventListener('change', layout);

let frame = 0;
window.addEventListener('resize', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
});
