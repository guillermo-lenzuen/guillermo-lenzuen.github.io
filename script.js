// ==========================================================
// CONFIGURACIÓN DEL FORMULARIO DE CONTACTO
// 1. Entrá a https://web3forms.com, escribí guillelencan@gmail.com y pedí tu Access Key.
// 2. Te llega por mail: pegala acá abajo, entre las comillas.
// Mientras diga PEGAR_ACCESS_KEY_ACA, el formulario abre el programa de correo como respaldo.
// (Esta clave puede ser pública: solo sirve para enviarte mensajes a vos.)
const WEB3FORMS_ACCESS_KEY = 'a3cf54d0-ae6d-4816-ad65-2b6d52196c75';
const EMAIL_CONTACTO = 'guillelencan@gmail.com';
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {

  // Animación de entrada: los bloques con .revelar aparecen al entrar en pantalla
  const elementos = document.querySelectorAll('.revelar');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach(el => el.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entradas) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observer.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.1 });
    elementos.forEach(el => observer.observe(el));
  }

  // Foto del hero: grande al entrar, se achica al bajar los primeros 140 px
  const presentacion = document.querySelector('.presentacion');
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (presentacion && !sinMovimiento) {
    const RECORRIDO = 140;
    let pendiente = false;
    const actualizar = () => {
      const progreso = Math.min(Math.max(window.scrollY / RECORRIDO, 0), 1);
      presentacion.style.setProperty('--encoger', progreso.toFixed(3));
      pendiente = false;
    };
    window.addEventListener('scroll', () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(actualizar);
      }
    }, { passive: true });
    actualizar();
  }

  // ---------- Idioma ESP / ENG ----------
  // Los textos en inglés viven en atributos data-en (contenido) y data-en-alt / data-en-aria-label.
  const ATRIBUTOS = ['alt', 'aria-label', 'placeholder', 'src'];
  const aplicarIdioma = (idioma) => {
    document.querySelectorAll('[data-en]').forEach(el => {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = idioma === 'en' ? el.dataset.en : el.dataset.es;
    });
    ATRIBUTOS.forEach(attr => {
      document.querySelectorAll(`[data-en-${attr}]`).forEach(el => {
        const original = `data-es-${attr}`;
        if (!el.hasAttribute(original)) el.setAttribute(original, el.getAttribute(attr));
        el.setAttribute(attr, idioma === 'en' ? el.getAttribute(`data-en-${attr}`) : el.getAttribute(original));
      });
    });
    const desc = document.querySelector('meta[name="description"]');
    if (desc && desc.dataset.enContent) {
      if (desc.dataset.esContent === undefined) desc.dataset.esContent = desc.content;
      desc.content = idioma === 'en' ? desc.dataset.enContent : desc.dataset.esContent;
    }
    document.documentElement.lang = idioma;
    try { localStorage.setItem('idioma', idioma); } catch (e) { /* sin almacenamiento: se usa solo en esta visita */ }
  };

  let idiomaInicial = 'es';
  try {
    const guardado = localStorage.getItem('idioma');
    if (guardado === 'es' || guardado === 'en') idiomaInicial = guardado;
    else if ((navigator.language || '').toLowerCase().startsWith('en')) idiomaInicial = 'en';
  } catch (e) { /* sin almacenamiento */ }
  if (idiomaInicial === 'en') aplicarIdioma('en');

  const botonIdioma = document.querySelector('.idioma');
  if (botonIdioma) {
    botonIdioma.addEventListener('click', () => {
      aplicarIdioma(document.documentElement.lang === 'en' ? 'es' : 'en');
    });
  }

  // ---------- Resplandor que sigue al mouse ----------
  const resplandor = document.querySelector('.resplandor');
  const punteroFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (resplandor && punteroFino) {
    let x = window.innerWidth / 2, y = window.innerHeight / 2, rx = x, ry = y, corriendo = false;
    const mover = () => {
      // sin movimiento reducido: sigue con suavidad; con movimiento reducido: salta directo
      const suavidad = sinMovimiento ? 1 : 0.12;
      rx += (x - rx) * suavidad;
      ry += (y - ry) * suavidad;
      resplandor.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      if (Math.abs(x - rx) > 0.5 || Math.abs(y - ry) > 0.5) requestAnimationFrame(mover);
      else corriendo = false;
    };
    window.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      resplandor.classList.add('activo');
      if (!corriendo) { corriendo = true; requestAnimationFrame(mover); }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => resplandor.classList.remove('activo'));
  }

  // ---------- Sliders de las cards ----------
  // Con mouse: las imágenes pasan solo mientras el cursor está sobre la card.
  // En pantallas táctiles: pasan solas, más lento, mientras la card está a la vista.
  const PRIMER_PASO = 600, INTERVALO_HOVER = 1800, INTERVALO_TACTIL = 3200;
  document.querySelectorAll('.slider').forEach(slider => {
    const pista = slider.querySelector('.slider-pista');
    const fotos = pista.querySelectorAll('img');
    if (fotos.length < 2 || sinMovimiento) return;

    const puntos = document.createElement('div');
    puntos.className = 'slider-puntos';
    puntos.setAttribute('aria-hidden', 'true');
    fotos.forEach(() => puntos.appendChild(document.createElement('i')));
    slider.appendChild(puntos);

    let indice = 0, temporizador = null, arranque = null;
    const mostrar = (i) => {
      indice = i;
      pista.style.transform = `translateX(-${i * 100}%)`;
      puntos.querySelectorAll('i').forEach((p, n) => p.classList.toggle('activo', n === i));
    };
    const precargar = () => fotos.forEach(f => { f.loading = 'eager'; });
    const avanzar = () => mostrar((indice + 1) % fotos.length);
    const iniciar = (intervalo, primero) => {
      precargar();
      detener(false);
      arranque = setTimeout(() => { avanzar(); temporizador = setInterval(avanzar, intervalo); }, primero);
    };
    const detener = (volver) => {
      clearTimeout(arranque); clearInterval(temporizador);
      if (volver) mostrar(0);
    };
    mostrar(0);

    const card = slider.closest('a') || slider;
    if (punteroFino) {
      card.addEventListener('pointerenter', () => iniciar(INTERVALO_HOVER, PRIMER_PASO));
      card.addEventListener('pointerleave', () => detener(true));
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { slider.classList.add('auto'); iniciar(INTERVALO_TACTIL, INTERVALO_TACTIL); }
        else { slider.classList.remove('auto'); detener(false); }
      }, { threshold: 0.6 }).observe(slider);
    }
  });

  // ---------- Formulario de contacto (en la home; el modal es opcional) ----------
  const modal = document.getElementById('modal-contacto');
  const form = document.getElementById('form-contacto');
  if (form) {
    const estado = document.getElementById('contacto-estado');
    const enviar = document.getElementById('contacto-enviar');
    const en = () => document.documentElement.lang === 'en';
    const textos = {
      enviando: ['Enviando…', 'Sending…'],
      ok: ['¡Gracias! Tu mensaje me llegó. Te respondo pronto.', 'Thanks! Your message arrived. I\'ll get back to you soon.'],
      faltan: ['Completá tu nombre, un email válido y el mensaje.', 'Please add your name, a valid email and a message.'],
      error: ['No se pudo enviar. Probá de nuevo o escribime a ', 'It couldn\'t be sent. Try again or email me at '],
      correo: ['Se abrió tu programa de correo con el mensaje listo para enviar.', 'Your email app opened with the message ready to send.'],
    };
    const t = (k) => textos[k][en() ? 1 : 0];
    const mostrarEstado = (html, tipo) => { estado.innerHTML = html; estado.className = 'modal-estado' + (tipo ? ' ' + tipo : ''); };

    const abrir = (e) => {
      e.preventDefault();
      mostrarEstado('', '');
      modal.showModal();
      form.querySelector('input[name="name"]').focus();
    };
    if (modal && typeof modal.showModal === 'function') {
      document.querySelectorAll('[data-abrir-contacto]').forEach(b => b.addEventListener('click', abrir));
      modal.querySelectorAll('[data-cerrar-contacto]').forEach(b => b.addEventListener('click', () => modal.close()));
      // cerrar al hacer clic fuera del recuadro
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const campos = ['name', 'email', 'message'].map(n => form.elements[n]);
      let valido = true;
      campos.forEach(c => { const ok = c.checkValidity() && c.value.trim() !== ''; c.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) valido = false; });
      if (!valido) { mostrarEstado(t('faltan'), 'error'); campos.find(c => c.getAttribute('aria-invalid') === 'true').focus(); return; }
      if (form.elements.botcheck.checked) return; // bot

      const datos = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        message: form.elements.message.value.trim(),
        asunto: form.elements.asunto.value.trim(),
      };
      const asunto = datos.asunto || (en() ? 'Message from your portfolio' : 'Mensaje desde tu portfolio');

      // Sin clave configurada: respaldo con el programa de correo del visitante
      if (WEB3FORMS_ACCESS_KEY === 'PEGAR_ACCESS_KEY_ACA') {
        const cuerpo = `${datos.message}\n\n— ${datos.name} (${datos.email})`;
        window.location.href = `mailto:${EMAIL_CONTACTO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
        mostrarEstado(t('correo'), 'ok');
        return;
      }

      enviar.disabled = true;
      const textoBoton = enviar.innerHTML;
      enviar.textContent = t('enviando');
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `Portfolio · ${asunto}`,
            from_name: datos.name,
            name: datos.name,
            email: datos.email,
            message: datos.message,
            botcheck: false,
          }),
        });
        const res = await r.json();
        if (!res.success) throw new Error(res.message);
        form.reset();
        mostrarEstado(t('ok'), 'ok');
      } catch (err) {
        mostrarEstado(`${t('error')}<a href="mailto:${EMAIL_CONTACTO}">${EMAIL_CONTACTO}</a>.`, 'error');
      } finally {
        enviar.disabled = false;
        enviar.innerHTML = textoBoton;
      }
    });
  }
});
