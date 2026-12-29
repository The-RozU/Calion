(() => {
  const auth = window.CalionAuth;
  const byId = id => document.getElementById(id);
  const panel = byId('community');
  const list = byId('community-list');
  const form = byId('community-form');
  const status = byId('community-status');
  const send = form.querySelector('button');
  let owner, sequence = 0;

  async function rpc(name, data, user) {
    const token = await auth.getAccessToken();
    if (!token || auth.getUser()?.id !== user) throw Error();
    const response = await fetch(auth.base + '/rest/v1/rpc/calion_' + name, {
      method:'POST', cache:'no-store',
      headers:{apikey:auth.key, Authorization:'Bearer ' + token, 'Content-Type':'application/json'},
      body:JSON.stringify(data)
    });
    if (!response.ok) throw Error();
    return response.json();
  }

  function open(report) {
    owner = auth.getUser()?.id;
    if (!owner) return;
    byId('calion-account-dialog').close();
    byId('community-title').textContent = report ? 'Zgłoś błąd' : 'Pozostali gracze';
    form.hidden = !report;
    list.hidden = report;
    list.replaceChildren();
    status.textContent = '';
    send.disabled = false;
    panel.showModal();
    ++sequence;
    if (report) {
      const route = location.hash.split(/[?&]/)[0];
      let page = 'Strona główna';
      if (route.startsWith('#/') && route.length > 2) {
        try { page = decodeURIComponent(route); } catch { page = route; }
      }
      form.elements.page.value = page.slice(0,300);
      form.elements.description.focus();
    } else load(sequence);
  }

  async function load(request) {
    status.textContent = 'Wczytywanie listy…';
    try {
      const rows = await rpc('member_cards', {}, owner);
      if (request !== sequence) return;
      status.textContent = rows.length ? '' : 'Nie ma jeszcze innych graczy.';
      const date = value => value ? new Date(value).toLocaleDateString('pl-PL') : 'Nigdy';
      for (const row of rows) {
        const card = document.createElement('li');
        const name = document.createElement('strong');
        name.textContent = row.nickname;
        card.append(name);
        const names = row.character_ids.map(id =>
          window.CalionBook?.characterTitle?.(id) ||
          id.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
        );
        const assigned = names.length
          ? 'Przypisane postacie (' + names.length + '): ' + names.join(', ')
          : 'Brak przypisanych postaci';
        for (const line of ['Konto od ' + date(row.created_at), assigned,
          'Ostatnie logowanie: ' + (row.last_login ? new Date(row.last_login).toLocaleString('pl-PL',{dateStyle:'short',timeStyle:'short'}) : 'Nigdy')]) {
          const field = document.createElement('div');
          field.textContent = line;
          card.append(field);
        }
        list.append(card);
      }
    } catch {
      if (request === sequence) status.textContent = 'Nie udało się pobrać listy. Otwórz ją ponownie.';
    }
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (send.disabled) return;
    const request = sequence;
    const p_page = form.elements.page.value.trim();
    const p_description = form.elements.description.value.trim();
    if (!p_page || !p_description) {
      status.textContent = 'Uzupełnij stronę i opis błędu.';
      return;
    }
    send.disabled = true;
    status.textContent = 'Wysyłanie…';
    try {
      const ok = await rpc('report', {p_page,p_description}, owner);
      if (request !== sequence) return;
      if (ok) {
        form.reset();
        form.hidden = true;
        status.textContent = 'Dziękujemy! Zgłoszenie zostało zapisane.';
      } else status.textContent = 'Limit zgłoszeń wyczerpany. Spróbuj ponownie za 10 minut.';
    } catch {
      if (request === sequence) status.textContent = 'Nie udało się potwierdzić wysyłki. Sprawdź połączenie i spróbuj ponownie.';
    } finally {
      if (request === sequence) send.disabled = false;
    }
  };
  byId('community-members').onclick = () => open(false);
  byId('community-report').onclick = () => open(true);
  byId('community-close').onclick = () => panel.close();
  panel.onclose = () => {
    ++sequence;
    list.replaceChildren();
    form.reset();
    status.textContent = '';
  };
  window.addEventListener('calion:authchange', () => {
    if (panel.open && auth.getUser()?.id !== owner) panel.close();
  });
})();