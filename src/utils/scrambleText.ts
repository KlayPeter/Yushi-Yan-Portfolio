export function splitChars(el: HTMLElement): void {
  if (el.dataset.split === '1') return;
  const text = el.textContent ?? '';
  el.textContent = '';
  el.dataset.split = '1';
  Array.from(text).forEach((ch) => {
    const span = document.createElement('span');
    span.className = 'gp-ch';
    span.dataset.o = ch;
    span.textContent = ch;
    span.style.opacity = ch === ' ' ? '1' : '0';
    el.appendChild(span);
  });
}

export function scrambleChars(el: HTMLElement, staggerMs: number): void {
  splitChars(el);
  const token = String((Number(el.dataset.scrambleToken) || 0) + 1);
  el.dataset.scrambleToken = token;
  const chars = Array.from(el.querySelectorAll<HTMLElement>('.gp-ch')).filter(
    (c) => c.dataset.o !== ' '
  );

  chars.forEach((char, i) => {
    const original = char.dataset.o ?? '';
    const startAt = performance.now() + i * staggerMs;
    const settleAt = startAt + 220;

    const tick = (now: number) => {
      if (el.dataset.scrambleToken !== token) return;
      if (now < startAt) {
        requestAnimationFrame(tick);
        return;
      }
      char.style.opacity = '1';
      if (now < settleAt) {
        char.textContent = Math.random() < 0.5 ? '0' : '1';
        requestAnimationFrame(tick);
        return;
      }
      char.textContent = original;
    };
    requestAnimationFrame(tick);
  });
}

export function scrambleWords(el: HTMLElement, text: string, staggerMs: number): void {
  const token = String((Number(el.dataset.scrambleToken) || 0) + 1);
  el.dataset.scrambleToken = token;
  el.textContent = '';

  const chars: HTMLElement[] = [];
  text.split(' ').forEach((word, wIdx, arr) => {
    const wordSpan = document.createElement('span');
    wordSpan.style.display = 'inline-block';
    wordSpan.style.whiteSpace = 'nowrap';
    Array.from(word).forEach((ch) => {
      const span = document.createElement('span');
      span.className = 'gp-ch';
      span.dataset.o = ch;
      span.textContent = ch;
      span.style.opacity = '0';
      wordSpan.appendChild(span);
      chars.push(span);
    });
    el.appendChild(wordSpan);
    if (wIdx < arr.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
  });

  chars.forEach((char, i) => {
    const original = char.dataset.o ?? '';
    const startAt = performance.now() + i * staggerMs;
    const settleAt = startAt + 210;

    const tick = (now: number) => {
      if (el.dataset.scrambleToken !== token) return;
      if (now < startAt) {
        requestAnimationFrame(tick);
        return;
      }
      char.style.opacity = '1';
      if (now < settleAt) {
        char.textContent = Math.random() < 0.5 ? '0' : '1';
        requestAnimationFrame(tick);
        return;
      }
      char.textContent = original;
    };
    requestAnimationFrame(tick);
  });
}
