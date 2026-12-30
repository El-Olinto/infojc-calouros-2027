/* INFOJC 2027.1 — Painel "Dê seu Feedback" (rodapé do portal e da página do jogo).
 * Fluxo híbrido: POST /api/feedback (banco + e-mail automático, se configurado)
 * ou "Abrir Rascunho no E-mail" (mailto pré-preenchido). */
(function () {
  'use strict';
  if (window.InfoJCFeedback) return;

  var TO = 'fabricioguilherme445@gmail.com';
  var MAX = 800;
  var TIPOS = ['Sugestão de Melhoria', 'Reportar Bug', 'Elogio / Ideia', 'Dúvida'];

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'class') n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function device() {
    var mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
    return mobile + ' ' + window.innerWidth + 'x' + window.innerHeight;
  }

  function pageContext() {
    var extra = {};
    try { if (typeof window.CronicasFeedbackContext === 'function') extra = window.CronicasFeedbackContext() || {}; } catch (_) {}
    return {
      pagina: location.pathname + (location.hash || ''),
      sala: extra.sala || '',
      dispositivo: device()
    };
  }

  function build(opts) {
    opts = opts || {};
    var uid = 'fb' + Math.random().toString(36).slice(2, 8);
    var root = el('div', { class: 'fb-panel' });
    var toggle = el('button', {
      type: 'button', class: 'fb-toggle', 'aria-expanded': 'false', 'aria-controls': uid + '-form'
    }, [el('span', { 'aria-hidden': 'true', text: '💬' }), el('span', { text: 'Dê seu Feedback' })]);

    var select = el('select', { id: uid + '-tipo', name: 'tipo' }, TIPOS.map(function (t) { return el('option', { value: t, text: t }); }));
    var autor = el('input', { id: uid + '-autor', name: 'autor', type: 'text', maxlength: '60', autocomplete: 'nickname', placeholder: 'Opcional' });
    var msg = el('textarea', { id: uid + '-msg', name: 'mensagem', maxlength: String(MAX), required: 'required', placeholder: 'Conte sua ideia, o bug que encontrou ou sua dúvida…' });
    var counter = el('span', { class: 'fb-counter', 'aria-live': 'off', text: '0/' + MAX });
    var status = el('div', { class: 'fb-status', role: 'status', 'aria-live': 'polite' });
    var context = el('div', { class: 'fb-context' });
    var send = el('button', { type: 'submit', class: 'fb-btn fb-btn-primary', text: 'Enviar Feedback' });
    var mail = el('button', { type: 'button', class: 'fb-btn fb-btn-secondary', text: 'Abrir Rascunho no E-mail' });

    var form = el('form', { id: uid + '-form', class: 'fb-form', hidden: 'hidden', novalidate: 'novalidate' }, [
      el('div', { class: 'fb-row' }, [el('label', { for: uid + '-tipo', text: 'TIPO' }), select]),
      el('div', { class: 'fb-row' }, [el('label', { for: uid + '-autor', text: 'SEU NOME OU APELIDO (OPCIONAL)' }), autor]),
      el('div', { class: 'fb-row' }, [el('label', { for: uid + '-msg', text: 'MENSAGEM (OBRIGATÓRIO)' }), msg, counter]),
      context,
      el('div', { class: 'fb-actions' }, [send, mail]),
      status
    ]);
    root.appendChild(toggle);
    root.appendChild(form);

    function setStatus(text, kind) {
      status.textContent = text || '';
      status.className = 'fb-status' + (kind ? ' is-' + kind : '');
    }

    function refreshContext() {
      var c = pageContext();
      context.textContent = 'Contexto automático: ' + c.pagina + (c.sala ? ' • ' + c.sala : '') + ' • ' + c.dispositivo;
      return c;
    }

    function setOpen(open) {
      form.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) { refreshContext(); setTimeout(function () { try { msg.focus({ preventScroll: true }); } catch (_) {} }, 30); }
    }
    toggle.addEventListener('click', function () { setOpen(form.hidden); });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !form.hidden) { e.stopPropagation(); setOpen(false); toggle.focus(); }
    });
    // Evita que atalhos do jogo capturem as teclas digitadas no painel
    ['keydown', 'keyup', 'keypress'].forEach(function (ev) {
      form.addEventListener(ev, function (e) { if (e.key !== 'Escape') e.stopPropagation(); });
    });

    msg.addEventListener('input', function () {
      counter.textContent = msg.value.length + '/' + MAX;
      counter.classList.toggle('is-near', msg.value.length > MAX - 80);
    });

    function validated() {
      var text = msg.value.trim();
      if (!text) {
        setStatus('Escreva uma mensagem antes de enviar.', 'err');
        msg.focus();
        return null;
      }
      return text.slice(0, MAX);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = validated();
      if (!text) return;
      var c = refreshContext();
      send.disabled = true;
      mail.disabled = true;
      send.textContent = 'Enviando…';
      setStatus('Enviando seu feedback…');
      var ctl = typeof AbortController === 'function' ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: ctl ? ctl.signal : undefined,
        body: JSON.stringify({
          tipo: select.value,
          autor: autor.value.trim(),
          mensagem: text,
          pagina_origem: c.pagina,
          capitulo_ou_sala: c.sala,
          dispositivo: c.dispositivo
        })
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
      }).then(function (res) {
        if (!res.ok) throw new Error((res.data && res.data.detail) || 'Falha ao enviar.');
        msg.value = '';
        counter.textContent = '0/' + MAX;
        var extra = res.data.email === 'sent' ? ' E-mail enviado à comissão.' : '';
        setStatus('✓ Obrigado! Feedback registrado.' + extra, 'ok');
      }).catch(function (err) {
        var m = err && err.name === 'AbortError' ? 'Demorou demais.' : (err && err.message) || 'Sem conexão.';
        setStatus('Não foi possível enviar (' + m + ') Use "Abrir Rascunho no E-mail".', 'err');
      }).then(function () {
        if (timer) clearTimeout(timer);
        send.disabled = false;
        mail.disabled = false;
        send.textContent = 'Enviar Feedback';
      });
    });

    mail.addEventListener('click', function () {
      var text = validated();
      if (!text) return;
      var c = refreshContext();
      var subject = '[INFOJC Feedback] ' + select.value + ' — ' + c.pagina;
      var body = text + '\n\n---\nTipo: ' + select.value +
        '\nAutor: ' + (autor.value.trim() || '(anônimo)') +
        '\nPágina: ' + c.pagina +
        (c.sala ? '\nCapítulo/Sala: ' + c.sala : '') +
        '\nDispositivo: ' + c.dispositivo + '\n';
      window.location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      setStatus('Rascunho aberto no seu app de e-mail — é só clicar em Enviar.', 'ok');
    });

    return root;
  }

  function mount() {
    if (document.querySelector('.fb-panel')) return;
    var slot = document.getElementById('game-feedback-slot');
    if (slot) { slot.appendChild(build({ compact: true })); return; }
    var footer = document.querySelector('footer.footer-bar') || document.querySelector('footer');
    if (!footer) {
      footer = el('footer', { class: 'footer-bar page-wrap' });
      document.body.appendChild(footer);
    }
    var wrap = el('div', { class: 'footer-feedback' });
    wrap.appendChild(build());
    footer.appendChild(wrap);
  }

  window.InfoJCFeedback = { mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
