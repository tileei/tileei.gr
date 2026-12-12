/* Κάρτα διαγωνισμού στην αρχική (Πρωτοχρονιάτικο δώρο 2027).
   Ώρα Ελλάδας. Δοκιμή: ?dwrotime=2026-12-20T10:00 */
(function () {
  var el = document.getElementById('dwro_home');
  if (!el) return;
  function nowAthens() {
    var q = /[?&]dwrotime=([0-9T:-]+)/.exec(location.search);
    if (q) return q[1].replace('T', ' ').slice(0, 16);
    try {
      var f = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
      return f.format(new Date()).replace(',', '').slice(0, 16);
    } catch (e) { return new Date().toISOString().replace('T', ' ').slice(0, 16); }
  }
  var n = nowAthens(), msg = '';
  if (n < '2026-12-12 00:00' || n > '2027-01-07 23:59') return;
  if (n < '2026-12-13 19:00') msg = '⏳ Ξεκινά Κυριακή 13/12 στις 19:00 · έως Τετάρτη 06/01 στις 23:59';
  else if (n <= '2027-01-06 23:59') msg = '✅ Σε εξέλιξη · συμμετοχή έως Τετάρτη 06/01 στις 23:59';
  else msg = 'Η συμμετοχή έκλεισε · κλήρωση Πέμπτη 07/01';
  el.querySelector('.ih-when').textContent = msg;
  el.hidden = false;
  /* Από τη διαφήμιση (#su_home): η φόρμα πάνω-πάνω και οι κάρτες ολόκληρες πάνω από την οθόνη (όχι μισοκομμένες) */
  function fix() {
    if (location.hash !== '#su_home') return;
    var form = document.getElementById('su_home');
    if (!form) return;
    var top = form.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo(0, Math.max(0, top));
  }
  window.addEventListener('load', function () { setTimeout(fix, 150); });
})();
