(function () {
  var forms = document.querySelectorAll('form[data-w3forms]');

  forms.forEach(function (form) {
    var wrapper = form.closest('.w-form') || form.parentElement;
    var successEl = wrapper && wrapper.querySelector('.w-form-done');
    var failEl = wrapper && wrapper.querySelector('.w-form-fail');
    var submitBtn = form.querySelector('input[type="submit"], button[type="submit"]');
    var defaultText = submitBtn ? (submitBtn.value || submitBtn.textContent) : '';
    var waitText = submitBtn ? submitBtn.getAttribute('data-wait') : '';

    function setBtn(text, disabled) {
      if (!submitBtn) return;
      submitBtn.disabled = !!disabled;
      if (submitBtn.tagName === 'INPUT') submitBtn.value = text;
      else submitBtn.textContent = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (failEl) failEl.style.display = 'none';
      if (waitText) setBtn(waitText, true);

      var payload = Object.fromEntries(new FormData(form));

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (res.ok && res.data && res.data.success) {
            form.style.display = 'none';
            if (successEl) successEl.style.display = 'block';
          } else {
            console.error('[forms] Submission failed', res);
            if (failEl) {
              var msg = res.data && res.data.message;
              if (msg) {
                var msgEl = failEl.querySelector('div') || failEl;
                msgEl.textContent = 'Oops! ' + msg;
              }
              failEl.style.display = 'block';
            }
            setBtn(defaultText, false);
          }
        })
        .catch(function (err) {
          console.error('[forms] Network error', err);
          if (failEl) failEl.style.display = 'block';
          setBtn(defaultText, false);
        });
    });
  });
})();
