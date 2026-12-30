(() => {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#getstarted-form');
    const name = document.querySelector('#signup-name');
    const email = document.querySelector('#signup-email');
    const password = document.querySelector('#signup-password');
    const confirmPassword = document.querySelector('#signup-confirm-password');
    const terms = document.querySelector('#signup-terms');
    const status = document.querySelector('[data-getstarted-status]');

    if (!form || !name || !email || !password || !confirmPassword || !terms || !status) return;

    const fields = [
      [name, document.querySelector('#signup-name-error')],
      [email, document.querySelector('#signup-email-error')],
      [password, document.querySelector('#signup-password-error')],
      [confirmPassword, document.querySelector('#signup-confirm-password-error')],
      [terms, document.querySelector('#signup-terms-error')]
    ];

    const submitButton = form.querySelector('[type="submit"]');
    const updateSubmitState = () => {
      submitButton.disabled = !terms.checked;
    };

    const clearError = (field, error) => {
      error.textContent = '';
      field.removeAttribute('aria-invalid');
    };

    const showError = (field, error, message) => {
      error.textContent = message;
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    };

    const bindPasswordToggle = (buttonSelector, input) => {
      const button = document.querySelector(buttonSelector);
      button?.addEventListener('click', () => {
        const showing = input.type === 'password';
        input.type = showing ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(showing));
        button.setAttribute('aria-label', showing ? 'Hide password' : 'Show password');
        button.querySelector('i')?.classList.toggle('bi-eye', !showing);
        button.querySelector('i')?.classList.toggle('bi-eye-slash', showing);
        input.focus();
      });
    };

    bindPasswordToggle('[data-password-toggle]', password);
    bindPasswordToggle('[data-confirm-password-toggle]', confirmPassword);

    fields.forEach(([field, error]) => {
      field.addEventListener('input', () => {
        clearError(field, error);
        status.textContent = '';
      });
      field.addEventListener('change', () => {
        clearError(field, error);
        status.textContent = '';
        updateSubmitState();
      });
    });

    terms.addEventListener('change', updateSubmitState);
    updateSubmitState();

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      fields.forEach(([field, error]) => clearError(field, error));
      status.textContent = '';

      if (!name.value.trim()) {
        showError(name, fields[0][1], 'Enter your full name.');
        return;
      }
      if (!email.value.trim()) {
        showError(email, fields[1][1], 'Enter your email address.');
        return;
      }
      if (!email.validity.valid) {
        showError(email, fields[1][1], 'Enter a valid email address.');
        return;
      }
      if (!password.value) {
        showError(password, fields[2][1], 'Enter a password.');
        return;
      }
      if (password.value.length < 8) {
        showError(password, fields[2][1], 'Password must be at least 8 characters.');
        return;
      }
      if (!confirmPassword.value) {
        showError(confirmPassword, fields[3][1], 'Confirm your password.');
        return;
      }
      if (password.value !== confirmPassword.value) {
        showError(confirmPassword, fields[3][1], 'Passwords do not match.');
        return;
      }
      if (!terms.checked) {
        showError(terms, fields[4][1], 'Accept the Terms of Service and Privacy Policy.');
        return;
      }

      status.textContent = 'Online sign up is not available yet. Contact us at official@cvframeiq.com.';
      password.value = '';
      confirmPassword.value = '';
    });

    document.querySelector('[data-google-sign-up]')?.addEventListener('click', () => {
      status.textContent = 'Online sign up is not available yet. Contact us at official@cvframeiq.com.';
    });
  });
})();
