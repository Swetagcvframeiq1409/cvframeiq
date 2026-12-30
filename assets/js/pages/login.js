(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#login-form');
    const email = document.querySelector('#login-email');
    const password = document.querySelector('#login-password');
    const status = document.querySelector('[data-login-status]');

    if (!form || !email || !password || !status) return;

    const emailError = document.querySelector('#email-error');
    const passwordError = document.querySelector('#password-error');

    const clearError = (field, error) => {
      error.textContent = '';
      field.removeAttribute('aria-invalid');
    };

    const showError = (field, error, message) => {
      error.textContent = message;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    };

    form.addEventListener('input', (event) => {
      if (event.target === email) clearError(email, emailError);
      if (event.target === password) clearError(password, passwordError);
      status.textContent = '';
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearError(email, emailError);
      clearError(password, passwordError);
      status.textContent = '';

      if (!email.value.trim()) {
        showError(email, emailError, 'Enter your email address.');
        return;
      }
      if (!email.validity.valid) {
        showError(email, emailError, 'Enter a valid email address.');
        return;
      }
      if (!password.value) {
        showError(password, passwordError, 'Enter your password.');
        return;
      }
      if (password.value.length < 8) {
        showError(password, passwordError, 'Password must be at least 8 characters.');
        return;
      }

      status.textContent = 'Online sign in is not available yet. Contact us at official@cvframeiq.com.';
      password.value = '';
    });

    document.querySelector('[data-google-sign-in]')?.addEventListener('click', () => {
      status.textContent = 'Online sign in is not available yet. Contact us at official@cvframeiq.com.';
    });
  });
})();
