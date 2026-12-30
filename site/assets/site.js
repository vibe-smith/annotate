/* Annotate website: fills in links from config.js and runs the donation amount buttons. */
(function () {
  'use strict';
  var cfg = window.ANNOTATE_SITE || {};
  var repo = (cfg.github || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
  var configured = repo && repo.indexOf('YOUR-') === -1;
  var links = {
    github: 'https://github.com/' + repo,
    releases: 'https://github.com/' + repo + '/releases',
    latest: 'https://github.com/' + repo + '/releases/latest',
    download: 'https://github.com/' + repo + '/releases/latest/download/' + encodeURIComponent(cfg.windowsInstaller || 'Annotate-Setup.exe'),
    portable: 'https://github.com/' + repo + '/releases/latest/download/' + encodeURIComponent(cfg.windowsZip || 'Annotate-Windows.zip')
  };

  // links marked data-link="github|releases|latest|download"
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var href = links[a.getAttribute('data-link')];
    if (href) a.setAttribute('href', href);
  });
  // text marked data-text="version|windowsZip|windowsZipSize"
  document.querySelectorAll('[data-text]').forEach(function (el) {
    var v = cfg[el.getAttribute('data-text')];
    if (v) el.textContent = v;
  });

  // donation amount buttons
  function donateHref(amount) {
    var base = (cfg.paypal || '').trim();
    if (!base || !amount) return base || '#';
    if (/paypal\.me\//i.test(base)) return base.replace(/\/+$/, '') + '/' + amount;
    try {
      // a PayPal Donate link: set the amount, keep everything else in the link as it is
      var u = new URL(base);
      u.searchParams.set('amount', String(amount));
      if (!u.searchParams.has('currency_code')) u.searchParams.set('currency_code', 'USD');
      return u.toString();
    } catch (e) {
      return base + (base.indexOf('?') === -1 ? '?' : '&') + 'amount=' + amount;
    }
  }
  document.querySelectorAll('[data-donate]').forEach(function (box) {
    var buttons = box.querySelectorAll('.amounts button');
    var link = box.querySelector('[data-donate-link]');
    var label = box.querySelector('[data-donate-label]');
    function pick(amount) {
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-amount')) === amount)); });
      link.setAttribute('href', donateHref(amount));
      label.textContent = amount ? 'Donate $' + amount + ' with PayPal' : 'Donate with PayPal';
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { pick(Number(b.getAttribute('data-amount'))); });
    });
    var start = box.querySelector('.amounts button[aria-pressed="true"]');
    pick(start ? Number(start.getAttribute('data-amount')) : 0);
  });

  // download page: start the download automatically
  if (document.body.hasAttribute('data-autodownload') && configured) {
    setTimeout(function () { window.location.href = links.download; }, 800);
  }
  if (!configured) {
    console.warn('Annotate site: set your GitHub repository in config.js so the download links work.');
  }
})();
