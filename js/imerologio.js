/* ΤΙ ΛΕΕΙ; ΠΕΤΑΜΕ! — «12 μέρες μιλίων» (13–24/12/2026). Κάθε μέρα (ώρα Ελλάδας) ανοίγει ένα πορτάκι.
 * Χωρίς δώρα, χωρίς λογαριασμό. Στοιχεία από data.js / επίσημες πηγές, έλεγχος 11/12/2026·
 * κάθε πορτάκι ξαναελέγχεται στον πρωινό έλεγχο την ημέρα που ανοίγει. */
(function () {
  'use strict';
  var DOORS = [
    { d: '2026-12-13', ic: '🎁', t: 'Διαγωνισμός #Petame2027', x: '2 AEGEAN Gift Cards, 30\u00a0€ και 20\u00a0€. Συμμετοχή κάτω από το ποστ μας σε Facebook και Instagram, από Κυριακή 13/12 στις 19:00 έως Τετάρτη 06/01.', a: 'Πώς συμμετέχεις', h: '#dwro' },
    { d: '2026-12-14', u: '2026-12-15', ic: '🏨', t: 'Booking.com: διπλά μίλια', x: '4 μίλια Miles+Bonus ανά € αντί για 2, έως Τρίτη 15/12. Μόνο μέσω του συνδέσμου της AEGEAN.', a: 'Δες την προσφορά', h: '#offers' },
    { d: '2026-12-15', ic: '💳', t: 'Πόντοι Alpha σε μίλια', x: '4 πόντοι Alpha Bonus γίνονται 2, 4 ή 5 μίλια, ανάλογα με την κάρτα Aegean Bonus Visa (χρεωστική, πιστωτική, Premium).', w: '💳 Πιστωτική: πλήρωνε όλο το ποσό κάθε μήνα.', a: 'Διάβασε τον οδηγό', h: '/odigoi/alpha-bonus-se-milia/' },
    { d: '2026-12-16', ic: '🚗', t: 'Hertz: 10 μίλια/€', x: 'Στην ημερήσια ενοικίαση αυτοκινήτου (Fly & Drive) μαζεύεις 10 μίλια για κάθε ευρώ.', a: 'Υπολόγισε τα μίλια', h: '#calc' },
    { d: '2026-12-17', ic: '👨‍👩‍👧', t: 'ForFamilies: μισά μίλια για τα παιδιά', x: 'Με το Together ForFamilies, τα παιδιά 2–11 ετών ταξιδεύουν με 50% λιγότερα μίλια εξαργύρωσης.', a: 'Η επίσημη σελίδα', h: 'https://en.aegeanair.com/milesandbonus/together/', ext: true },
    { d: '2026-12-18', u: '2026-12-27', ic: '⛽', t: 'bp: 8 BPme το λίτρο', x: 'Παρασκευή έως Κυριακή, σε αμόλυβδη 98 και 100, έως 27/12, με κάρτα BPme στα συμμετέχοντα πρατήρια. 1 BPme = 1 μίλι, με μετατροπή σε πακέτα από 2.000, έως 10.000 τον χρόνο.', a: 'Δες την προσφορά', h: '#offers' },
    { d: '2026-12-19', ic: '⚖️', t: 'Πόσο αξίζουν τα μίλιά σου;', x: 'Βάλε την τιμή του εισιτηρίου, τα μίλια και τους φόρους και δες πόσα € αξίζουν τα 1.000 μίλια.', a: 'Υπολόγισε την αξία', h: '#value' },
    { d: '2026-12-20', ic: '☕', t: 'Coffee Island: 2 μίλια/€', x: 'Ο καφές σου γίνεται μίλια: 2 μίλια για κάθε ευρώ στις online αγορές και στην εφαρμογή.', a: 'Υπολόγισε τα μίλια', h: '#calc' },
    { d: '2026-12-21', ic: '💶', t: 'Miles+Cash: μίλια + χρήματα', x: 'Δεν φτάνουν τα μίλια; Πληρώνεις ένα μέρος με μίλια και το υπόλοιπο με κάρτα. Χρειάζεσαι τουλάχιστον 1.000 μίλια.', a: 'Διάβασε τον οδηγό', h: '/odigoi/miles-cash/' },
    { d: '2026-12-22', ic: '🎓', t: 'genAIRation: 15% στον ναύλο', x: 'Είσαι 18–25 και μέλος του genAIRation; Έχεις 15% έκπτωση στον ναύλο (όχι στους φόρους), σε Economy Light, Flex και ComfortFlex.', a: 'Διάβασε τον οδηγό', h: '/odigoi/genairation/' },
    { d: '2026-12-23', ic: '🗺️', t: 'Παίξε «Πού πετάμε;»', x: 'Βρες 5 προορισμούς στον χάρτη, στην Ελλάδα και στην Ευρώπη. Νέοι κάθε μέρα.', a: 'Παίξε τώρα', h: '/paixnidi/' },
    { d: '2026-12-24', ic: '🎄', t: 'Καλά Χριστούγεννα!', x: 'Οι προσφορές μιλίων που ισχύουν τις γιορτές, σε μία σελίδα. Καλά ταξίδια!', a: 'Όλες οι προσφορές', h: '#offers' }
  ];
  var DAYS = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
  function today() {
    try { var q = new URLSearchParams(location.search).get('imerdate'); if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q; } catch (e) { /* συνέχεια */ }
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Athens', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var n = new Date(); return n.toISOString().slice(0, 10); }
  }
  function lbl(d) { var p = d.split('-'), dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); return DAYS[dt.getUTCDay()] + ' ' + p[2] + '/' + p[1]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ref(h) { return h.charAt(0) === '/' ? h + '?ref=imerologio' : h; }
  var T = today();
  var grid = document.getElementById('imer_grid'), lede = document.getElementById('imer_lede');
  if (grid) {
    var openN = 0;
    grid.innerHTML = DOORS.map(function (o, i) {
      var n = i + 13, open = o.d <= T, isT = o.d === T;
      if (open) openN++;
      if (!open) return '<li class="im-door im-locked"><span class="im-pic"><img src="/assets/imer/porta-kleisti.webp" width="480" height="640" alt="" loading="lazy" decoding="async"><span class="im-n">' + n + '</span><img class="im-logo" src="/assets/logo-neo.svg" alt="" width="60" height="60" loading="lazy"></span><span class="im-when">Ανοίγει ' + esc(lbl(o.d)) + '</span></li>';
      return '<li class="im-door im-open' + (isT ? ' im-today' : '') + '"' + (isT ? ' id="imer_today"' : '') + '>' +
        '<span class="im-pic"><img src="/assets/imer/porta-anoixti.webp?v=2" width="480" height="640" alt="" loading="lazy" decoding="async"><span class="im-n">' + n + '</span></span>' +
        '<div class="im-body">' + (isT ? '<span class="im-badge">Σήμερα</span>' : '') +
        '<h3><span aria-hidden="true">' + o.ic + '</span> ' + esc(o.t) + '</h3>' + (o.u && T > o.u ? '<p class="im-exp">⏳ Η προσφορά έληξε στις ' + o.u.slice(8) + '/' + o.u.slice(5, 7) + '.</p>' : '') + '<p>' + esc(o.x) + '</p>' + (o.w ? '<p class="im-warn">' + esc(o.w) + '</p>' : '') +
        '<a class="im-go" href="' + esc(ref(o.h)) + '"' + (o.ext ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + esc(o.a) + ' →</a></div></li>';
    }).join('');
    if (lede) lede.textContent = openN === 0 ? 'Ξεκινά την Κυριακή 13/12: κάθε μέρα ανοίγει ένα πορτάκι με ένα tip ή μια προσφορά για τα μίλιά σου.'
      : openN < 12 ? 'Κάθε μέρα, ως τις 24/12, ανοίγει ένα πορτάκι με ένα tip ή μια προσφορά για τα μίλιά σου. Ανοιχτά: ' + openN + ' από 12.'
      : 'Άνοιξαν και τα 12 πορτάκια. Καλά Χριστούγεννα και καλά ταξίδια!';
  }
  /* Μικρή κάρτα στην αρχική: 12/12–31/12 */
  var hb = document.getElementById('imer_home');
  if (hb) {
    var td = null; DOORS.forEach(function (o) { if (o.d === T) td = o; });
    if (T >= '2026-12-12' && T <= '2026-12-31') {
      hb.querySelector('.ih-sub').textContent = T < '2026-12-13' ? 'Ξεκινά αύριο: ένα πορτάκι κάθε μέρα, ως τις 24/12.' : td ? 'Σήμερα: ' + td.t : 'Άνοιξαν και τα 12 πορτάκια.';
      hb.hidden = false;
    }
  }
})();
