(async () => {
  const box = document.getElementById('adhesion');
  if (!box) return;
  const closed = 'Les inscriptions ouvriront prochainement.';
  const later = 'Les inscriptions sont momentanément indisponibles. Réessaie plus tard.';
  box.textContent = closed;
  if (document.querySelector('.strip')?.textContent.includes('Aperçu privé')) return;

  const endpoint = '/api/cercle';
  let policy;
  try {
    const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return;
    const config = await response.json();
    if (config.enabled !== true) return;
    policy = new URL(config.privacy);
    if (policy.protocol !== 'https:') return;
  } catch {
    return;
  }

  if (new URLSearchParams(location.search).get('cercle') === 'retour') {
    box.textContent = 'Merci d’avoir suivi le lien de confirmation. À très vite dans ta boîte mail !';
    return;
  }
  box.innerHTML = `
    <form method="post" action="/api/cercle">
      <label for="cercle-mail">Ton adresse e-mail</label>
      <input id="cercle-mail" name="email" type="email" required maxlength="254"
        autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="toi@exemple.fr">
      <label class="optin">
        <input type="checkbox" name="consent" required>
        <span>J’accepte de recevoir les nouveautés, les avant-premières et les offres de VELGA par e-mail.</span>
      </label>
      <small>Désinscription à tout moment. <a target="_blank" rel="noopener noreferrer">Confidentialité</a></small>
      <button class="main" type="submit">Rejoindre le cercle</button>
    </form>
    <div role="status" tabindex="-1"></div>`;
  box.querySelector('a').href = policy.href;
  const form = box.querySelector('form');
  const submit = form.querySelector('button');
  const status = box.querySelector('[role="status"]');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const data = new FormData(form);
    submit.disabled = true;
    form.elements.email.readOnly = true;
    form.elements.consent.disabled = true;
    status.textContent = 'Demande en cours…';
    try {
      const result = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: data.get('email').trim(), consent: data.has('consent') }),
        signal: AbortSignal.timeout(12000),
      });
      if (result.status === 202 && (await result.json()).pending === true) {
        form.reset();
        form.hidden = true;
        status.textContent = 'Encore une étape ! Ouvre l’e-mail de VELGA et clique sur le lien pour confirmer ton inscription.';
        status.focus();
      } else if (result.status === 429) {
        status.textContent = 'Trop de tentatives. Réessaie dans une minute.';
      } else if (result.status === 400) {
        status.textContent = 'Vérifie ton adresse e-mail et coche la case pour donner ton accord.';
      } else {
        status.textContent = later;
      }
    } catch {
      status.textContent = 'Envoi non confirmé. Vérifie ta boîte mail avant de réessayer.';
    } finally {
      submit.disabled = false;
      form.elements.email.readOnly = false;
      form.elements.consent.disabled = false;
    }
  });
})();
