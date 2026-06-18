(function () {
  const corkboard = document.getElementById('corkboard');
  const addNoteBtn = document.getElementById('addNoteBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const colorSwatches = document.querySelectorAll('.color-swatch');

  let selectedColor = '#fdfd96';
  let dragState = null;
  let highestZ = 10;
  let notes = [];

  const COLOR_FOLDS = {
    '#fdfd96': { fold: '#e0e060', dark: '#c0c040', shadow: '#a0a030' },
    '#ff9aa2': { fold: '#e07880', dark: '#c06068', shadow: '#a04850' },
    '#b5ead7': { fold: '#90c8b0', dark: '#70a890', shadow: '#588878' },
    '#a2d2ff': { fold: '#80b0e0', dark: '#6090c0', shadow: '#4878a0' },
    '#ffcba4': { fold: '#e0a880', dark: '#c08860', shadow: '#a07048' },
    '#e2c2ff': { fold: '#c0a0e0', dark: '#a080c0', shadow: '#8868a0' },
  };

  function saveNotes() {
    const data = notes.map((n) => ({
      id: n.id,
      x: n.el.offsetLeft,
      y: n.el.offsetTop,
      color: n.color,
      text: n.el.querySelector('.note-content').innerText,
      rotation: n.rotation,
    }));
    localStorage.setItem('corkboard-notes', JSON.stringify(data));
  }

  function loadNotes() {
    try {
      const data = JSON.parse(localStorage.getItem('corkboard-notes'));
      if (Array.isArray(data)) {
        data.forEach((d) => createNote(d.x, d.y, d.color, d.text, d.rotation, false));
      }
    } catch {
      // ignore corrupt data
    }
  }

  function generateId() {
    return 'note-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function randomRotation() {
    return (Math.random() - 0.5) * 6;
  }

  function createNote(x, y, color, text, rotation, animate) {
    const id = generateId();
    const rot = rotation ?? randomRotation();
    const folds = COLOR_FOLDS[color] || COLOR_FOLDS['#fdfd96'];

    const note = document.createElement('div');
    note.className = 'sticky-note' + (animate !== false ? ' appear' : '');
    note.style.left = x + 'px';
    note.style.top = y + 'px';
    note.style.setProperty('--rotation', rot + 'deg');
    note.style.transform = 'rotate(' + rot + 'deg)';
    note.dataset.id = id;

    const paper = document.createElement('div');
    paper.className = 'note-paper';
    paper.style.setProperty('--note-color', color);
    paper.style.setProperty('--note-fold', folds.fold);
    paper.style.setProperty('--note-fold-dark', folds.dark);
    paper.style.setProperty('--note-fold-shadow', folds.shadow);

    const header = document.createElement('div');
    header.className = 'note-header';

    const pin = document.createElement('div');
    pin.className = 'pin';

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = 'Remove note';
    deleteBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      removeNote(id);
    });

    header.appendChild(pin);
    header.appendChild(deleteBtn);

    const content = document.createElement('div');
    content.className = 'note-content';
    content.contentEditable = true;
    content.spellcheck = true;
    if (text) content.innerText = text;
    content.addEventListener('input', saveNotes);
    content.addEventListener('mousedown', function (e) {
      e.stopPropagation();
    });
    content.addEventListener('touchstart', function (e) {
      e.stopPropagation();
    });

    paper.appendChild(header);
    paper.appendChild(content);
    note.appendChild(paper);
    corkboard.appendChild(note);

    const noteData = { id, el: note, color, rotation: rot };
    notes.push(noteData);

    note.addEventListener('mousedown', onNoteMouseDown);
    note.addEventListener('touchstart', onNoteTouchStart, { passive: false });

    if (animate !== false) {
      note.addEventListener('animationend', function () {
        note.classList.remove('appear');
      }, { once: true });
    }

    saveNotes();
    return noteData;
  }

  function removeNote(id) {
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) return;
    const note = notes[idx];
    note.el.classList.add('removing');
    note.el.addEventListener('animationend', function () {
      note.el.remove();
      notes.splice(notes.indexOf(note), 1);
      saveNotes();
    }, { once: true });
  }

  function clearAll() {
    if (notes.length === 0) return;
    const toRemove = [...notes];
    toRemove.forEach((n, i) => {
      setTimeout(() => removeNote(n.id), i * 50);
    });
  }

  function bringToFront(noteEl) {
    highestZ++;
    noteEl.style.zIndex = highestZ;
  }

  function clampPosition(x, y) {
    const rect = corkboard.getBoundingClientRect();
    const padding = 20;
    return {
      x: Math.max(padding, Math.min(x, rect.width - padding)),
      y: Math.max(padding, Math.min(y, rect.height - padding)),
    };
  }

  function onNoteMouseDown(e) {
    if (e.target.classList.contains('note-content') || e.target.classList.contains('delete-btn')) return;
    e.preventDefault();
    startDrag(this, e.clientX, e.clientY);
  }

  function onNoteTouchStart(e) {
    if (e.target.classList.contains('note-content') || e.target.classList.contains('delete-btn')) return;
    e.preventDefault();
    const touch = e.touches[0];
    startDrag(this, touch.clientX, touch.clientY);
  }

  function startDrag(noteEl, clientX, clientY) {
    const rect = noteEl.getBoundingClientRect();
    const boardRect = corkboard.getBoundingClientRect();
    bringToFront(noteEl);
    noteEl.classList.add('dragging');

    dragState = {
      noteEl,
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top,
      boardLeft: boardRect.left,
      boardTop: boardRect.top,
    };
  }

  function onMouseMove(e) {
    if (!dragState) return;
    e.preventDefault();
    moveDrag(e.clientX, e.clientY);
  }

  function onTouchMove(e) {
    if (!dragState) return;
    e.preventDefault();
    const touch = e.touches[0];
    moveDrag(touch.clientX, touch.clientY);
  }

  function moveDrag(clientX, clientY) {
    const { noteEl, offsetX, offsetY, boardLeft, boardTop } = dragState;
    const x = clientX - boardLeft - offsetX;
    const y = clientY - boardTop - offsetY;
    const clamped = clampPosition(x, y);
    noteEl.style.left = clamped.x + 'px';
    noteEl.style.top = clamped.y + 'px';
  }

  function endDrag() {
    if (!dragState) return;
    dragState.noteEl.classList.remove('dragging');
    dragState = null;
    saveNotes();
  }

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', endDrag);
  document.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('touchend', endDrag);

  colorSwatches.forEach((swatch) => {
    swatch.addEventListener('click', function () {
      colorSwatches.forEach((s) => s.classList.remove('active'));
      swatch.classList.add('active');
      selectedColor = swatch.dataset.color;
    });
  });

  addNoteBtn.addEventListener('click', function () {
    const boardRect = corkboard.getBoundingClientRect();
    const margin = 40;
    const x = margin + Math.random() * (boardRect.width - 280);
    const y = margin + Math.random() * (boardRect.height - 260);
    createNote(x, y, selectedColor, '', null, true);
  });

  clearAllBtn.addEventListener('click', clearAll);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (document.activeElement.contentEditable === 'true' || document.activeElement.tagName === 'INPUT') return;
      addNoteBtn.click();
    }
  });

  loadNotes();

  if (notes.length === 0) {
    createNote(80, 60, '#fdfd96', 'Welcome to your corkboard!\n\nClick "Add Note" or press N to create a new note.', -2, false);
    createNote(350, 120, '#ff9aa2', 'Drag notes around to rearrange them.', 1.5, false);
    createNote(600, 80, '#b5ead7', 'Click the X to remove a note.', 3, false);
    createNote(250, 340, '#a2d2ff', 'Pick a color before adding a note to change its color.', -1, false);
  }
})();
