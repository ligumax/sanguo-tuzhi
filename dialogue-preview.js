/* A literary preview. It has no message field, conversation state or service calls. */
window.SANGUO_DIALOGUE_PREVIEW = (() => {
  const esc = window.SANGUO_READING.esc;
  const seats = ['cao-cao', 'liu-bei', 'zhuge-liang', 'sun-quan', 'guan-yu'];
  const guests = () => window.SANGUO_DIALOGUE_PREVIEW_DATA;
  const find = (id) => guests().find((person) => person.id === id);
  const arrow =
    '<svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 8H24M17 1L24 8L17 15"/></svg>';
  const chevron =
    '<svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M1 1L6 6L11 1"/></svg>';
  const close =
    '<button class="night-close" aria-label="关闭" data-close><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 3L17 17M17 3L3 17"/></svg></button>';
  function portrait(id) {
    const seat = seats.indexOf(id);
    return seat >= 0
      ? `<span aria-hidden="true" class="night-portrait seat-${seat}"></span>`
      : `<img class="night-portrait" src="${esc(window.SANGUO_VISUALS.portraits[id])}" alt="" loading="lazy">`;
  }
  function page(id) {
    const person = find(id) || find('zhuge-liang');
    return `<section class="dialogue-preview" aria-labelledby="night-title" data-selected="${person.id}">
      <div class="night-stage">
        <div class="night-scene">
          <img class="night-painting" src="assets/images/illustrations/dialogue-night.webp" width="1942" height="809" fetchpriority="high" alt="想象中的夜宴，曹操、刘备、诸葛亮、孙权和关羽围灯而坐">
          <span class="night-flame" aria-hidden="true"></span>
        </div>
        <header class="night-heading">
          <h1 id="night-title">三国<span>夜话</span></h1>
          <p>今夜，你想与谁对坐？</p>
        </header>
        <div class="night-seats" role="group" aria-label="选择画中人物">
          ${seats.map((id) => `<button data-guest="${id}" aria-pressed="${id === person.id}"><span>${esc(find(id).name)}</span></button>`).join('')}
        </div>
      </div>
      <div class="night-desk">
        <div class="night-rule" aria-hidden="true"><i></i></div>
        <div class="night-controls">
          <div class="night-who">
            <button class="night-switch" aria-haspopup="dialog" aria-controls="night-guests">
              <span class="night-medallion"></span>
              <span class="night-name"></span>
              <span class="night-more">换人物 ${chevron}</span>
            </button>
            <label class="night-date"><select id="preview-period" aria-label="对话时期"></select>${chevron}</label>
          </div>
          <div class="night-suggestion" aria-live="polite" aria-atomic="true">
            <span>试着问他</span>
            <p></p>
          </div>
          <div class="night-action">
            <button class="night-primary" data-start-dialogue aria-haspopup="dialog" aria-controls="night-notice">开始对话 ${arrow}</button>
            <small>功能预览 · 敬请期待</small>
          </div>
        </div>
      </div>
      <dialog id="night-guests" class="night-dialog" aria-labelledby="night-picker-title">
        ${close}
        <h2 id="night-picker-title">邀谁入席？</h2>
        <div class="night-roster"></div>
      </dialog>
      <dialog id="night-notice" class="night-dialog" aria-labelledby="night-notice-title" aria-describedby="night-message">
        ${close}
        <div class="night-rule" aria-hidden="true"><i></i></div>
        <h2 id="night-notice-title">对话功能排期中，敬请期待</h2>
        <p id="night-message"></p>
        <div class="night-links">
          <button data-close autofocus>继续选人</button>
          <a class="night-primary"></a>
        </div>
      </dialog>
    </section>`;
  }
  function mount() {
    const root = document.querySelector('.dialogue-preview');
    const q = (s) => root.querySelector(s);
    const picker = q('#night-guests'),
      notice = q('#night-notice'),
      date = q('#preview-period');
    const query = new URLSearchParams(location.hash.split('?')[1]);
    let person = find(root.dataset.selected);
    function updatePeriod() {
      const period = person.periods[date.selectedIndex];
      q('.night-suggestion p').textContent = period.question;
      q('#night-message').textContent =
        `你选的是${period.year}年末的${person.name}。等待开席时，先读一读${person.name}的生平与故事吧。`;
      q('.night-links a').href = '#/person/' + person.id;
      q('.night-links a').innerHTML = `读${esc(person.name)} ${arrow}`;
    }
    function selectGuest(guest, year) {
      person = guest;
      root.dataset.selected = person.id;
      root
        .querySelectorAll('[data-guest]')
        .forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.guest === person.id)));
      q('.night-medallion').innerHTML = portrait(person.id);
      q('.night-name').innerHTML = `${esc(person.name)}<small>字${esc(person.zi)}</small>`;
      date.replaceChildren(
        ...person.periods.map((period) => new Option(`${period.year}年末 · ${period.label}`, period.year)),
      );
      if (person.periods.some((p) => p.year === year)) date.value = String(year);
      updatePeriod();
    }
    function saveSelection() {
      query.set('year', date.value);
      history.replaceState(history.state, '', `#/dialogue/${person.id}?${query}`);
    }
    selectGuest(person, Number(query.get('year')));
    date.onchange = () => {
      updatePeriod();
      saveSelection();
    };
    q('.night-switch').onclick = () => {
      q('.night-roster').innerHTML = guests()
        .map(
          (guest) => `
        <button data-invite="${guest.id}" aria-pressed="${person.id === guest.id}">
          ${portrait(guest.id)}<span>${esc(guest.name)}<small>字${esc(guest.zi)}</small></span>
        </button>`,
        )
        .join('');
      picker.showModal();
      q('[data-invite][aria-pressed="true"]').focus();
    };
    root.addEventListener('click', (event) => {
      const seat = event.target.closest('[data-guest],[data-invite]');
      if (seat) {
        const guest = find(seat.dataset.guest || seat.dataset.invite);
        if (guest !== person) {
          selectGuest(guest);
          saveSelection();
        }
        if (picker.open) picker.close();
      }
      if (event.target.closest('[data-close]')) event.target.closest('dialog').close();
    });
    q('[data-start-dialogue]').onclick = () => notice.showModal();
    for (const modal of [picker, notice])
      modal.addEventListener('click', (event) => {
        if (event.target !== modal) return;
        const rect = modal.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          modal.close();
      });
  }
  return { page, mount };
})();
