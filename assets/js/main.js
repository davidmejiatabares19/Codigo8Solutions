document.querySelector('#year').textContent = new Date().getFullYear();

const f = document.querySelector('#form'),
  s = document.querySelector('#status'),
  b = document.querySelector('#send'),
  demoBtn = document.querySelector('#demo'),
  svc = document.querySelector('#service'),
  msg = document.querySelector('#message');

let requestType = 'cotizacion';
let autoMessage = '';

const SEND_LABEL = 'Solicitar cotización';

function showStatus(text, kind) {
  s.textContent = text;
  s.className = 'alert alert-' + kind + ' mt-1 mb-0';
}

f.onsubmit = async e => {
  e.preventDefault();
  if (!f.checkValidity()) {
    f.classList.add('was-validated');
    return;
  }
  const v = n => f.elements[n].value;
  const tipo = requestType === 'demostracion' ? 'Solicitud de demostración' : 'Solicitud de cotización';
  const k = (window.CODIGO8_EMAIL_CONFIG?.WEB3FORMS_ACCESS_KEY || '').trim();

  if (!k) {
    showStatus('El envío automático aún no está configurado. Se abrirá tu aplicación de correo.', 'warning');
    const body = encodeURIComponent(`Tipo: ${tipo}
Nombre: ${v('name')}
Empresa: ${v('company')}
Correo: ${v('email')}
Teléfono: ${v('phone')}
Servicio: ${v('service')}
Mensaje: ${v('message')}`);
    location.href = `mailto:davidmejiatabares@gmail.com?subject=Contacto%20Código8&body=${body}`;
    return;
  }

  document.querySelector('#key').value = k;
  b.disabled = true;
  demoBtn.disabled = true;
  b.textContent = 'Enviando...';
  try {
    const d = new FormData(f);
    d.set('request_type', tipo);
    d.set('subject', `${tipo} desde codigo8solutions.com`);
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: d });
    const j = await r.json();
    if (!j.success) throw 0;
    showStatus('Mensaje enviado correctamente. Te contactaremos pronto.', 'success');
    f.reset();
    f.classList.remove('was-validated');
    autoMessage = '';
  } catch {
    showStatus('No fue posible enviar. Usa WhatsApp.', 'danger');
  } finally {
    b.disabled = false;
    demoBtn.disabled = false;
    b.textContent = SEND_LABEL;
    requestType = 'cotizacion';
  }
};

b.addEventListener('click', () => { requestType = 'cotizacion'; });
demoBtn.addEventListener('click', () => {
  requestType = 'demostracion';
  if (!svc.value) svc.value = 'LOGISAAS - Software de logística y entregas';
  if (!msg.value) { autoMessage = 'Quiero agendar una demostración.'; msg.value = autoMessage; }
  f.requestSubmit();
});

// CTAs con data-service: preseleccionan servicio y mensaje en el formulario
const pm = document.querySelector('#logisaasModal');
document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', e => {
  svc.value = a.dataset.service;
  const text = a.dataset.message || `Me interesa recibir información sobre: ${a.dataset.service}.`;
  if (!msg.value || msg.value === autoMessage) { msg.value = text; autoMessage = text; }
  if (pm.contains(a)) {
    e.preventDefault();
    pm.addEventListener('hidden.bs.modal', () => document.querySelector('#contacto').scrollIntoView({ behavior: 'smooth' }), { once: true });
    bootstrap.Modal.getOrCreateInstance(pm).hide();
  }
}));

pm.addEventListener('hide.bs.modal', () => pm.querySelector('video').pause());
pm.addEventListener('show.bs.modal', () => {
  bootstrap.Dropdown.getInstance(document.querySelector('.navbar .dropdown-toggle'))?.hide();
  bootstrap.Collapse.getInstance(document.querySelector('#menu'))?.hide();
});
if (location.hash === '#logisaas') bootstrap.Modal.getOrCreateInstance(pm).show();

// Cierra el menú móvil al elegir una sección
document.querySelectorAll('#menu a.nav-link:not(.dropdown-toggle), #menu a.nav-cta, #menu .mega-foot').forEach(a => a.addEventListener('click', () => {
  const m = document.querySelector('#menu');
  if (m.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(m).hide();
}));

// Animaciones sutiles de entrada (respetan prefers-reduced-motion)
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => io.observe(el));
} else {
  items.forEach(el => el.classList.add('in'));
}
