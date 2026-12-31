/* DryCo Disaster Recovery — interactions */
(function () {
  // icons
  function icons(){ if (window.lucide) lucide.createIcons(); }
  icons();

  // sticky header shadow
  var header = document.getElementById('header');
  var onScroll = function () {
    if (window.scrollY > 8) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // mobile drawer
  var drawer = document.getElementById('drawer');
  var burger = document.getElementById('hamburger');
  function openDrawer(){ drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeDrawer(){ drawer.classList.remove('open'); document.body.style.overflow = ''; }
  if (burger && drawer) burger.addEventListener('click', openDrawer);
  if (drawer) drawer.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', closeDrawer);
  });

  // FAQ accordion
  document.querySelectorAll('.qa').forEach(function (qa) {
    var btn = qa.querySelector('button');
    var ans = qa.querySelector('.ans');
    btn.addEventListener('click', function () {
      var isOpen = qa.classList.contains('open');
      document.querySelectorAll('.qa').forEach(function (other) {
        other.classList.remove('open');
        other.querySelector('.ans').style.maxHeight = null;
      });
      if (!isOpen) {
        qa.classList.add('open');
        ans.style.maxHeight = ans.scrollHeight + 'px';
      }
    });
  });

  // before/after compare sliders (vertical swipes still scroll the page)
  document.querySelectorAll('.compare').forEach(function (compare) {
    var after = compare.querySelector('.after');
    var handle = compare.querySelector('.handle');
    var dragging = false;
    function setPos(clientX) {
      var rect = compare.getBoundingClientRect();
      var pct = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
      after.style.clipPath = 'inset(0 0 0 ' + pct + '%)';
      handle.style.left = pct + '%';
    }
    compare.addEventListener('pointerdown', function (e) {
      dragging = true;
      compare.setPointerCapture(e.pointerId);
      setPos(e.clientX);
    });
    compare.addEventListener('pointermove', function (e) { if (dragging) setPos(e.clientX); });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      compare.addEventListener(t, function () { dragging = false; });
    });
  });

  // lead form: FormSubmit emails each request to the business inbox
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/erick@drycousa.com';
  var sending = false;
  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('#name');
      var phone = form.querySelector('#phone');
      var ok = true;
      [name, phone].forEach(function (f) {
        if (!f.value.trim()) { f.style.borderColor = 'var(--alert)'; ok = false; }
        else { f.style.borderColor = ''; }
      });
      if (!ok || sending) return;

      var data = {
        _subject: 'New request from drycousa.com: ' + name.value.trim(),
        _template: 'table',
        _captcha: 'false',
        Page: location.href.split(/[?#]/)[0]
      };
      form.querySelectorAll('input[name],select[name],textarea[name]').forEach(function (f) {
        if (f.name === '_honey') { data._honey = f.value; return; }
        var label = form.querySelector('label[for="' + f.id + '"]');
        data[label ? label.textContent.trim() : f.name] = f.value.trim() || '(left blank)';
      });

      var btn = form.querySelector('button[type="submit"]');
      var btnHtml = btn.innerHTML;
      var error = document.getElementById('formError');
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 20000);
      sending = true;
      btn.disabled = true;
      btn.textContent = 'Sending…';
      error.hidden = true;

      // Only say "received" when the service confirms it; otherwise send people to the phone.
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        signal: ctrl.signal
      }).then(function (r) {
        return r.json().then(function (j) {
          if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || 'HTTP ' + r.status);
        });
      }).then(function () {
        form.style.display = 'none';
        document.getElementById('formSuccess').classList.add('show');
      }).catch(function (err) {
        console.error('Request form not sent:', err);
        error.hidden = false;
      }).then(function () {
        clearTimeout(timer);
        sending = false;
        btn.disabled = false;
        btn.innerHTML = btnHtml;
      });
    });
    ['#name', '#phone'].forEach(function (sel) {
      var f = form.querySelector(sel);
      f.addEventListener('input', function () { f.style.borderColor = ''; });
    });
  }

  // reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // smooth-close drawer on hash nav handled by data-close; re-run icons after lucide load
  window.addEventListener('load', icons);
})();
