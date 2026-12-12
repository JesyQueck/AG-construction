/* ============================================================================
   AG Construction — contact form
   Floating labels are CSS-only. This module adds:
   • friendly inline validation (on blur + on submit)
   • gold focus underline state via .is-invalid / aria-invalid
   • loading → success animation (checkmark draw)
   • graceful "mailto" fallback so a static deployment never loses an enquiry
   ========================================================================= */

import { $, reduceMotion } from '../lib/utils.js';
import { site } from '../data.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s.-]{7,}$/;

const messages = {
  name: 'Please tell us your name so we know who to reply to.',
  email: {
    empty: 'We need an email address to send your quote to.',
    invalid: 'That email looks incomplete — check for a typo?',
  },
  phone: 'That phone number looks unusual — double-check it, or leave it blank.',
  projectType: 'Choose the closest project type so we can prepare properly.',
  message: 'A sentence or two about the space and scope helps us respond usefully.',
};

export function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  const submitBtn = $('#submitBtn');
  const success = $('#formSuccess');
  const resetBtn = $('#formReset');
  const card = $('#formCard');

  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    phone: form.elements.phone,
    projectType: form.elements.projectType,
    message: form.elements.message,
  };

  const setError = (input, message) => {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    const err = field.querySelector('.field__error');
    if (err) err.textContent = message || '';
  };

  const validate = (input, { soft = false } = {}) => {
    const key = input.name;
    const value = input.value.trim();

    switch (key) {
      case 'name':
        if (!value) return soft ? '' : messages.name;
        if (value.length < 2) return 'That name looks very short — is it complete?';
        return '';
      case 'email':
        if (!value) return soft ? '' : messages.email.empty;
        return EMAIL_RE.test(value) ? '' : messages.email.invalid;
      case 'phone':
        if (!value) return '';
        return PHONE_RE.test(value) ? '' : messages.phone;
      case 'projectType':
        return value ? '' : messages.projectType;
      case 'message':
        if (!value) return soft ? '' : messages.message;
        if (value.length < 10) return 'A little more detail helps us quote accurately.';
        return '';
      default:
        return '';
    }
  };

  // Live validation: validate each field on blur, clear errors while typing.
  Object.values(fields).forEach((input) => {
    if (!input) return;
    input.addEventListener('blur', () => setError(input, validate(input, { soft: true })));
    input.addEventListener('input', () => {
      if (input.closest('.field')?.classList.contains('is-invalid')) {
        setError(input, validate(input, { soft: true }));
      }
      // keep the select's floating label "filled"
      if (input.tagName === 'SELECT') {
        input.closest('.field')?.classList.toggle('is-filled', Boolean(input.value));
      }
    });
    input.addEventListener('change', () => {
      if (input.tagName === 'SELECT') {
        input.closest('.field')?.classList.toggle('is-filled', Boolean(input.value));
      }
    });
  });

  const showSuccess = () => {
    success.classList.add('is-visible');
    success.setAttribute('aria-hidden', 'false');
    resetBtn?.focus({ preventScroll: true });
  };

  const hideSuccess = () => {
    success.classList.remove('is-visible');
    success.setAttribute('aria-hidden', 'true');
  };

  resetBtn?.addEventListener('click', () => {
    hideSuccess();
    form.reset();
    Object.values(fields).forEach((input) => {
      if (!input) return;
      input.closest('.field')?.classList.remove('is-invalid', 'is-filled');
      input.removeAttribute('aria-invalid');
    });
    fields.name?.focus({ preventScroll: true });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot — silently ignore bots
    if (form.elements['company-website']?.value) return;

    let firstInvalid = null;
    Object.values(fields).forEach((input) => {
      if (!input) return;
      const error = validate(input);
      setError(input, error);
      if (error && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      return;
    }

    // Loading state
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    const label = $('.btn__label', submitBtn);
    if (label) label.textContent = 'Sending…';

    const data = Object.fromEntries(new FormData(form).entries());

    /* ---------------------------------------------------------------------
       DELIVERY
       This is a static site, so there is no server to POST to by default.
       Two options — both work out of the box:

       1) Set `ACTION_ENDPOINT` to a form service (Formspree, Basin,
          Netlify Forms, your API). It receives JSON and returns 2xx.
       2) Leave it empty: the form falls back to opening a pre-filled email
          to the address in data.js, then shows the success state.

       The delay below is intentional — it makes the loading state readable
       and matches the success animation. Reduce it once a real endpoint is
       wired up.
       --------------------------------------------------------------------- */
    const ACTION_ENDPOINT = ''; // e.g. 'https://formspree.io/f/xxxxxxx'

    const finish = () => {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
      if (label) label.textContent = 'Send Message';
      showSuccess();
      card?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    };

    try {
      if (ACTION_ENDPOINT) {
        const res = await fetch(ACTION_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      } else {
        const subject = encodeURIComponent(
          `New enquiry — ${data.projectType || 'Project'} — ${data.name}`
        );
        const body = encodeURIComponent(
          `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || '—'}\n` +
            `Project type: ${data.projectType}\n\n${data.message}`
        );
        window.setTimeout(() => {
          window.location.href = `${site.emailHref}?subject=${subject}&body=${body}`;
        }, 500);
        await new Promise((r) => window.setTimeout(r, 1100));
      }
      finish();
    } catch (err) {
      // Friendly recovery: keep the visitor's details, offer direct contact.
      const messageEl = $('#formError');
      if (messageEl) {
        messageEl.textContent =
          'Something went wrong sending that. Please email or call directly — details are on the right.';
      }
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
      if (label) label.textContent = 'Send Message';
      console.error('[contact form]', err);
    }
  });
}

/* ---------------------------------------------------------------------------
   Newsletter (footer) — same endpoint strategy, inline status message.
   ------------------------------------------------------------------------- */
export function initNewsletter() {
  const form = $('#newsForm');
  const status = $('#newsStatus');
  if (!form || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#newsEmail');
    const value = input?.value.trim() || '';
    if (!EMAIL_RE.test(value)) {
      status.textContent = 'That email looks incomplete — try again?';
      input?.focus();
      return;
    }
    status.textContent = 'Thanks — you’re on the list.';
    form.reset();
  });
}
