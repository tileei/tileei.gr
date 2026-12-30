/* ΤΙ ΛΕΕΙ; ΠΕΤΑΜΕ! — Μοντέλο δεδομένων (schema v1)
 *
 * Οι τιμές καυσίμων ενημερώνονται αυτόματα από τον πρωινό έλεγχο (repo ti-leei-petame → GitHub Actions).
 * Κάθε κανόνας έχει: πηγή (sources[]), ημερομηνία ελέγχου (checked) και κατάσταση (status).
 *   status: 'confirmed'  = επιβεβαιωμένος από επίσημη πηγή, μπαίνει στα σύνολα
 *           'to_verify'  = προς έλεγχο, εμφανίζεται αλλά ΔΕΝ μπαίνει στα σύνολα
 *           'ended'      = έληξε / ανενεργός (μένει στο ιστορικό)
 *   check:  'reread'     = ξαναδιαβάστηκε η επίσημη σελίδα στις 22/10/2026
 *           'prior'      = καταγράφηκε σε προηγούμενο έλεγχο του project, δεν ξαναδιαβάστηκε
 *
 * Τρεις ξεχωριστές ροές, που δεν αθροίζονται αυτόματα:
 *   1. mb   : μίλια AEGEAN Miles+Bonus από συνεργάτη
 *   2. alpha: πόντοι Alpha Bank Bonus από κάρτα Aegean Bonus Visa (μετατρέπονται σε μίλια με όρια)
 *   3. ext  : πόντοι εξωτερικών προγραμμάτων (BPme, EKO Smile…) που μετατρέπονται σε πακέτα
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TLP_DATA = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const AE = 'https://en.aegeanair.com/milesandbonus/partners/';
  const ALPHA = 'https://www.alpha.gr/en/personal/cards/pistotikes-kartes/pistotiki-karta-aegean-bonus-visa-premium';

  const sources = {
    'ae-partners':   { t: 'AEGEAN Miles+Bonus – Συνεργάτες', url: AE, pub: 'AEGEAN' },
    'ae-airchina':   { t: 'Miles+Bonus – Air China: συγκέντρωση μιλίων ανά κατηγορία ναύλου (ισχύει από 12/10/2026)', url: 'https://en.aegeanair.com/milesandbonus/partners/airlines/air_china/', pub: 'AEGEAN' },
    'ae-aircanada':  { t: 'Miles+Bonus – Air Canada: συγκέντρωση μιλίων ανά κατηγορία ναύλου (ισχύει από 01/12/2026)', url: 'https://en.aegeanair.com/milesandbonus/partners/airlines/air_canada/', pub: 'AEGEAN' },
    'ae-asiana':     { t: 'AEGEAN – Η Asiana φεύγει από τη Star Alliance (ανακοίνωση 9/10/2026)', url: 'https://en.aegeanair.com/milesandbonus/news/2026/asiana_airlines_exit/', pub: 'AEGEAN' },
    'alpha-bonus-terms': { t: 'Alpha Bank – Όροι προγράμματος Bonus (PDF)', url: 'https://www.alpha.gr/-/media/AlphaGr/pdf-files/bonus/Bonus_TC_GR.pdf', pub: 'Alpha Bank' },
    'alpha-bp': { t: 'Alpha Bank Bonus – bp (μεγάλος συνεργάτης)', url: 'https://www.alpha.gr/en/retail/Bonus/MajorPartners/bp', pub: 'Alpha Bank' },
    'alpha-premium': { t: 'Alpha Bank – Aegean Bonus Visa Premium', url: ALPHA, pub: 'Alpha Bank' },
    'ae-hertz':      { t: 'Miles+Bonus – Hertz', url: AE + 'rent-a-car/hertz/', pub: 'AEGEAN' },
    'ae-attica':     { t: 'Miles+Bonus – attica', url: AE + 'shopping/attica-department-stores/', pub: 'AEGEAN' },
    'ae-bp':         { t: 'Miles+Bonus – bp', url: 'https://el.aegeanair.com/milesandbonus/partners/fuels/bp/', pub: 'AEGEAN' },
    'bp-terms':      { t: 'bp – Όροι BPme', url: 'https://www.bp.com/content/dam/bp/country-sites/el_gr/greece/retail/documents/BPme%20Terms%20and%20Conditions.pdf', pub: 'bp' },
    'bp-aegean-terms': { t: 'bp – Όροι συνεργασίας BPme με AEGEAN Miles+Bonus (PDF): ελάχιστο 2.000, έως 10.000 πόντοι/ημερολογιακό έτος (έλεγχος 11/12/2026)', url: 'https://www.bp.com/content/dam/bp/country-sites/el_gr/greece/retail/documents/bp%20x%20Aegean%20Miles+Bonus%20%20-%20Terms%20and%20Conditions.pdf', pub: 'bp' },
    'bp-aegean': { t: 'bp – Συνεργασία BPme με Aegean Miles+Bonus', url: 'https://www.bp.com/el_gr/greece/retail/bpme-loyalty-program/partnership-with-aegean-miles-plus-bonus.html', pub: 'bp' },
    'eko-aegean-terms': { t: 'EKO – Όροι EKO Smile με AEGEAN Miles+Bonus (PDF, ισχύει από 18/01/2024): ελάχιστο 2.000, έως 10.000 πόντοι/έτος (έλεγχος 11/12/2026)', url: 'https://www.eko.gr/wp-content/uploads/2026/03/EKO-Smile-Oroi-final_AEGEAN_15.01.24.pdf', pub: 'EKO' },
    'marriott-p2m': { t: 'Marriott Bonvoy – Points to Miles: 3.000–240.000 πόντοι/ημέρα, AEGEAN 3:1 (έλεγχος 11/12/2026)', url: 'https://www.marriott.com/loyalty/redeem/travel/points-to-miles.mi', pub: 'Marriott' },
    'ae-eko':        { t: 'Miles+Bonus – EKO', url: 'https://el.aegeanair.com/milesandbonus/partners/fuels/eko/', pub: 'AEGEAN' },
    'bp-promo-98-100-terms': { t: 'bp – Όροι προσφοράς «8 BPme πόντοι/λίτρο» (PDF, v4): 16/10/2026 – 10/01/2027', url: 'https://www.bp.com/content/dam/bp/country-sites/el_gr/greece/retail/documents/20261016-unleaded/Terms%20and%20Conditions%20(BPme%20October%20Promo)_v4.pdf', pub: 'bp' },
    'bp-diesel-promo-terms': { t: 'bp – Όροι «Προσφορά σε bp Diesel & bp Ultimate Diesel» (PDF, v3): 24/11/2026 – 07/01/2027', url: 'https://www.bp.com/content/dam/bp/country-sites/el_gr/greece/retail/documents/20261124-ultimate-diesel/Terms%20and%20Conditions%20(BPme%20Diesel%20Promo)_v3.pdf', pub: 'bp' },
    'bp-diesel-promo': { t: 'bp – Προσφορά κάθε Τρίτη & Πέμπτη σε bp Diesel & bp Ultimate Diesel', url: 'https://www.bp.com/el_gr/greece/retail/latest-offers/bp-diesel-ultimate-diesel.html', pub: 'bp' },
    'ae-xmas26': { t: 'Miles+Bonus – «Κάντε τα Χριστούγεννα ακόμα πιο ξεχωριστά με το Miles+Bonus!» (01/12/2026)', url: 'https://el.aegeanair.com/milesandbonus/news/2026/xmas26_partners_promo/', pub: 'AEGEAN' },
    'ae-boc-dec26': { t: 'Miles+Bonus – Aegean Mastercard Τράπεζας Κύπρου: +30% μίλια και κωδικός 30% (Δεκέμβριος 2026)', url: 'https://el.aegeanair.com/milesandbonus/news/2026/boc_gamification_dec/', pub: 'AEGEAN' },
    'ae-wolt-bf26': { t: 'Miles+Bonus – «This Black Friday, Enjoy More with x3 Award Miles from Wolt+!» (ανακοίνωση 27/11/2026· χωρίς ημερομηνίες)', url: 'https://en.aegeanair.com/milesandbonus/news/2026/wolt_black_friday26/', pub: 'AEGEAN' },
    'wolt-bf-email-26': { t: 'Wolt – email «Black Friday με 3πλάσια Miles+Bonus μίλια» (27/11/2026, στιγμιότυπο Νίκου· δεν βρέθηκε ακόμα σε σελίδα της AEGEAN)', url: 'https://en.aegeanair.com/milesandbonus/partners/lifestyle/wolt/', pub: 'Wolt' },
    'bp-promo-98-100': { t: 'bp – Προσφορά 8 πόντων BPme/λίτρο σε 98 & 100', url: 'https://www.bp.com/el_gr/greece/retail/latest-offers/super-unleaded-98-ultimate-unleaded-100.html', pub: 'bp' },
    'alpha-kotsovolos': { t: 'Alpha Bank Bonus – Κωτσόβολος (προσφορές)', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/kotsovolos', pub: 'Alpha Bank' },
    'alpha-ab': { t: 'Alpha Bank Bonus – AB Βασιλόπουλος', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/AB-Basilopoulos', pub: 'Alpha Bank' },
    'alpha-vodafone': { t: 'Alpha Bank Bonus – Vodafone', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/vodafone', pub: 'Alpha Bank' },
    'alpha-hondos': { t: 'Alpha Bank Bonus – Hondos Center', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/hondos-center', pub: 'Alpha Bank' },
    'alpha-generali': { t: 'Alpha Bank Bonus – Generali', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/generali-asfalistiki', pub: 'Alpha Bank' },
    'alpha-fysiko': { t: 'Alpha Bank Bonus – Φυσικό Αέριο', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/fysiko-aerio-elliniki-etaireia-energeias', pub: 'Alpha Bank' },
    'alpha-box': { t: 'Alpha Bank Bonus – BOX', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/box-delivery', pub: 'Alpha Bank' },
    'alpha-attica': { t: 'Alpha Bank Bonus – attica', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/attica', pub: 'Alpha Bank' },
    'alpha-fysiko-diplasioi': { t: 'Alpha Bank – Διπλάσιοι Bonus πόντοι στο Φυσικό Αέριο Ελληνική Εταιρεία Ενέργειας', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/diplasioi-bonus-pontoi-sto-fusiko-aerio-elliniki-etaireia-energeias', pub: 'Alpha Bank' },
    'ae-abv-online-25': { t: 'AEGEAN – Μετατροπή πόντων Bonus online: +25% επιπλέον μίλια (16–25/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/news/2026/abv_online_points_conversion_26/', pub: 'AEGEAN' },
    'alpha-samsung-kotsovolos': { t: 'Alpha Bank – Έως 100.000 Bonus πόντοι με τηλεόραση Samsung στον Κωτσόβολο', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/eos-ekato-xiliades-bonus-pontoi-me-samsung-ston-kotsovolo', pub: 'Alpha Bank' },
    'kotsovolos-cyber-26': { t: 'Κωτσόβολος – σελίδα Alpha Bonus: όροι Cyber Monday 1€=100 Bonus πόντοι, 29/11 21:00 – 30/11 12:00 (στιγμιότυπο 29/11/2026, 21:08)', url: 'https://www.kotsovolos.gr/pages/alpha-bonus', pub: 'Κωτσόβολος' },
    'alpha-toyotomi-20-dec26': { t: 'Alpha Bank – 1€=20 Bonus πόντοι με αγορά κλιματιστικού Toyotomi στον Κωτσόβολο, 07.12–13.12.2026 (έλεγχος 10/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/nea-tou-bonus/ena-euro-ison-eikosi-bonus-pontoi-me-agora-klimatistikou-toyotomi-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-samsung-phone-80-dec26': { t: 'Alpha Bank – 1€=80 Bonus πόντοι με αγορά Samsung smartphone στον Κωτσόβολο, 01.12–15.12.2026 (έλεγχος 02/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-ogdonta-bonus-pontoi-me-agora-samsung-smartphone-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-hp-laptop-100-dec26': { t: 'Alpha Bank – 1€=100 Bonus πόντοι με laptop HP στον Κωτσόβολο, 07.12–20.12.2026 (έλεγχος 08/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-ekato-bonus-pontoi-me-laptop-hp-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-bonus-app-kotsovolos-samsung-80': { t: 'Alpha Bonus app – Κωτσόβολος 1€ = 80 Bonus πόντοι με νέο Samsung smartphone, 01/12–15/12/2026 (στιγμιότυπο Νίκου 01/12/2026, 08:54)', url: 'https://alphab.gr/3VkQRHV', pub: 'Alpha Bank' },
    'ae-redeem20-dec26': { t: 'Miles+Bonus – 20% όφελος στην εξαργύρωση μιλίων για πτήσεις! (14/12/2026)', url: 'https://el.aegeanair.com/milesandbonus/news/2026/miles_redemption_dec26/', pub: 'AEGEAN' },
    'alpha-xiaomi-100-dec26': { t: 'Alpha Bank – 1€ = 100 Bonus πόντοι με αγορά Xiaomi smartphone στον Κωτσόβολο, 16.12–31.12.2026 (έλεγχος 17/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/nea-tou-bonus/ena-euro-ison-ekato-bonus-pontoi-me-agora-xiaomi-smartphone-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-lg-40-dec26': { t: 'Alpha Bank – 1€ = 40 Bonus πόντοι σε λευκές συσκευές LG στον Κωτσόβολο, 16.12–31.12.2026 (έλεγχος 17/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/nea-tou-bonus/ena-euro-ison-saranta-bonus-pontoi-se-leukes-suskeues-lg-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-kotsovolos-outlet-500': { t: 'Alpha Bank – 500 Bonus πόντοι με την πρώτη αγορά σας στο νέο κατάστημα Κωτσόβολος (Designer Outlet), 17.12.2026–16.01.2027 (έλεγχος 20/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/nea-tou-bonus/pentakosioi-bonus-pontoi-me-tin-proti-agora-sas-sto-neo-katastima-kotsovolos', pub: 'Alpha Bank' },
    'alpha-xmas-draws-dec26': { t: 'Alpha Bank – Τα Χριστούγεννα γεμίζουν εκπλήξεις και Bonus, 11.12–31.12.2026 (έλεγχος 14/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ta-xristougenna-gemizoun-ekplikseis-kai-bonus', pub: 'Alpha Bank' },
    'alpha-bp-heating-dec26': { t: 'Alpha Bank – Κερδίστε με αγορές bp πετρελαίου θέρμανσης: επιπλέον 10.000 Bonus πόντοι για αγορά από 500€, 01.12–14.12.2026 (έλεγχος 01/12/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/kerdiste-me-agores-bp-petrelaiou-thermansis', pub: 'Alpha Bank' },
    'alpha-bonus-app-bp-heating-10000': { t: 'Alpha Bonus app – bp πετρέλαιο θέρμανσης: επιπλέον 10.000 Bonus πόντοι, 01/12–14/12/2026 (στιγμιότυπο Νίκου 01/12/2026, 08:55)', url: 'https://alphab.gr/4kJ0Lh5', pub: 'Alpha Bank' },
    'alpha-kotsovolos-laptop-80': { t: 'Alpha Bank – 1€=80 Bonus πόντοι σε όλα τα laptop στον Κωτσόβολο (σελίδα alpha.gr και εφαρμογή Bonus, έλεγχος 26/11/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-ogdonta-bonus-pontoi-se-ola-ta-laptop-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-hondos-10': { t: 'Alpha Bank – 1€ ίσον 10 Bonus πόντοι με αγορές στα Hondos Center', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-deka-bonus-pontoi-me-agores-sta-hondos-center', pub: 'Alpha Bank' },
    'alpha-vodafone-bf': { t: 'Alpha Bank – 1€ ίσον 20 Bonus πόντοι με αγορές στη Vodafone', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-eikosi-bonus-pontoi-me-agores-sti-vodafone', pub: 'Alpha Bank' },
    'alpha-kotsovolos-40': { t: 'Alpha Bank – 1€ ίσον 40 Bonus πόντοι με αγορές στον Κωτσόβολο', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/ena-euro-ison-saranta-bonus-pontoi-me-agores-ston-kotsovolo', pub: 'Alpha Bank' },
    'alpha-lili-drogerie': { t: 'Alpha Bank – Η Lili Drogerie είναι στο Bonus', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/i-lili-drogerie-einai-sto-bonus', pub: 'Alpha Bank' },
    'alpha-news': { t: 'Alpha Bank – Νέα του Bonus', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news', pub: 'Alpha Bank' },
    'alpha-new-premium': { t: 'Alpha Bank – Νέα Aegean Bonus Visa Premium: 8.000 μίλια', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/bonus-pontoi-me-nea-xrusi-bonus-visa-i-aegean-bonus-visa-premium', pub: 'Alpha Bank' },
    'alpha-new-credit': { t: 'Alpha Bank – Νέα Aegean Bonus Visa: 5.000 μίλια', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/bonus-pontoi-me-nea-bonus-visa-i-aegean-bonus-visa', pub: 'Alpha Bank' },
    'alpha-intersport': { t: 'Alpha Bank – Διπλά Bonus στην INTERSPORT', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/kerdiste-dipla-me-bonus-stin-intersport', pub: 'Alpha Bank' },
    'alpha-bonus-app-kotsovolos-aeg': { t: 'Alpha Bonus app – Κωτσόβολος 1€ = 50 Bonus πόντοι με AEG και Electrolux (στιγμιότυπο 30/10/2026)', url: 'https://alphab.gr/4dyTH2e', pub: 'Alpha Bank' },
    'alpha-kotsovolos-jun26': { t: 'Alpha Bank – Κωτσόβολος 1€ = 100 πόντοι Bonus (Ιούν 2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/kotsovolos-weekendbomb-june26', pub: 'Alpha Bank' },
    'ae-eko-promo':  { t: 'Miles+Bonus – Προσφορά EKO Οκτ 2026', url: 'https://en.aegeanair.com/milesandbonus/news/2026/eko_promo_oct26/', pub: 'AEGEAN' },
    'ikea':          { t: 'IKEA Ελλάδας – Miles+Bonus', url: 'https://www.ikea.gr/en/ikea-partners-with-aegean-miles-bonus/', pub: 'IKEA' },
    'coffeeisland':  { t: 'Coffee Island – AEGEAN', url: 'https://www.coffeeisland.gr/en/pages/aegean', pub: 'Coffee Island' },
    'ae-marks':      { t: 'Miles+Bonus – Marks & Spencer', url: AE + 'shopping/marksandspencer/', pub: 'AEGEAN' },
    'ae-booking':    { t: 'Miles+Bonus – Booking.com', url: AE + 'accommodation/bookingcom/', pub: 'AEGEAN' },
    'ae-voyager':    { t: 'Miles+Bonus – Voyager', url: AE + 'shopping/voyager/', pub: 'AEGEAN' },
    'ae-dutyfree':   { t: 'Miles+Bonus – Hellenic Duty Free', url: AE + 'shopping/hellenic-duty-free-shops/', pub: 'AEGEAN' },
    'ae-samsonite':  { t: 'Miles+Bonus – Samsonite', url: AE + 'shopping/samsonite/', pub: 'AEGEAN' },
    'ae-mastiha':    { t: 'Miles+Bonus – Mastihashop', url: AE + 'shopping/mastihashop/', pub: 'AEGEAN' },
    'ae-ergon':      { t: 'Miles+Bonus – Ergon', url: AE + 'lifestyle/ergon-deli-restaurants/', pub: 'AEGEAN' },
    'ae-parking':    { t: 'Miles+Bonus – Στάθμευση Αεροδρομίου Αθηνών', url: AE + 'parking/aia/', pub: 'AEGEAN' },
    'ae-hellasdirect': { t: 'Miles+Bonus – Hellas Direct', url: AE + 'insurance-program/hellas-direct/', pub: 'AEGEAN' },
    'piraeus-mm':    { t: 'Τράπεζα Πειραιώς – Miles & More Visa', url: 'https://www.piraeusbank.gr/el/idiwtes/proionta-upiresies/kartes/pistwtikes/miles-and-more-visa', pub: 'Τράπεζα Πειραιώς' },
    'piraeus-mm-gold': { t: 'Τράπεζα Πειραιώς – Miles & More Visa Gold', url: 'https://www.piraeusbank.gr/el/idiwtes/proionta-upiresies/kartes/pistwtikes/miles-more-visa-gold', pub: 'Τράπεζα Πειραιώς' },
    'boc-terms': { t: 'Bank of Cyprus – Όροι Aegean Mastercard (PDF)', url: 'https://www.bankofcyprus.com/contentassets/76a50f07680242e691ea71d5a5e1a136/terms-aegean-scheme-en-final.pdf', pub: 'Bank of Cyprus' },
    'ae-boc':        { t: 'Miles+Bonus – Bank of Cyprus', url: AE + 'payment-cards/bank-of-cyprus/', pub: 'AEGEAN' },
    'alpha-credit':  { t: 'Alpha Bank – Aegean Bonus Visa (πιστωτική)', url: 'https://www.alpha.gr/en/personal/cards/pistotikes-kartes/pistotiki-karta-aegean-bonus-visa', pub: 'Alpha Bank' },
    'alpha-debit-gr': { t: 'Alpha Bank – Χρεωστική Aegean Bonus Visa (ελληνική σελίδα)', url: 'https://www.alpha.gr/el/idiotes/kartes/xreostikes-kartes/xreostiki-karta-aegean-bonus-visa', pub: 'Alpha Bank' },
    'alpha-debit':   { t: 'Alpha Bank – Aegean Bonus Visa Debit', url: 'https://www.alpha.gr/en/personal/cards/xreostikes-kartes/xreostiki-karta-aegean-bonus-visa', pub: 'Alpha Bank' },
    'alpha-major-aegean-el': { t: 'Alpha Bank – Μεγάλος συνεργάτης AEGEAN: εισιτήρια Bonus και κουπόνια με πόντους (έλεγχος 28/11/2026)', url: 'https://www.alpha.gr/el/idiotes/bonus/megaloi-sunergates/aegean', pub: 'Alpha Bank' },
    'alpha-half-may26': { t: 'Alpha Bank – «Το Bonus φέρνει το καλοκαίρι κοντά!»: εξαργύρωση με τους μισούς πόντους σε 14 συνεργάτες μαζί με AEGEAN, έως 31/05/2026 (έληξε)', url: 'https://www.alpha.gr/en/retail/bonus/bonus-news/bonus-summer-promo-may-26', pub: 'Alpha Bank' },
    'alpha-half-apr22': { t: 'Alpha Bank – Εξαργύρωση στην AEGEAN με τους μισούς Bonus πόντους, εισιτήρια εσωτερικού 1–15/4/2022 (έληξε)', url: 'https://www.alpha.gr/el/idiotes/Bonus/Bonus-News/aegean-prosfora-aprilios-2022', pub: 'Alpha Bank' },
    'alpha-half-dec26': { t: 'Alpha Bank – «Δώρα και παιχνίδια με τους μισούς Bonus πόντους», 01–15/12/2026 (9 καταστήματα, όχι AEGEAN)', url: 'https://www.alpha.gr/el/idiotes/bonus/bonus-news/dora-kai-paixnidia-me-tous-misous-bonus-pontous', pub: 'Alpha Bank' },
    'alpha-ecoupons': { t: 'Alpha Bank – Bonus e-Coupons: οι προσφορές «μισών πόντων» δεν ισχύουν για κουπόνια του Bonus app', url: 'https://www.alpha.gr/en/personal/bonus/bonus-ecoupons', pub: 'Alpha Bank' },
    'ae-abv':        { t: 'Miles+Bonus – Aegean Bonus Visa (αναλογίες μετατροπής ανά κάρτα)', url: AE + 'payment-cards/aegean-bonus-visa/', pub: 'AEGEAN' },
    'alpha-mp-aegean': { t: 'Alpha Bank – Μεγάλος συνεργάτης AEGEAN (αναλογίες μετατροπής)', url: 'https://www.alpha.gr/en/retail/bonus/MajorPartners/aegean', pub: 'Alpha Bank' },
    'ae-buy-miles': { t: 'Miles+Bonus – Αγορά μιλίων', url: 'https://en.aegeanair.com/milesandbonus/how-to-earn/purchase-award-miles/', pub: 'AEGEAN' },
    'ae-search-2026-10-23': { t: 'Αναζήτηση εξαργύρωσης στην εφαρμογή AEGEAN (στιγμιότυπα 23/10/2026)', url: 'https://el.aegeanair.com/', pub: 'AEGEAN' },
    'ae-united-award': { t: 'Miles+Bonus – Εξαργύρωση σε πτήσεις United Airlines', url: AE + 'airlines/united_airlines/', pub: 'AEGEAN' },
    'ae-aegean-award': { t: 'Miles+Bonus – Εξαργύρωση σε πτήσεις AEGEAN', url: AE + 'airlines/aegean/', pub: 'AEGEAN' },
    'ae-aegean-award-el': { t: 'Miles+Bonus – Εξαργύρωση σε πτήσεις AEGEAN (ελληνική σελίδα· πίνακας από 15.09.2020, έλεγχος 30/11/2026)', url: 'https://el.aegeanair.com/milesandbonus/partners/airlines/aegean/', pub: 'AEGEAN' },
    'ae-together': { t: 'AEGEAN – Together ForFamilies: 50% λιγότερα μίλια εξαργύρωσης για παιδιά 2–11 ετών, από 17.05.2023 (έλεγχος 30/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/together/', pub: 'AEGEAN' },
    'bp-heating-oil': { t: 'bp – Πετρέλαιο θέρμανσης: 0,5 BPme πόντοι/λίτρο (έως 1.000 λίτρα την περίοδο), 4 Bonus πόντοι/€ με κάρτα Bonus (έλεγχος 01/12/2026)', url: 'https://www.bp.com/el_gr/greece/retail/products-and-services/heating-oil.html', pub: 'bp' },
    'heating-avg-2911': { t: 'Μέση πανελλαδική τιμή πετρελαίου θέρμανσης 1,361 €/λτ, δελτίο Παρατηρητηρίου Τιμών 29/11/2026 (όπως το μεταφέρει το insider.gr· το δελτίο δεν διαβάστηκε απευθείας)', url: 'https://www.insider.gr/oikonomia/434866/kaysima-me-epidotisi-kai-fthinotero-petrelaio-thermansis-paradeigmata-kostoys', pub: 'insider.gr' },
    'ae-baggage': { t: 'AEGEAN – Αποσκευές: Light/Flex 0 βαλίτσες, Comfort Flex 1 × 23 kg (έλεγχος 28/11/2026)', url: 'https://en.aegeanair.com/travel-information/baggage/baggage-info', pub: 'AEGEAN' },
    'ae-overview':   { t: 'Miles+Bonus – Επισκόπηση προγράμματος', url: 'https://en.aegeanair.com/milesandbonus/', pub: 'AEGEAN' },
    'ae-enroll':     { t: 'Miles+Bonus – Εγγραφή μέλους', url: 'https://el.aegeanair.com/milesandbonus/member/enroll/', pub: 'AEGEAN' },
    'ae-miles':      { t: 'Miles+Bonus – Τα μίλια με μια ματιά', url: 'https://en.aegeanair.com/milesandbonus/about-the-program/miles/', pub: 'AEGEAN' },
    'ae-spend':      { t: 'Miles+Bonus – Πώς εξαργυρώνεις', url: 'https://en.aegeanair.com/milesandbonus/how-to-spend/', pub: 'AEGEAN' },
    'ae-silver':     { t: 'Miles+Bonus – Silver (όρια από 05/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/about-the-program/silver/', pub: 'AEGEAN' },
    'ae-gold':       { t: 'Miles+Bonus – Gold (όρια από 05/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/about-the-program/gold/', pub: 'AEGEAN' },
    'ae-platinum':   { t: 'Miles+Bonus – Platinum (από 05/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/about-the-program/platinum/', pub: 'AEGEAN' },
    'ae-tiers':      { t: 'Miles+Bonus – Βαθμίδες & Προνόμια (Blue, Silver, Gold, Platinum από 05/11/2026)', url: 'https://en.aegeanair.com/milesandbonus/about-the-program/', pub: 'AEGEAN' },
    'ae-abv-limits': { t: 'AEGEAN – Ετήσια όρια μετατροπής πόντων Bonus σε μίλια από 01/11/2026 (Premium 200.000 · πιστωτική 100.000 · χρεωστική 50.000, ανακοίνωση 30/09/2026)', url: 'https://en.aegeanair.com/milesandbonus/news/2026/abv_conversion_points/', pub: 'AEGEAN' },
    'ae-genairation':  { t: 'AEGEAN genAIRation – Επισκόπηση', url: 'https://el.aegeanair.com/genairation/', pub: 'AEGEAN' },
    'ae-genair-benefits': { t: 'AEGEAN genAIRation – Οφέλη', url: 'https://el.aegeanair.com/genairation/benefits/', pub: 'AEGEAN' },
    'ae-genair-15':   { t: 'genAIRation – 15% έκπτωση στις πτήσεις', url: 'https://el.aegeanair.com/genairation/15_discount/', pub: 'AEGEAN' },
    'ae-genair-coupons': { t: 'genAIRation – Τα κουπόνια μου', url: 'https://el.aegeanair.com/genairation/coupons/', pub: 'AEGEAN' },
    'ae-genair-wifi': { t: 'genAIRation – Wi-Fi στην πτήση', url: 'https://el.aegeanair.com/genairation/wifi_on_board/', pub: 'AEGEAN' },
    'ae-genair-fav':  { t: 'genAIRation – Αγαπημένος προορισμός', url: 'https://el.aegeanair.com/genairation/favourite-destination/', pub: 'AEGEAN' },
    'ae-terms':      { t: 'Miles+Bonus – Όροι προγράμματος', url: 'https://en.aegeanair.com/conditions-notices/milesbonus-terms-and-conditions/', pub: 'AEGEAN' },
    'fuelprices-daily': { t: 'Παρατηρητήριο Τιμών Υγρών Καυσίμων – Ημερήσιο δελτίο 23/12/2026', url: 'https://www.fuelprices.gr/files/deltia/IMERISIO_DELTIO_PANELLINIO_23_12_2026.pdf', pub: 'Υπουργείο Ανάπτυξης' },
    'eko-terms':     { t: 'EKO – Όροι EKO SMILE (16/03/2026)', url: 'https://www.eko.gr/wp-content/uploads/2026/03/Terms-and-Conditions-GR-2026.03.16.pdf', pub: 'EKO' },
    'eko-98-100-terms': { t: 'EKO – Όροι «8 Πόντοι Smile ανά λίτρο ΕΚΟ Premium 98 και ΕΚΟ Racing 100, κάθε Τρίτη, Τετάρτη και Πέμπτη» (PDF, Μαρούσι 13/10/2026· γράφει 13/10–30/11/2026)', url: 'https://ccmsapi.ekosmile.gr/ccms-api/v1/attachments/download/6ad5fca3f574ac7308f30e23?project=portal', pub: 'EKO' },
    'eko-app-98-100-dec26': { t: 'EKO App – «Κέρδος σε κάθε χιλιόμετρο!»: «Έως 31/12… 8 Smile πόντους ανά λίτρο» σε Racing 100 / Premium 98 (ανακοίνωση στην εφαρμογή, στιγμιότυπο 09/12/2026)', url: 'https://www.eko.gr/smile/', pub: 'EKO' },
    'eko-avio-terms': { t: 'EKO – Όροι «8 Πόντοι Smile ανά λίτρο Diesel Avio Double Filtered, κάθε Παρασκευή» (PDF, Μαρούσι 20/11/2026): 19/11–25/12/2026', url: 'https://www.eko.gr/wp-content/uploads/2026/12/TCs_PROMO_DIESEL_AVIO-5.pdf', pub: 'EKO' },
    'eko-news-dec26': { t: 'EKO – «Στην ΕΚΟ κάθε μέρα κερδίζεις» (Νέα eko.gr και email EKO 09/12/2026)', url: 'https://www.eko.gr/nea/', pub: 'EKO' },
    'eko-x2-monday': { t: 'EKO – «x2 πόντοι κάθε Δευτέρα» σε 95 EKONOMY & Diesel EKONOMY', url: 'https://www.eko.gr/x2-pontoi-kathe-deftera/', pub: 'EKO' },
    'eko-heating-terms': { t: 'EKO – Όροι προσφοράς πετρελαίου θέρμανσης ΕΚΟ 2026 (PDF): 0,5 Smile/λίτρο, 15/10/2026–30/04/2027', url: 'https://www.eko.gr/wp-content/uploads/2026/10/%CE%9F%CE%A1%CE%9F%CE%99-%CE%9A%CE%91%CE%99-%CE%A0%CE%A1%CE%9F%CE%A5%CE%A0%CE%9F%CE%98%CE%95%CE%A3%CE%95%CE%99%CE%A3-%CE%A0%CE%95%CE%A4%CE%A1%CE%95%CE%9B%CE%91%CE%99%CE%9F%CE%A5-%CE%98%CE%95%CE%A1%CE%9C%CE%91%CE%9D%CE%A3%CE%97%CE%A3-%CE%95%CE%9A%CE%9F-2026.pdf', pub: 'EKO' },
    'alpha-major':   { t: 'Alpha Bank Bonus – Μεγάλοι συνεργάτες (4 πόντοι/€)', url: 'https://www.alpha.gr/en/personal/bonus/MajorPartners', pub: 'Alpha Bank' },
    'alpha-partners': { t: 'Alpha Bank Bonus – Συνεργάτες (2 πόντοι/€)', url: 'https://www.alpha.gr/en/personal/bonus/partners', pub: 'Alpha Bank' },
    'ae-revolut':    { t: 'Miles+Bonus – Revolut', url: AE + 'payment-cards/revolut/', pub: 'AEGEAN' },
    'dimocracy-wolt': { t: 'Δημοσίευμα (δευτερογενής πηγή) – Wolt', url: 'https://www.dimocracy.gr/oikonomia/aegean-to-milesbonus-synergazetai-me-to-wolt-eos-8-mines-dorean-syndromi-kai-milia/', pub: 'dimocracy.gr' }
  };

  /* Γενικοί κανόνες Alpha Bonus (Όροι προγράμματος, κεφ. IV), ξαναδιαβάστηκαν 23/10/2026. */
  const alphaRules = {
    sources: ['alpha-bonus-terms'], status: 'confirmed', check: 'reread', checked: '2026-10-23',
    wholeEuros: true, minAmountExclusive: 1,           // IV.1 «για κάθε ακέραιη μονάδα ευρώ», IV.2 «αξίας άνω του ενός (1) ευρώ»
    monthlyCapPoints: 20000,                           // IV.9 ανά Κάρτα, «μπορεί να μεταβληθεί κατά την κρίση της Τράπεζας»
    expiryYears: 2,                                    // IV.7 (πόντοι έκδοσης κάρτας: 1 έτος)
    capNote: 'Οι όροι βάζουν μέγιστο 20.000 πόντους τον μήνα ανά κάρτα. Δεν λένε ρητά αν μετράνε και οι πόντοι προσφορών.'
  };

  const programs = {
    mb:    { id: 'mb',    name: 'AEGEAN Miles+Bonus', unit: 'μίλια' },
    alpha: { id: 'alpha', name: 'Alpha Bank Bonus',   unit: 'πόντοι Bonus' },
    bpme:  { id: 'bpme',  name: 'BPme',               unit: 'πόντοι BPme' },
    eko:   { id: 'eko',   name: 'EKO Smile',          unit: 'πόντοι Smile' },
    mm:    { id: 'mm',    name: 'Miles & More (όμιλος Lufthansa)', unit: 'μίλια Miles & More' }
  };

  /* Τράπεζες με κάρτες που μετατρέπουν πόντους σε μίλια. Προστίθεται νέα τράπεζα μόνο όταν υπάρχει επίσημος κανόνας. */
  const banks = [
    { id: 'alpha',   name: 'Alpha Bank' },
    { id: 'piraeus', name: 'Τράπεζα Πειραιώς' },
    { id: 'boc',     name: 'Τράπεζα Κύπρου (Κύπρος)' },
    { id: 'other',   name: 'Άλλη τράπεζα' }
  ];
  /* Έλεγχος 22/10/2026: η επίσημη λίστα καρτών Miles+Bonus έχει Alpha Bank, Bank of Cyprus και Revolut.
   * Η Revolut ΔΕΝ ισχύει για λογαριασμούς Ελλάδας και Κύπρου (πηγή ae-revolut), γι' αυτό δεν εμφανίζεται. */

  /* Κάρτες Aegean Bonus Visa. Μόνο η Premium ξαναδιαβάστηκε στην επίσημη σελίδα της Alpha. Κάθε κάρτα ανήκει σε τράπεζα (bank). */
  const cards = [
    {
      id: 'premium', bank: 'alpha', model: 'alpha', name: 'Aegean Bonus Visa Premium', status: 'confirmed', check: 'reread', checked: '2026-12-09',
      pointsPerEuro: { 4: 4, 2: 2, 1: 1 },
      convert: { points: 4, miles: 5, multipleOf: 4 },
      annualCapPoints: 200000, capPeriod: '1 Νοε – 31 Οκτ',
      notes: 'Οι πόντοι πρέπει να μετατραπούν εντός 12 μηνών από τη συγκέντρωση. Συνδρομή κύριας κάρτας 80 €/χρόνο (έως 2 πρόσθετες δωρεάν). Κουπόνια AEGEAN κάθε 12 μήνες (κύρια κάρτα): εισιτήριο 1+1 για συνοδό, έκπτωση 25 € για 1 πτήση, 2 βαλίτσες έως 23 kg, 2 Fast Track, 2 θέσεις Upfront. 8.000 μίλια καλωσορίσματος με την πρώτη ενεργοποίηση. 20 μίλια εξαργύρωσης = 1 μίλι αναβάθμισης (έλεγχος 28/11/2026).',
      sources: ['alpha-premium']
    },
    {
      id: 'credit', bank: 'alpha', model: 'alpha', name: 'Aegean Bonus Visa (πιστωτική)', status: 'confirmed', check: 'reread', checked: '2026-12-09',
      pointsPerEuro: { 4: 4, 2: 2, 1: 1 },
      convert: { points: 4, miles: 4, multipleOf: 4 },
      annualCapPoints: 100000, capPeriod: '1 Νοε – 31 Οκτ',
      notes: 'Οι πόντοι μετατρέπονται μόνο σε πολλαπλάσια των 4 και μόνο όσοι συγκεντρώθηκαν τους τελευταίους 12 μήνες. Συνδρομή κύριας κάρτας 40 €/χρόνο (έως 2 πρόσθετες δωρεάν). Κουπόνια AEGEAN κάθε 12 μήνες (κύρια κάρτα): έκπτωση 20 € για 1 πτήση, 2 βαλίτσες έως 23 kg (εσωτερικό), 2 Fast Track. 5.000 μίλια καλωσορίσματος με την πρώτη ενεργοποίηση (έλεγχος 28/11/2026).',
      sources: ['alpha-credit']
    },
    {
      id: 'debit', bank: 'alpha', model: 'alpha', name: 'Aegean Bonus Visa Debit', status: 'confirmed', check: 'reread', checked: '2026-12-30',
      pointsPerEuro: { 4: 4, 2: 2, 1: 0.5 },
      convert: { points: 4, miles: 2, multipleOf: 4 },
      annualCapPoints: 50000, capPeriod: '1/11/2026 – 31/10/2027',
      notes: 'Στις υπόλοιπες αγορές δίνει 1 πόντο ανά 2 €. Όσοι είχαν το παλιό όριο των 15.000 πόντων το κρατούν έως 31/10/2026. Συνδρομή 20 €/χρόνο, 0% προμήθεια σε ξένο νόμισμα. 3.000 μίλια καλωσορίσματος με την πρώτη ενεργοποίηση. Η σελίδα της Alpha δεν αναφέρει κουπόνια AEGEAN για τη χρεωστική (έλεγχος 28/11/2026).',
      sources: ['alpha-debit-gr', 'alpha-debit', 'alpha-mp-aegean', 'ae-abv']
    },
    /* model 'direct': η κάρτα δίνει απευθείας μίλια ανά € σε ένα πρόγραμμα (earn.program). */
    {
      id: 'piraeus-mm', bank: 'piraeus', model: 'direct', name: 'Miles & More Visa', status: 'confirmed', check: 'reread', checked: '2026-10-22',
      earn: { program: 'mm', perEuro: 1 },
      notes: '1 μίλι ανά 1€ αγορών · 1 μίλι ανά 10€ για πληρωμές προς το Δημόσιο · 3.000 μίλια καλωσορίσματος με την πρώτη αγορά · συνδρομή δωρεάν τον 1ο χρόνο, μετά 40€.',
      sources: ['piraeus-mm']
    },
    {
      id: 'piraeus-mm-gold', bank: 'piraeus', model: 'direct', name: 'Miles & More Visa Gold', status: 'confirmed', check: 'reread', checked: '2026-10-22',
      earn: { program: 'mm', perEuro: 1 },
      notes: '1 μίλι ανά 1€ αγορών · 1 μίλι ανά 10€ για πληρωμές προς το Δημόσιο · 5.000 μίλια καλωσορίσματος με την πρώτη αγορά · συνδρομή δωρεάν τον 1ο χρόνο, μετά 70€.',
      sources: ['piraeus-mm-gold']
    },
    {
      id: 'boc-aegean', bank: 'boc', model: 'direct', name: 'Aegean Mastercard', status: 'confirmed', check: 'reread', checked: '2026-10-22',
      earn: { program: 'mb', perEuro: 0.5, aegeanPerEuro: 3 }, annualCapMiles: 100000,
      notes: 'Από 08/10/2025: 1 μίλι ανά 2€ σε Κύπρο και εξωτερικό · 3 μίλια ανά 1€ σε αγορές στο δίκτυο της AEGEAN · 3.000 μίλια καλωσορίσματος · έως 100.000 μίλια τον χρόνο ανά λογαριασμό κάρτας · συνδρομή 5€/μήνα. Η τράπεζα ΔΕΝ έχει δικό της πρόγραμμα συνεργατών.',
      excl: 'Δεν δίνουν μίλια: αναλήψεις, καταθέσεις, πάγιες εντολές, τραπεζικές χρεώσεις, φόροι και πληρωμές Δημοσίου, λογαριασμοί κοινής ωφέλειας, τυχερά παιχνίδια, μεταφορές χρημάτων.',
      sources: ['ae-boc', 'boc-terms'], checked: '2026-10-23'
    },
    {
      id: 'boc-aegean-business', bank: 'boc', model: 'direct', name: 'Aegean Mastercard Business', status: 'confirmed', check: 'reread', checked: '2026-10-22',
      earn: { program: 'mb', perEuro: 1, aegeanPerEuro: 4 }, annualCapMiles: 100000,
      notes: 'Από 08/10/2025: 1 μίλι ανά 1€ σε Κύπρο και εξωτερικό · 4 μίλια ανά 1€ σε αγορές στο δίκτυο της AEGEAN · 4.000 μίλια καλωσορίσματος · έως 100.000 μίλια τον χρόνο ανά κάτοχο · συνδρομή 8€/μήνα. Η τράπεζα ΔΕΝ έχει δικό της πρόγραμμα συνεργατών.',
      excl: 'Δεν δίνουν μίλια: αναλήψεις, καταθέσεις, πάγιες εντολές, τραπεζικές χρεώσεις, φόροι και πληρωμές Δημοσίου, λογαριασμοί κοινής ωφέλειας, τυχερά παιχνίδια, μεταφορές χρημάτων.',
      sources: ['ae-boc', 'boc-terms'], checked: '2026-10-23'
    },
    /* model 'none': κάρτα χωρίς επιβεβαιωμένο κανόνα μιλίων. Μετρούν μόνο τα μίλια του συνεργάτη. */
    {
      id: 'other', bank: 'other', model: 'none', name: 'Κάρτα χωρίς πρόγραμμα μιλίων', status: 'confirmed', check: 'reread', checked: '2026-10-22',
      notes: 'Η κάρτα δεν δίνει μίλια σε αυτόν τον υπολογισμό.', sources: []
    }
  ];

  /* Αν οι ροές κάρτας και συνεργάτη αθροίζονται δεν έχει επιβεβαιωθεί από τους όρους. */
  const stacking = { status: 'to_verify', note: 'Δεν έχει επιβεβαιωθεί από επίσημο όρο ότι τα μίλια συνεργάτη και οι πόντοι κάρτας αθροίζονται σε κάθε συναλλαγή.' };

  /* Ροή 1: συνεργάτες Miles+Bonus. Όλες οι σελίδες ξαναδιαβάστηκαν στις 22/10/2026.
   * earn.type:
   *   per_eur    : μίλια ανά € (rate) — μπαίνει στον υπολογιστή με το ποσό
   *   per_night  : σταθερά μίλια ανά διανυκτέρευση (miles) — υπολογιστής με νύχτες
   *   per_stay   : μίλια ανά διαμονή με κλίμακα νυχτών (tiers) — υπολογιστής με νύχτες
   *   convert    : μετατροπή πόντων άλλου προγράμματος (βλ. conversions)
   *   per_action : σταθερά μίλια ανά ενέργεια (όχι ανά €)
   *   benefit    : μόνο εκπτώσεις/προνόμια, χωρίς μίλια
   * alphaTier: κατηγορία πόντων Alpha Bonus (4/2) όταν ο συνεργάτης είναι στη λίστα της Alpha· null = δεν βρέθηκε, μετρά το κατώτατο 1 πόντος/€. */
  const eur = (rate, unit = 'ευρώ') => ({ type: 'per_eur', rate, unit });
  const night = (miles) => ({ type: 'per_night', miles });
  const stay = (tiers) => ({ type: 'per_stay', tiers });
  const T3 = [{ min: 1, max: 2, miles: 500 }, { min: 3, max: 5, miles: 1000 }, { min: 7, max: null, miles: 1500 }];
  const T3_NOTE = 'Οι όροι λένε «πάνω από 6 νύχτες» για τα 1.500 μίλια· για ακριβώς 6 νύχτες δεν ορίζουν ποσό.';
  const P = (o) => {
    const r = Object.assign({ channels: '', cond: '', excl: '', redeem: '', place: '', region: 'Ελλάδα',
      /* Όσοι δεν είναι στη λίστα συνεργατών Bonus της Alpha (100 επιχειρήσεις, έλεγχος 22–23/10/2026) παίρνουν τον κανόνα «παντού αλλού»: 1 πόντος/€ (Debit: 1 ανά 2 €). */
      alphaTier: 1, alphaTierStatus: 'confirmed', alphaTierBasis: 'not-in-list', alphaTierChecked: '2026-10-23',
      status: 'confirmed', check: 'reread', checked: '2026-10-22' }, o);
    if (r.page) { sources['ae:' + r.id] = { t: 'Miles+Bonus – ' + r.name.split(' – ')[0], url: AE + r.page, pub: 'AEGEAN' }; }
    r.sources = (r.page ? ['ae:' + r.id] : []).concat(r.src || []);
    if (r.earn.type === 'per_eur') { r.rate = r.earn.rate; r.unit = r.earn.unit; }
    return r;
  };
  const A4 = { alphaTier: 4, alphaTierStatus: 'confirmed', alphaTierBasis: 'major' }, A2 = { alphaTier: 2, alphaTierStatus: 'confirmed', alphaTierBasis: 'partner' };

  const partners = [
    /* Ενοικίαση αυτοκινήτου */
    P({ id: 'hertz-fd', checked: '2026-12-14', redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια, μόνο στην Ελλάδα)', name: 'Hertz – ημερήσια ενοικίαση (Fly & Drive)', cat: 'Ενοικίαση αυτοκινήτου', earn: eur(10), page: 'rent-a-car/hertz/', src: ['alpha-major'], ...A4,
      channels: 'Δήλωση αριθμού μέλους κατά την κράτηση ή παραλαβή· στο hertz.com με τον κωδικό CDP της βαθμίδας.', cond: 'Ισχύει για κρατήσεις που ολοκληρώθηκαν από 19/01/2026.' }),
    P({ id: 'hertz-monthly', checked: '2026-12-14', redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια, μόνο στην Ελλάδα)', name: 'Hertz – FlexDrive / μηνιαία (30+ ημέρες)', cat: 'Ενοικίαση αυτοκινήτου', earn: eur(3), page: 'rent-a-car/hertz/', src: ['alpha-major'], ...A4, region: 'Ελλάδα, Κύπρος',
      channels: 'Δήλωση ταυτότητας στην έναρξη της ενοικίασης.', cond: 'Ελλάδα και Κύπρος· συγκέντρωση μόνο σε εγχώριους προορισμούς της AEGEAN.' }),
    P({ id: 'hertz-leasing', checked: '2026-12-14', name: 'Autohellas Hertz Leasing', cat: 'Ενοικίαση αυτοκινήτου', earn: eur(1.5, 'ευρώ (μηνιαίο μίσθωμα χωρίς ΦΠΑ)'), page: 'rent-a-car/hertz/', src: ['alpha-major'], ...A4,
      channels: 'Συμβόλαια με σήμανση Miles+Bonus.', cond: 'Μόνο νέες συμβάσεις από 18/05/2022· τα μίλια πιστώνονται μετά την πλήρη εξόφληση του μηνιαίου τιμολογίου.' }),

    /* Εμπορικά */
    P({ id: 'attica', checked: '2026-12-14', redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια, έως 50% της αξίας)', name: 'attica', cat: 'Εμπορικά', earn: eur(2), page: 'shopping/attica-department-stores/', src: ['alpha-major'], ...A4, alphaCond: 'Οι 4 πόντοι Alpha ισχύουν μόνο στα φυσικά καταστήματα attica (City Link, Golden Hall, Τσιμισκή, Mediterranean Cosmos).', alphaSrc: 'alpha-attica',
      channels: 'Επίδειξη αριθμού μέλους σε κάθε συναλλαγή στο κατάστημα ή εισαγωγή του στο atticadps.gr.' }),
    P({ id: 'attica-selections', checked: '2026-12-21', name: 'Attica Selections', cat: 'Εμπορικά', earn: eur(2), page: 'shopping/attica-selections/', place: 'Navarino Dunes, Sani Resort, Αεροδρόμιο Αθηνών',
      channels: 'Μόνο στα 3 καταστήματα, με επίδειξη αριθμού μέλους πριν τη συναλλαγή.', cond: 'Navarino Dunes και Sani λειτουργούν Μάρτιο–Οκτώβριο.',
      redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια, έως 50% της αξίας)' }),
    P({ id: 'ikea', checked: '2026-12-14', name: 'IKEA', cat: 'Εμπορικά', earn: eur(1), page: 'shopping/ikea/', src: ['ikea', 'alpha-partners'], ...A2,
      channels: 'Καταστήματα και e-shop της IKEA.', excl: 'Εξαιρούνται πληρωμές τιμολογίων, υπηρεσίες και τα self check-out των εστιατορίων IKEA.',
      redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια· έως την αξία της απόδειξης)' }),
    P({ id: 'marks', checked: '2026-12-14', name: 'Marks & Spencer', cat: 'Εμπορικά', earn: eur(3), page: 'shopping/marksandspencer/',
      channels: 'Καταστήματα στην Ελλάδα, με επίδειξη αριθμού μέλους πριν τη συναλλαγή.', redeem: '300 μίλια = 1€' }),
    P({ id: 'samsonite', checked: '2026-12-14', name: 'Samsonite', cat: 'Εμπορικά', earn: eur(5), page: 'shopping/samsonite/', place: 'Αθήνα, Θεσσαλονίκη, Πειραιάς, Λάρισα',
      channels: 'Συμμετέχοντα καταστήματα στην Ελλάδα, με επίδειξη αριθμού μέλους πριν τη συναλλαγή.', redeem: '300 μίλια = 1€' }),
    P({ id: 'dutyfree', checked: '2026-12-21', name: 'Hellenic Duty Free Shops', cat: 'Εμπορικά', earn: eur(2), page: 'shopping/hellenic-duty-free-shops/',
      channels: 'Στο ταμείο με κάρτα μέλους ή κάρτα επιβίβασης· και Reserve & Collect (shopdutyfree.com) έως 6 ώρες πριν την αναχώρηση.',
      cond: 'Τα μίλια μετρούν μόνο ως award μίλια.', redeem: '300 μίλια = 1€' }),
    P({ id: 'mastiha', checked: '2026-12-21', name: 'Mastihashop', cat: 'Εμπορικά', earn: eur(10), page: 'shopping/mastihashop/', place: 'Αθήνα, Κηφισιά, Θεσσαλονίκη, Χίος',
      channels: 'Καταστήματα, με επίδειξη κάρτας πριν τη συναλλαγή.', excl: 'Εξαιρούνται πακέτα και προσφορές.', redeem: '200 μίλια = 1€ · 20% έκπτωση με την κάρτα' }),
    P({ id: 'voyager', checked: '2026-12-21', name: 'Voyager-shop', cat: 'Εμπορικά', earn: eur(5), page: 'shopping/voyager/', place: 'e-shop και κατάστημα Αργυρούπολης',
      channels: 'Στο e-shop με αριθμό μέλους και κωδικό· στο κατάστημα με την κάρτα.', redeem: '200 μίλια = 1€' }),
    P({ id: 'yellowkorner', checked: '2026-12-21', name: 'YellowKorner', cat: 'Εμπορικά', earn: eur(5), page: 'shopping/yellow-korner/', place: 'Αθήνα (Αγ. Ειρήνης, Golden Hall)',
      channels: 'Μόνο φυσικά καταστήματα, με την κάρτα.', redeem: '200 μίλια = 1€' }),
    P({ id: 'fiorissimo', checked: '2026-12-21', name: 'Fiorissimo – Balloonissimo', cat: 'Εμπορικά', earn: eur(1), page: 'shopping/fiorissimo/',
      channels: 'Online κατάστημα· παραγγελίες για Αθήνα (ή παραλαβή από το κατάστημα) και αποστολές σε όλη την Ελλάδα.', cond: '10% έκπτωση σε επιλεγμένα προϊόντα, σε παραγγελίες που εκτελεί απευθείας το Fiorissimo (Αθήνα, παραλαβή από το κατάστημα, ή υπόλοιπη Ελλάδα με αποστολή σε 1–3 εργάσιμες)· όχι μαζί με προσφορές του καταστήματος.',
      excl: 'Αυθημερόν και διεθνείς αποστολές: μίλια ναι, έκπτωση όχι.', redeem: '200 μίλια = 1€ (online)' }),
    P({ id: 'gofas', checked: '2026-12-21', name: 'Gofas Jewellery', cat: 'Εμπορικά', earn: eur(1), page: 'shopping/gofas-jewellery/', place: 'Αθήνα, Αεροδρόμιο, Θεσσαλονίκη, Μύκονος',
      channels: 'Καταστήματα, με την κάρτα πριν τη συναλλαγή.', excl: 'Προσφορές, εκπτώσεις και tax-free αγορές δεν δίνουν μίλια.', redeem: '200 μίλια = 1€' }),
    P({ id: 'cellier', checked: '2026-12-28', name: 'Cellier', cat: 'Εμπορικά', earn: eur(4), page: 'shopping/cellier/', src: ['alpha-partners'], ...A2, place: 'e-shop και καταστήματα Αττικής',
      channels: 'Στο cellier.gr με αριθμό μέλους και κωδικό· στα καταστήματα με την κάρτα.', excl: 'Όχι μίλια σε προϊόντα με έκπτωση και σε μεταφορικά.', redeem: '200 μίλια = 1€ (όχι για μεταφορικά)' }),
    P({ id: 'antetokounbros', checked: '2026-12-09', name: 'ANTETOKOUNBROS', cat: 'Εμπορικά', earn: eur(5), page: 'shopping/antetokounbros/', place: 'Αεροδρόμιο Αθηνών, Ερμού',
      channels: 'Καταστήματα, με αριθμό μέλους πριν την πληρωμή.', redeem: '300 μίλια = 1€' }),
    P({ id: 'designer-outlet', name: 'Designer Outlet Athens', cat: 'Εμπορικά', earn: { type: 'benefit', text: 'Έως 20% επιπλέον έκπτωση σε συμμετέχοντα καταστήματα. Δεν δίνει μίλια.' },
      page: 'shopping/designer_outlet_athens/', channels: 'Επικύρωση voucher στο Guest Services πριν τις αγορές.', excl: 'Δεν συνδυάζεται με άλλες εκπτώσεις· στις εκπτώσεις μόνο σε μη μειωμένα είδη.' }),

    /* Καφές και φαγητό */
    P({ id: 'coffeeisland', checked: '2026-12-09', name: 'Coffee Island', cat: 'Καφές και φαγητό', earn: eur(2), src: ['coffeeisland'],
      channels: 'Μόνο εφαρμογή και coffeeisland.gr, με σύνδεση λογαριασμού Miles+Bonus.', cond: 'Δεν αναφέρονται τα φυσικά καταστήματα.', redeem: '200 μίλια = 1€' }),
    P({ id: 'wolt', checked: '2026-12-28', name: 'Wolt (συνδρομητές Wolt+)', cat: 'Καφές και φαγητό', earn: eur(1), page: 'lifestyle/wolt/', region: 'Ελλάδα, Κύπρος',
      channels: 'Παραγγελίες σε wolt.com ή εφαρμογή, με αριθμό μέλους στο «Loyalty Cards».', cond: 'Μόνο με ενεργό Wolt+ και όταν εφαρμόζονται τα οφέλη Wolt+ στο checkout. 3 μήνες Wolt+ δωρεάν μέσω «My Coupons» (8 μήνες για μέλη genAIRation). Λογαριασμός Wolt Ελλάδας ή Κύπρου.' }),
    P({ id: 'ergon', checked: '2026-12-28', name: 'Ergon Deli / εστιατόρια', cat: 'Καφές και φαγητό', earn: eur(1), page: 'lifestyle/ergon-deli-restaurants/', place: 'Αθήνα, Θεσσαλονίκη, Χαλκιδική, Αεροδρόμιο',
      channels: 'Με την κάρτα πριν τη συναλλαγή.', excl: 'Συναλλαγές με προσφορές δεν δίνουν μίλια.', redeem: '200 μίλια = 1€ (με ταυτότητα)' }),
    P({ id: 'balthazar', checked: '2026-12-09', name: 'Balthazar', cat: 'Καφές και φαγητό', earn: eur(5), page: 'lifestyle/balthazar/', place: 'Αθήνα',
      channels: 'Με την κάρτα κατά την παραγγελία.', redeem: '200 μίλια = 1€' }),
    P({ id: 'athenee', checked: '2026-12-09', name: 'Athénée', cat: 'Καφές και φαγητό', earn: { type: 'benefit', text: 'Έκπτωση 10% (Blue), 15% (Silver), 20% (Gold) σε κράτηση τραπεζιού. Δεν δίνει μίλια.' },
      page: 'lifestyle/athenee/', place: 'Αθήνα', channels: 'Με την κάρτα πριν την παραγγελία.' }),

    /* Στάθμευση, ασφάλειες, ενέργεια, ψυχαγωγία, αεροδρόμια */
    P({ id: 'parking', checked: '2026-12-28', name: 'Στάθμευση Αεροδρομίου Αθηνών', cat: 'Στάθμευση', earn: eur(2), page: 'parking/aia/',
      channels: 'Κράτηση στην επίσημη σελίδα στάθμευσης του ΑΙΑ με αριθμό μέλους.', cond: 'Χωρίς αριθμό μέλους στην κράτηση δεν διεκδικούνται μίλια εκ των υστέρων. Πίστωση έως 7 εργάσιμες.',
      redeem: '300 μίλια = 1€ (ελάχιστο 1.500 μίλια)' }),
    P({ id: 'hellas-new', checked: '2026-12-09', name: 'Hellas Direct – ασφάλεια αυτοκινήτου ή κατοικίας (πρώτο συμβόλαιο)', cat: 'Ασφάλειες', earn: eur(10), page: 'insurance-program/hellas-direct/', region: 'Ελλάδα (κατοικία και Κύπρος)',
      channels: 'Αγορά στο hellasdirect.gr / .com.cy με αριθμό μέλους στο πεδίο «Voucher Code».', cond: 'Μόνο την πρώτη φορά που ασφαλίζεις το όχημα ή την κατοικία.', excl: 'Δεν συνδυάζεται με άλλες προσφορές.' }),
    P({ id: 'hellas-renew', checked: '2026-12-09', name: 'Hellas Direct – ασφάλεια αυτοκινήτου ή κατοικίας (ανανέωση)', cat: 'Ασφάλειες', earn: eur(5), page: 'insurance-program/hellas-direct/', region: 'Ελλάδα (κατοικία και Κύπρος)',
      channels: 'Αγορά στο hellasdirect.gr / .com.cy με αριθμό μέλους στο πεδίο «Voucher Code».', cond: 'Ανανέωση συμβολαίου.', excl: 'Δεν συνδυάζεται με άλλες προσφορές.' }),
    P({ id: 'ppc', checked: '2026-12-16', name: 'ΔΕΗ (myDEI)', cat: 'Ενέργεια', earn: { type: 'per_action', text: 'Σταθερά μίλια ανά ενέργεια, έως 2.500: π.χ. 500 για πρώτη σύνδεση στο myDEI ή πάγια εντολή, 2.500 για αγορά myHome Plan / Maxima.', maxMiles: 2500 },
      page: 'energy-provider/ppc/', channels: 'Σύνδεση αριθμού μέλους στο «PPC myRewards Miles» του myDEI.', cond: 'Οικιακά ή επαγγελματικά τιμολόγια Γ21–Γ23. Ίδιο προϊόν μέσα σε 365 ημέρες δεν ξαναδίνει μίλια. Για εξαργύρωση: τουλάχιστον 1 πτήση AEGEAN, Olympic Air ή Star Alliance στον λογαριασμό ή κάρτα Aegean Bonus Visa / Aegean Mastercard με ολοκληρωμένη εγγραφή. Μέλη Together: μόνο αν το επιτρέψει ο υπεύθυνος του λογαριασμού.',
      redeem: '300 μίλια = 1€ σε λογαριασμό ρεύματος (ελάχιστο 1.500, μόνο στο myDEI)' }),
    P({ id: 'pilot-center', checked: '2026-12-09', name: 'The Pilot Center', cat: 'Ψυχαγωγία', earn: eur(5), page: 'culture/the-pilot-center/', place: 'Ηλιούπολη',
      channels: 'Online στο pilotcenter.gr με αριθμό μέλους ή στο κατάστημα με την κάρτα.', excl: 'Εξαιρούνται το ESHOP, προσφορές και εκπτώσεις.', redeem: '300 μίλια = 1€' }),
    P({ id: 'heathrow', checked: '2026-12-09', name: 'Heathrow Rewards', cat: 'Αεροδρόμια', region: 'Ηνωμένο Βασίλειο', earn: { type: 'convert', text: '250 πόντοι Heathrow Rewards = 250 μίλια (πολλαπλάσια των 250, έως 10.000 πόντοι/ημέρα).', conv: 'heathrow' },
      page: 'shopping/heathrow-rewards/', cond: 'Ίδιο όνομα στους δύο λογαριασμούς. Πίστωση έως 15 ημέρες.' }),

    /* Υγεία και ευεξία */
    P({ id: 'polis-hammam', checked: '2026-12-09', name: 'Polis Hammam – Polis Loutron', cat: 'Υγεία και ευεξία', earn: eur(10), page: 'health-beauty/polis-hammam/', place: 'Αθήνα, Θεσσαλονίκη, Πειραιάς',
      channels: 'Με την κάρτα πριν τη συναλλαγή.', redeem: '200 μίλια = 1€' }),
    P({ id: 'iaso', name: 'IASO Group', cat: 'Υγεία και ευεξία', checked: '2026-12-09', earn: { type: 'benefit', text: 'Εκπτώσεις σε κλινικές του ομίλου (π.χ. 300 € στον τοκετό με πακέτο υπερήχων «Mom to be»). Δεν δίνει μίλια.' },
      page: 'health-beauty/iaso-group/', channels: 'Με κάρτα μέλους και ταυτότητα στις κλινικές.' }),
    P({ id: 'hygeia', checked: '2026-12-09', name: 'HYGEIA Group', cat: 'Υγεία και ευεξία', earn: { type: 'benefit', text: 'Εκπτώσεις και προνομιακές τιμές επισκέψεων (π.χ. 10% σε νοσηλεία). Δεν δίνει μίλια.' },
      page: 'health-beauty/hygeia/', channels: 'Ραντεβού τηλεφωνικά· κάρτα και ταυτότητα στην άφιξη.' }),
    P({ id: 'iatriko', checked: '2026-12-09', name: 'Ιατρικό Αθηνών (Όμιλος)', cat: 'Υγεία και ευεξία', earn: { type: 'benefit', text: 'Εκπτώσεις (π.χ. 30% σε διαγνωστικές, 12% σε νοσηλεία). Δεν δίνει μίλια.' },
      page: 'health-beauty/iatriko/', channels: 'Με κάρτα μέλους και ταυτότητα.' }),
    P({ id: 'holmes', checked: '2026-12-09', name: 'Holmes Place', cat: 'Υγεία και ευεξία', earn: { type: 'benefit', text: 'Δωρεάν ημέρες γυμναστηρίου για Silver (3) και Gold (5, με συνοδό). Δεν δίνει μίλια.' },
      page: 'health-beauty/holmes-place/', channels: 'Κουπόνι από τον λογαριασμό Miles+Bonus και κράτηση με τηλέφωνο.' }),

    /* Διαμονή */
    P({ id: 'booking', checked: '2026-12-09', name: 'Booking.com', cat: 'Διαμονή', region: 'Παγκοσμίως', earn: eur(2, 'ευρώ (καθαρό ποσό χωρίς φόρους)'), page: 'accommodation/bookingcom/',
      channels: 'Κράτηση από τον σύνδεσμο της AEGEAN με αριθμό μέλους.', cond: 'Χωρίς φόρους και τέλη· σε άλλο νόμισμα, μετά τη μετατροπή σε €.' }),
    P({ id: 'marriott', checked: '2026-12-09', name: 'Marriott Bonvoy', cat: 'Διαμονή', region: 'Παγκοσμίως', earn: { type: 'convert', text: '3 πόντοι Marriott Bonvoy = 1 μίλι· +5.000 μίλια για κάθε 60.000 πόντους ανά μεταφορά.', conv: 'marriott' },
      page: 'accommodation/marriott-bonvoy/', cond: 'Χρειάζεται λογαριασμός Marriott Bonvoy.' }),
    P({ id: 'accor', checked: '2026-12-09', name: 'ALL – Accor Live Limitless', cat: 'Διαμονή', region: 'Παγκοσμίως', earn: { type: 'convert', text: '2.000 πόντοι ALL = 1.000 μίλια (ή αυτόματα 2 πόντοι = 1 μίλι).', conv: 'accor' },
      page: 'accommodation/leclubaccorhotels/', cond: 'Χρειάζεται λογαριασμός ALL και Miles+Bonus.' }),
    P({ id: 'coco-mat', checked: '2026-12-09', name: 'COCO-MAT Hotels', cat: 'Διαμονή', place: 'Αθήνα', earn: night(250), page: 'accommodation/coco-mat/', redeemFrom: 27000 }),
    P({ id: 'electra', checked: '2026-12-09', name: 'Electra Hotels & Resorts', cat: 'Διαμονή', earn: night(250), page: 'accommodation/electra-hotels-resorts/', redeemFrom: 43500, excl: 'Εξαιρείται το TERRA Café.' }),
    P({ id: 'wavemaker', checked: '2026-12-09', name: 'Wavemaker Hospitality (Atlantica, MARE, Aphrodite Hills)', cat: 'Διαμονή', region: 'Ελλάδα, Κύπρος', earn: stay([{ min: 1, max: null, miles: 1500 }]),
      page: 'accommodation/wavemaker-hospitality/', status: 'to_verify', cond: 'Η σελίδα γράφει «1.500 μίλια στη διαμονή σου» χωρίς να ορίζει αν είναι ανά διαμονή, νύχτα ή ποσό.' }),
    P({ id: 'anatolia', checked: '2026-12-09', name: 'Anatolia Hotels', cat: 'Διαμονή', place: 'Θεσσαλονίκη', earn: stay(T3), page: 'accommodation/anatolia-hotels-thessaloniki/', src: ['alpha-partners'], ...A2, redeemFrom: 18000,
      cond: T3_NOTE + ' Η περιγραφή της σελίδας αναφέρει 1.600 μίλια για 6 νύχτες.' }),
    P({ id: 'porto-palace', checked: '2026-12-09', name: 'Porto Palace Hotel', cat: 'Διαμονή', place: 'Θεσσαλονίκη', earn: night(250), page: 'accommodation/porto-palace-hotel/', redeemFrom: 43500,
      excl: 'Όχι τιμές μέλους σε ΔΕΘ, AGROTICA και Πρωτοχρονιά.' }),
    P({ id: 'chandris-met', checked: '2026-12-09', name: 'Chandris – The Met Hotel', cat: 'Διαμονή', place: 'Θεσσαλονίκη', earn: stay(T3), page: 'accommodation/chandris-hotels/', redeemFrom: 29000, cond: T3_NOTE }),
    P({ id: 'chandris-chios', checked: '2026-12-09', name: 'Chandris – Chios Chandris Hotel', cat: 'Διαμονή', place: 'Χίος',
      earn: stay([{ min: 1, max: 2, miles: 300 }, { min: 3, max: 3, miles: 400 }, { min: 4, max: 4, miles: 500 }, { min: 6, max: null, miles: 800 }]), page: 'accommodation/chandris-hotels/', redeemFrom: 21000,
      cond: 'Οι όροι λένε «πάνω από 5 νύχτες» για τα 800 μίλια· για ακριβώς 5 νύχτες δεν ορίζουν ποσό.' }),
    P({ id: 'kydon', checked: '2026-12-09', name: 'Kydon, The Heart City Hotel', cat: 'Διαμονή', place: 'Χανιά', earn: night(250), page: 'accommodation/kydon/', redeemFrom: 33000 }),
    P({ id: 'st-george', checked: '2026-12-09', name: 'St George Lycabettus', cat: 'Διαμονή', place: 'Αθήνα', earn: night(250), page: 'accommodation/st-george-lycabettus-boutique-hotel/', redeemFrom: 24000 }),
    P({ id: 'donkey', checked: '2026-12-09', name: 'Donkey Hotels & Resorts', cat: 'Διαμονή', earn: eur(2, 'ευρώ διαμονής'), page: 'accommodation/donkey-hotels-resorts/', redeemFrom: 20000,
      cond: 'Στο Semiramis (Αθήνα) διπλά μίλια για διαμονές Παρασκευή–Κυριακή.' }),
    P({ id: 'tor', checked: '2026-12-09', excl: 'Black-out ημερομηνίες: περίοδοι εκθέσεων και συνεδρίων.', name: 'TOR Hotel Group (City Hotel, The Excelsior)', cat: 'Διαμονή', place: 'Θεσσαλονίκη', earn: stay(T3), page: 'accommodation/tor-hotel-group/', redeemFrom: 18000, cond: T3_NOTE }),
    P({ id: 'sunrise', checked: '2026-12-09', name: 'Sunrise Resort Hotel', cat: 'Διαμονή', place: 'Μόλυβος, Λέσβος', earn: eur(2, 'ευρώ διαμονής'), page: 'accommodation/sunrise-resort-hotel/', redeemFrom: 12000 }),
    P({ id: 'rodos-palace', checked: '2026-12-09', name: 'Rodos Palace', cat: 'Διαμονή', place: 'Ρόδος', earn: night(250), page: 'accommodation/rodos-palace/', redeemFrom: 19000 }),
    P({ id: 'rodos-park', name: 'Rodos Park Suites & Spa', cat: 'Διαμονή', place: 'Ρόδος', earn: night(250), page: 'accommodation/rodos-park-suites-spa/', redeemFrom: 23600 }),
    P({ id: 'porto-veneziano', checked: '2026-12-09', name: 'Porto Veneziano Hotel', cat: 'Διαμονή', place: 'Χανιά', earn: night(250), page: 'accommodation/porto-veneziano/', redeemFrom: 32385 }),
    P({ id: 'perianth', checked: '2026-12-09', name: 'Perianth Hotel', cat: 'Διαμονή', place: 'Αθήνα', earn: night(250), page: 'accommodation/perianth-hotel/', redeemFrom: 30000 }),
    P({ id: 'mediterranean', checked: '2026-12-09', name: 'Mediterranean Hotel', cat: 'Διαμονή', place: 'Ρόδος', earn: night(250), page: 'accommodation/mediterranean-hotel-rhodes/', redeemFrom: 14000 }),
    P({ id: 'makedonia-palace', checked: '2026-12-09', name: 'Makedonia Palace', cat: 'Διαμονή', place: 'Θεσσαλονίκη', earn: night(250), page: 'accommodation/makedonia-palace-hotel/', redeemFrom: 32000 }),
    P({ id: 'kriti', checked: '2026-12-09', name: 'Kriti Hotel', cat: 'Διαμονή', place: 'Χανιά', earn: night(250), page: 'accommodation/kriti-hotel/', redeemFrom: 14500 }),
    P({ id: 'heliotrope', checked: '2026-12-09', name: 'Heliotrope Boutique Hotels', cat: 'Διαμονή', place: 'Μυτιλήνη', earn: night(250), page: 'accommodation/heliotrope-hotel/', redeemFrom: 13000 }),
    P({ id: 'epirus-palace', checked: '2026-12-09', name: 'Epirus Palace', cat: 'Διαμονή', place: 'Ιωάννινα', earn: night(250), page: 'accommodation/epirus-palace-hotel/', redeemFrom: 14500 }),
    P({ id: 'elena', checked: '2026-12-09', name: 'Elena Hotel', cat: 'Διαμονή', place: 'Μύκονος', earn: night(250), page: 'accommodation/elena-hotel/', redeemFrom: 20000 }),
    P({ id: 'elysion', checked: '2026-12-09', name: 'Elysion Hotel', cat: 'Διαμονή', place: 'Μυτιλήνη', earn: night(250), page: 'accommodation/elysion-hotel/', redeemFrom: 18000,
      excl: 'Δωρεάν διαμονές, ειδικές εκπτωτικές τιμές και εταιρικές συμφωνίες δεν δίνουν μίλια.' }),
    P({ id: 'divani', checked: '2026-12-09', name: 'Divani Collection Hotels', cat: 'Διαμονή', earn: night(250), page: 'accommodation/divani-collection-hotels/', redeemFrom: 54000, status: 'to_verify',
      cond: 'Η σελίδα γράφει 250 μίλια ανά νύχτα, αλλά η περιγραφή της αναφέρει ότι τα μίλια ξεκινούν από τη 2η νύχτα.' }),
    P({ id: 'domotel', checked: '2026-12-09', name: 'Domotel Hotels & Resorts', cat: 'Διαμονή', earn: stay(T3), page: 'accommodation/domotel-hotels-resorts/', redeemFrom: 19000, cond: T3_NOTE + ' Δεν ισχύει για το Domotel Neve.' }),
    P({ id: 'domotel-neve', checked: '2026-12-09', name: 'Domotel Neve', cat: 'Διαμονή', earn: eur(2, 'ευρώ διαμονής'), page: 'accommodation/domotel-hotels-resorts/' }),
    P({ id: 'best-western-rhodes', checked: '2026-12-09', name: 'Best Western Plaza Hotel', cat: 'Διαμονή', place: 'Ρόδος', earn: night(250), page: 'accommodation/best-western-plaza-rhodes/', redeemFrom: 12000 }),
    P({ id: 'athenaeum', checked: '2026-12-09', name: 'Athenaeum Hotels', cat: 'Διαμονή', place: 'Αθήνα', earn: night(250), page: 'accommodation/athenaeum-hotels/', redeemFrom: 16000 }),
    P({ id: 'ariti', checked: '2026-12-09', name: 'Ariti Grand Hotel', cat: 'Διαμονή', place: 'Κέρκυρα', earn: stay(T3), page: 'accommodation/ariti-hotel-corfu/', redeemFrom: 25200, cond: T3_NOTE }),
    P({ id: 'aristi', checked: '2026-12-09', name: 'Aristi Mountain Resort & Villas', cat: 'Διαμονή', place: 'Ζαγόρι', earn: eur(2, 'ευρώ διαμονής'), page: 'accommodation/aristi-mountain-resort/', redeemFrom: 40500 }),
    P({ id: 'aquila-atlantis', checked: '2026-12-09', name: 'Aquila Atlantis Hotel', cat: 'Διαμονή', place: 'Ηράκλειο', earn: night(250), page: 'accommodation/aquila-atlantis-hotel/', redeemFrom: 20000 }),
    P({ id: 'amathus', checked: '2026-12-09', name: 'Amathus Hotel', cat: 'Διαμονή', place: 'Λεμεσός', region: 'Κύπρος', earn: eur(2, 'ευρώ διαμονής'), page: 'accommodation/amathus-hotels/' })
  ];
  /* Ομάδες για την πλοήγηση. Ό,τι δεν αναφέρεται εδώ και ήταν «Διαμονή» πάει στα «Ξενοδοχεία». */
  const partnerCats = [
    { name: 'Μόδα, αξεσουάρ και αθλητικά', icon: 'shirt', ids: ['samsonite', 'gofas', 'antetokounbros', 'designer-outlet', 'attica-selections'] },
    { name: 'Ψώνια, σπίτι και εμπειρίες', icon: 'bag', ids: ['attica', 'marks', 'ikea', 'voyager', 'yellowkorner', 'fiorissimo', 'mastiha', 'cellier', 'pilot-center'] },
    { name: 'Φαγητό, καφές και ποτό', icon: 'cup', ids: ['coffeeisland', 'wolt', 'ergon', 'balthazar', 'athenee'] },
    { name: 'Ταξίδια και μετακίνηση', icon: 'car', ids: ['hertz-fd', 'hertz-monthly', 'hertz-leasing', 'parking', 'dutyfree', 'heathrow'] },
    { name: 'Ξενοδοχεία', icon: 'bed', ids: [] },
    { name: 'Κρατήσεις διαμονής', icon: 'key', ids: ['booking', 'marriott', 'accor'] },
    { name: 'Σπίτι, ενέργεια, ασφάλειες', icon: 'home', ids: ['ppc', 'hellas-new', 'hellas-renew'] },
    { name: 'Υγεία, ομορφιά, ευεξία', icon: 'heart', ids: ['polis-hammam', 'holmes', 'iaso', 'hygeia', 'iatriko'] },
    { name: 'Άλλα', icon: 'dots', ids: [] }
  ];
  const hotelAreas = [
    ['Αθήνα', ['coco-mat', 'st-george', 'perianth', 'athenaeum']],
    ['Θεσσαλονίκη', ['anatolia', 'porto-palace', 'chandris-met', 'tor', 'makedonia-palace']],
    ['Κρήτη', ['kydon', 'porto-veneziano', 'kriti', 'aquila-atlantis']],
    ['Ρόδος', ['rodos-palace', 'rodos-park', 'mediterranean', 'best-western-rhodes']],
    ['Λέσβος', ['sunrise', 'heliotrope', 'elysion']],
    ['Άλλα νησιά', ['elena', 'chandris-chios', 'ariti']],
    ['Ήπειρος', ['epirus-palace', 'aristi']],
    ['Κύπρος', ['amathus']],
    ['Όμιλοι σε πολλές περιοχές', ['electra', 'domotel', 'domotel-neve', 'divani', 'donkey', 'wavemaker']]
  ];
  partners.forEach((p) => {
    const c = partnerCats.find((g) => g.ids.includes(p.id));
    if (c) p.cat = c.name; else if (p.cat === 'Διαμονή') p.cat = 'Ξενοδοχεία';
    if (p.cat === 'Ξενοδοχεία') { const a = hotelAreas.find(([, ids]) => ids.includes(p.id)); p.area = a ? a[0] : 'Άλλες περιοχές'; }
  });

  /* Κοινοί κανόνες ξενοδοχείων της λίστας (εκτός Booking, Marriott, Accor) */
  const hotelRules = 'Τα μίλια πιστώνονται μόνο αν δείξεις την κάρτα Miles+Bonus στο check-in. Η εξαργύρωση γίνεται με online αίτημα από τον λογαριασμό σου τουλάχιστον 2 εργάσιμες πριν· ο φόρος διαμονής πληρώνεται στη ρεσεψιόν.';

  /* Αεροπορικές που εμφανίζονται στην επίσημη λίστα συνεργατών Miles+Bonus (ανάγνωση 22/10/2026).
   * Οι όροι συγκέντρωσης και εξαργύρωσης διαφέρουν ανά εταιρεία και δεν έχουν προστεθεί ακόμα. */
  const airlinePartners = {
    names: ['AEGEAN', 'Olympic Air', 'Lufthansa', 'Lufthansa City', 'Swiss', 'Austrian', 'Brussels Airlines', 'Turkish Airlines', 'United', 'Air Canada',
      'Singapore Airlines', 'All Nippon Airways', 'Emirates', 'TAP Air Portugal', 'ITA Airways', 'LOT', 'Croatia Airlines', 'Air China',
      'Air India', 'Air New Zealand', 'Asiana (φεύγει από τη Star Alliance 16/12/2026)', 'Avianca', 'Copa Airlines', 'EgyptAir', 'Ethiopian Airlines', 'EVA Air', 'Shenzhen Airlines',
      'South African Airways', 'THAI'],
    status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['ae-partners', 'ae-asiana', 'ae-airchina', 'ae-aircanada'],
    note: 'Εμφανίζονται στην επίσημη λίστα συνεργατών. Για αυτές τις εταιρείες το εργαλείο δεν υπολογίζει ακόμα μίλια· τα μίλια ανά ναύλο τα βλέπεις στη σελίδα κάθε εταιρείας στην AEGEAN. Προσοχή: η Asiana φεύγει από τη Star Alliance στις 16/12/2026. Η AEGEAN γράφει ότι μίλια συγκεντρώνονται μόνο για πτήσεις Asiana που αναχώρησαν έως 15/10/2026 και ότι η εξαργύρωση ισχύει για ταξίδια που ολοκληρώνονται έως 16/12/2026 (ανακοίνωση 9/10/2026, ξαναδιαβάστηκε 9/11/2026). Air China (από 12/10/2026) και Air Canada (από 01/12/2026): τα μίλια εξαρτώνται από την κατηγορία ναύλου (25%–200%). Χωρίς μίλια: Air China στις κατηγορίες I, N, O, X· Air Canada στο Basic Economy. Πίνακες στις σελίδες συνεργατών της AEGEAN (έλεγχος 07/12/2026).'
  };

  /* Ροή 2: συνεργάτες μόνο Alpha Bonus (δεν υπάρχουν στη λίστα Miles+Bonus). */
  const alphaPartners = [
    /* alphaCond: όροι από τη σελίδα κάθε μεγάλου συνεργάτη στο alpha.gr (ξαναδιαβάστηκαν 23/10/2026). */
    { id: 'ab', name: 'AB Βασιλόπουλος', alphaCond: 'Καταστήματα και ab.gr. Εξαιρείται το κατάστημα Σεβαστουπόλεως 118 (Αμπελόκηποι). Στο ab.gr οι πόντοι υπολογίζονται στο τελικό ποσό της χρέωσης, την ημέρα παράδοσης.', alphaSrc: 'alpha-ab' },
    { id: 'vodafone', name: 'Vodafone', alphaCond: 'Σε καταστήματα Vodafone και στην εξόφληση λογαριασμού. Η πληρωμή λογαριασμού μέσω ΚΑΣ (αυτόματες πληρωμές) δίνει μόνο 1 πόντο/€.', alphaSrc: 'alpha-vodafone' },
    { id: 'kotsovolos', name: 'Κωτσόβολος', alphaSrc: 'alpha-kotsovolos' },
    { id: 'hondos', name: 'Hondos Center', alphaSrc: 'alpha-hondos' },
    { id: 'generali', name: 'Generali', alphaCond: 'Εξόφληση συμβολαίου με την κάρτα online στο generali.gr, με πάγια εντολή ή στη Generali. Μέσω ΚΑΣ μόνο 1 πόντος/€.', alphaSrc: 'alpha-generali' },
    { id: 'fysiko', name: 'Φυσικό Αέριο', alphaCond: 'Η εξόφληση λογαριασμού μέσω ΚΑΣ (αυτόματες πληρωμές) δίνει μόνο 1 πόντο/€.', alphaSrc: 'alpha-fysiko' },
    { id: 'box', name: 'BOX', alphaCond: 'Μόνο παραγγελίες φαγητού ή καφέ μέσω box.gr ή της εφαρμογής BOX. Οι πόντοι πιστώνονται μετά από 2 εργάσιμες.', alphaSrc: 'alpha-box' },
    { id: 'aegean', name: 'AEGEAN / Olympic Air (εισιτήρια)', mbNote: 'Τα μίλια Miles+Bonus της ίδιας της πτήσης δεν υπολογίζονται σε αυτό το εργαλείο· εδώ φαίνονται μόνο οι πόντοι Alpha Bonus της αγοράς εισιτηρίου.' }
  ].map((p) => Object.assign(p, { tier: 4, tierStatus: 'confirmed', check: 'reread', checked: '2026-10-22', sources: ['alpha-major', 'alpha-premium'] }))
  /* Οι υπόλοιποι συνεργάτες της λίστας Bonus (2 πόντοι/€), εκτός από τους μεγάλους, όσους είναι και συνεργάτες Miles+Bonus (IKEA, Cellier, Anatolia) και την ίδια την Alpha Bank.
   * Κάποια ονόματα στη σελίδα της Alpha φαίνονται μόνο ως λογότυπα· εδώ γράφονται όπως στη διεύθυνση της σελίδας τους. */
    .concat(Object.entries({
      'Μόδα, αξεσουάρ και αθλητικά': ['Babolat', 'Bloobox', 'Bodytalk', 'DKNY', 'DPAM', 'E-Tennis', 'Fila', 'Fila Sports Arena', 'Funky Buddha', 'Greek Fashion Room', 'Haralas',
        'Heaven of Brands', 'Hogan', 'Intersport', 'John Andy', 'Kalogirou', 'Kelly Shop', "Levi's", 'Margaritari', 'Megafitness', 'Michael Kors', 'Parabita', 'Puma',
        'Runner Store', 'Salvatore Ferragamo', 'Saucony', 'Terramare', "Tod's", 'Toi Moi', 'UGG', 'Under Armour'],
      'Ψώνια, σπίτι και εμπειρίες': ['Anemos', 'Bla Bla Toys', 'Funny Bunny', 'Kaktos (εκδόσεις)', 'Mothercare / Early Learning Centre', 'Notos', 'Pet City',
        'Skiadopoulos (φωτογραφικά)', 'The Ranch (πάρκο αναψυχής)', 'Toys-Shop.gr', 'Zizel My Shop', 'Zoulovits', 'Εφραίμογλου (χαλιά)'],
      'Φαγητό, καφές και ποτό': ['Andriopoulos', 'Cava Anthidis', 'Cava Drosia', 'Hard Rock Cafe', 'Kuzina', 'Mylonas Food Market', 'Napolitivo', 'TGI Fridays', 'Φυλλοσοφίες'],
      'Ταξίδια και μετακίνηση': ['Autovision (ΚΤΕΟ)', 'Caravel Travel', 'Ekdromi.gr', 'Fast Ferries', 'Harley-Davidson Athens', 'Lias Travel', 'Manessis Travel', 'Maroulis Travel', 'Minoan Lines', 'Velmar (συνεργείο αυτοκινήτων)'],
      'Ξενοδοχεία': ['Costa Ofrynio'],
      'Κρατήσεις διαμονής': ['Xenodoxeio.gr'],
      'Σπίτι, ενέργεια, ασφάλειες': ['Atlas Security', 'Ατλαντική Ένωση'],
      'Υγεία, ομορφιά, ευεξία': ['Beauty Princess', 'Biomedicin', 'Eye-Q Sykaras', 'Femme Fatale', 'Galerie de Beauté', 'Kiko Milano', 'Mediterraneo Hospital', 'Optika Occhio',
        'Pharma24.gr', 'Pharmacy 295', 'Sephora', 'Styloptic', 'Vardavas (οπτικά)', 'Φαρμακεία Αρσλάνογλου', 'Advance Pharmacies – Φαρμακεία Σύρου (Ανδριωτάκη-Πιτσικάκη)', 'Φαρμακείο Χρήστου Ποντική'],
      'Άλλα': ['Φιλανθρωπικά Ιδρύματα', 'The Green City (ανακύκλωση)']
    }).flatMap(([cat, names]) => names.map((name) => ({ cat, name })))
      .map((p, i) => Object.assign(p, { id: 'b2-' + i, tier: 2, tierStatus: 'confirmed', check: 'reread', checked: '2026-10-22', sources: ['alpha-partners', 'alpha-premium'] })))
    /* Προστέθηκε 05/11/2026 από τον ημερήσιο έλεγχο (καταχώριση Alpha 26/10/2026): ΠΡΟΣ ΕΠΙΒΕΒΑΙΩΣΗ, δεν μπαίνει στα σύνολα. */
    .concat([{ id: 'tlivv-inn', name: 'T-Livv Inn', cat: 'Κρατήσεις διαμονής', tier: 2, tierStatus: 'unconfirmed', check: 'search', checked: '2026-11-05', sources: ['alpha-partners'] },
      /* Προστέθηκε 11/11/2026 με έγκριση Νίκου: σελίδα της Alpha «Η Lili Drogerie είναι στο Bonus», 2 πόντοι/€, μόνο φυσικά καταστήματα. */
      { id: 'lili-drogerie', name: 'Lili Drogerie', cat: 'Υγεία, ομορφιά, ευεξία', tier: 2, tierStatus: 'confirmed', check: 'reread', checked: '2026-11-11', sources: ['alpha-lili-drogerie'] }]);
  /* Κατηγορίες των συνεργατών Alpha: από την περιγραφή της σελίδας τους στο alpha.gr όπου ήταν ασαφής, αλλιώς από τη γνωστή δραστηριότητα της επιχείρησης. */
  const alphaNote = 'Η Alpha δίνει 4 πόντους/€ στους 11 μεγάλους συνεργάτες, 2 πόντους/€ στους άλλους συνεργάτες Bonus (λίστα 100 επιχειρήσεων) και 1 πόντο/€ παντού αλλού. Από τους συνεργάτες Miles+Bonus, στη λίστα Bonus βρέθηκαν μόνο Hertz, attica, bp (4), IKEA, Cellier και Anatolia (2). Οι υπόλοιποι, και η EKO, δεν είναι στη λίστα, άρα 1 πόντος/€ (έλεγχος 23/10/2026). Η κατηγορία 2 πόντων ισχύει για όλους τους «άλλους συνεργάτες» σύμφωνα με τη σελίδα της κάρτας.';

  /* Ροή 3: καύσιμα με πόντους εξωτερικού προγράμματος. */
  const fuel = {
    id: 'bp', name: 'bp (συμμετέχοντα πρατήρια)', program: 'bpme', conv: 'bpme',
    grades: [['95', 'Unleaded 95'], ['diesel', 'Diesel'], ['lpg', 'LPG Autogas'], ['98', 'Super Unleaded 98'], ['udiesel', 'Ultimate Diesel'], ['100', 'Ultimate Unleaded 100'], ['heating', 'Πετρέλαιο θέρμανσης']], defGrade: '95',
    pointsPerLitre: { '95': 1, diesel: 1, lpg: 1, '98': 2, udiesel: 2, '100': 3, heating: 0.5 },
    priceKey: { '95': 'u95', diesel: 'diesel', lpg: 'lpg', '100': 'u100', '98': 'u98', udiesel: 'pdiesel', heating: 'heating' },
    shop: { pointsPerEuro: 2, status: 'confirmed', source: 'bp-terms',
            cond: 'Μόνο σε ειδικά προσδιορισμένα προϊόντα, σε πρατήρια με σχετική σήμανση. Οι όροι δεν απαριθμούν τα προϊόντα· ρώτα στο ταμείο.' },
    wholeLitresOnly: true,
    pointsStatus: 'confirmed', pointsSource: 'bp-terms',
    promo: { pointsPerLitre: 8, applies: ['98', '100'], days: 'Παρασκευή, Σάββατο, Κυριακή', start: '2026-10-16', end: '2027-01-10', status: 'confirmed', sources: ['bp-promo-98-100-terms', 'bp-promo-98-100'], checked: '2026-12-25',
             note: 'Προσφορά bp: 8 πόντοι BPme ανά λίτρο σε Super Unleaded 98 και Ultimate Unleaded 100, κάθε Παρασκευή, Σάββατο και Κυριακή, από 16/10/2026 έως 10/01/2027 (παράταση), με την κάρτα BPme. Οι 8 πόντοι είναι αντί για τους κανονικούς 2 ή 3. Δεν συνδυάζεται με άλλες προσφορές πόντων στο ίδιο προϊόν. Οι όροι V3 έγραφαν λήξη 27/12/2026· οι νέοι όροι v4 (έλεγχος 25/12/2026) γράφουν 16.10.2026 – 10.01.2027 23:59. Η bp μπορεί να την αλλάξει ή να την διακόψει νωρίτερα.' },
    limits: 'Έως 2 συναλλαγές την ημέρα και 8 τον μήνα (όροι BPme). Πετρέλαιο θέρμανσης: 0,5 πόντος ανά λίτρο, έως 1.000 λίτρα για όλη την περίοδο διανομής.',
    alphaTier: 4, alphaTierStatus: 'confirmed', alphaShop: true, alphaSource: 'alpha-bp',
    alphaNote: 'Alpha: 4 πόντοι/€ σε «όλες τις αγορές μέσα στο πρατήριο» (καύσιμα και κατάστημα), μόνο στα πρατήρια bp με σήμα Bonus. Στους αυτόματους πωλητές 1 πόντος/€.',
    sources: ['ae-bp', 'bp-terms', 'bp-heating-oil', 'alpha-premium'], check: 'reread', checked: '2026-12-01'
  };

  const eko = {
    id: 'eko', name: 'EKO (πρατήρια Ελλάδας)', program: 'eko', conv: 'eko-gr',
    grades: [['95', 'EKO Unleaded 95'], ['diesel', 'Diesel EKONOMY'], ['lpg', 'LPG Autogas'], ['98', 'EKO Premium 98'], ['avio', 'Diesel Avio'], ['100', 'EKO Racing 100'], ['heating', 'Πετρέλαιο θέρμανσης']], defGrade: '95',
    pointsPerLitre: { '95': 1, diesel: 1, lpg: 1, '98': 2, avio: 2, '100': 3, heating: 0.5 },
    priceKey: { '95': 'u95', diesel: 'diesel', lpg: 'lpg', '100': 'u100', '98': 'u98', avio: 'pdiesel', heating: 'heating' },
    shop: { pointsPerEuro: 2, status: 'confirmed', source: 'eko-terms',
            cond: 'Μόνο σε ειδικά προσδιορισμένα προϊόντα, σε πρατήρια με σχετική σήμανση (όροι EKO SMILE, άρθρο 4.1). Οι όροι δεν απαριθμούν τα προϊόντα· ρώτα στο ταμείο.' },
    wholeLitresOnly: true, pointsStatus: 'confirmed', pointsSource: 'eko-terms',
    promo: { pointsPerLitre: 8, applies: ['98', '100'], days: 'Τρίτη, Τετάρτη και Πέμπτη', start: '2026-10-13', end: '2026-12-31', status: 'confirmed', sources: ['eko-app-98-100-dec26', 'eko-98-100-terms', 'eko-news-dec26'], checked: '2026-12-09',
             note: 'Προσφορά EKO: 8 πόντοι Smile ανά λίτρο σε EKO Premium 98 και EKO Racing 100, κάθε Τρίτη, Τετάρτη και Πέμπτη, με την κάρτα EKO Smile (φυσική ή ψηφιακή) τη στιγμή της συναλλαγής. Αντί για τους κανονικούς 2 ή 3. Οι όροι (PDF 13/10/2026) έγραφαν 13/10–30/11/2026· η EKO την παρέτεινε «έως 31/12» με ανακοίνωση στο EKO App (στιγμιότυπο 09/12/2026) και στο email της 09/12. Οι όροι προβλέπουν ότι οι αλλαγές ανακοινώνονται στο eko.gr/smile και στο EKO App. Το κείμενο της ανακοίνωσης στο App γράφει «σε κάθε συναλλαγή», η εικόνα της, το email και οι όροι γράφουν Τρίτη–Πέμπτη: κρατάμε το Τρίτη–Πέμπτη. Δεν συνδυάζεται με άλλη προσφορά για το ίδιο προϊόν.' },
    limits: 'Έως 2 συναλλαγές την ημέρα και 8 τον μήνα. Επίσης 2 πόντοι/€ σε επιλεγμένα προϊόντα καταστήματος και 0,5 πόντος/kWh στη φόρτιση (όροι EKO SMILE). Πετρέλαιο θέρμανσης: 0,5 πόντος ανά λίτρο, έως 1.000 λίτρα (500 πόντοι) και έως 3 συναλλαγές για όλη την περίοδο 15/10/2026–30/04/2027.',
    alphaTier: 1, alphaTierStatus: 'confirmed', alphaTierBasis: 'not-in-list', alphaTierChecked: '2026-10-23',
    sources: ['ae:eko-fuel', 'eko-terms', 'eko-heating-terms'], check: 'reread', checked: '2026-12-09'
  };
  sources['ae:eko-fuel'] = { t: 'Miles+Bonus – EKO', url: AE + 'fuels/eko/', pub: 'AEGEAN' };
  const fuels = [fuel, eko];

  /* Εξαργύρωση σε πτήσεις AEGEAN / Olympic Air: μίλια ανά πτήση (μονή διαδρομή), επίσημος κανόνας.
   * Εσωτερικού: σταθερά. Εξωτερικού: πολλαπλάσιο της απόστασης με ελάχιστο. Η μονάδα απόστασης δεν ορίζεται στη σελίδα·
   * το παράδειγμα Αθήνα–Μόναχο «944 miles» (upgradedpoints, 01/2026) αντιστοιχεί σε αγγλικά μίλια μεγάλου κύκλου. */
  /* Εξαργύρωση πόντων Alpha Bonus ΑΠΕΥΘΕΙΑΣ σε πτήσεις AEGEAN, χωρίς μετατροπή σε μίλια (σελίδα «μεγάλος συνεργάτης AEGEAN» της Alpha, έλεγχος 28/11/2026, ΟΚ Νίκου).
     Χρήσιμο για πόντους που δεν γίνονται μίλια (π.χ. χωρίς κάρτα Aegean Bonus Visa). Οι πόντοι αφορούν απλή μετάβαση· μετ' επιστροφής διπλάσιοι. */
  const alphaAegeanRedeem = {
    sources: ['alpha-major-aegean-el', 'alpha-half-may26', 'alpha-half-apr22', 'alpha-half-dec26', 'alpha-ecoupons', 'ae-aegean-award-el', 'ae-together'], status: 'confirmed', check: 'reread', checked: '2026-11-30',
    tickets: [
      { pts: 10000, t: 'Εσωτερικού, Economy (όλο το δίκτυο)' },
      { pts: 16000, t: 'Εξωτερικού, Economy, κοντινές αποστάσεις' },
      { pts: 17500, t: 'Εσωτερικού, Business (όλο το δίκτυο)' },
      { pts: 22500, t: 'Εξωτερικού, Economy, μακρινές αποστάσεις' },
      { pts: 27500, t: 'Εξωτερικού, Business, κοντινές αποστάσεις' },
      { pts: 35000, t: 'Εξωτερικού, Business, μακρινές αποστάσεις' }
    ],
    coupons: [{ pts: 5000, eur: 10 }, { pts: 15000, eur: 30 }, { pts: 30000, eur: 60 }],
    couponDates: 'Κουπόνια από το Bonus app 01/10–31/12/2026 · κρατήσεις έως 31/12/2026 · πτήσεις έως 31/05/2027',
    notes: [
      'Κατά διαστήματα η Alpha βγάζει εξαργύρωση με τους ΜΙΣΟΥΣ πόντους (η πιο πρόσφατη με την AEGEAN έληξε στις 31/05/2026). Τότε π.χ. το εσωτερικό Economy θέλει 5.000 αντί για 10.000. Δεν ισχύει για κουπόνια του Bonus app. Όταν τρέχει, θα τη δεις στις Προσφορές. (Η προσφορά 01–15/12/2026 «Δώρα και παιχνίδια με τους μισούς Bonus πόντους» αφορά 9 καταστήματα παιχνιδιών και ποτών, όχι την AEGEAN.)',
      'Οι πόντοι αφορούν απλή μετάβαση· για μετ’ επιστροφής ισχύει διπλάσιος αριθμός.',
      'Περιλαμβάνεται αποσκευή έως 23 kg ανά επιβάτη. Σύγκριση: με μίλια, η πτήση εσωτερικού των 5.000 μιλίων είναι Flex ΧΩΡΙΣ βαλίτσα· με βαλίτσα (Comfort Flex) θέλει 7.500 μίλια.',
      'Φόροι, τέλη αεροδρομίων και επιβαρύνσεις ΔΕΝ περιλαμβάνονται· χρεώνονται στην κάρτα της εξαργύρωσης.',
      'Ταξιδεύεις με παιδιά; Με μίλια Miles+Bonus, τα μέλη Together ForFamilies εξαργυρώνουν 50% λιγότερα μίλια για εισιτήρια παιδιών 2–11 ετών, σε όλους τους ναύλους, αν στην κράτηση υπάρχει ενήλικας (από 17.05.2023, AEGEAN). Π.χ. εσωτερικό: 2.500 μίλια αντί 5.000 (Flex) ή 3.750 αντί 7.500 (Comfort Flex). Λογαριασμό Together ανοίγει μέλος άνω των 18 με τουλάχιστον 1 πτήση ή με κάρτα Aegean Bonus Visa· γίνεται ForFamilies με παιδί 2–18 ετών που έχει τουλάχιστον 1 πτήση.',
      'Οι θέσεις Bonus είναι περιορισμένες ανά πτήση· γενική διαθεσιμότητα δεν σημαίνει θέση Bonus.',
      'Για απευθείας εισιτήρια Bonus μετρούν όλοι οι διαθέσιμοι πόντοι του ενιαίου λογαριασμού myBonus, από οποιαδήποτε κάρτα Bonus.',
      'Εξαργύρωση: el.aegeanair.com, alphabankbonusredemptionel.aegeanair.com (μόνο από Ελλάδα) ή τηλεφωνικά 801 11 20000 / 210 62 61 000 (το δεύτερο με επιπλέον χρέωση 23 €).'
    ]
  };
  const awardChart = {
    sources: ['ae-aegean-award-el', 'ae-aegean-award', 'ae-terms', 'ae-baggage'], status: 'confirmed', check: 'reread', checked: '2026-11-30',
    cabins: [['eco', 'Economy (Flex / Comfort), χωρίς βαλίτσα'], ['comfort', 'Economy (Comfort Flex / Comfort Plus), με βαλίτσα 23 kg'], ['business', 'Business']],
    domestic: { eco: 5000, comfort: 7500, business: 10000 },
    international: { eco: { mult: 8, min: 7000 }, comfort: { mult: 10, min: 9000 }, business: { mult: 15, min: 15000 } },
    familyNote: 'Together ForFamilies: 50% λιγότερα μίλια για εισιτήρια παιδιών 2–11 ετών (από 17.05.2023).',
    taxesNote: 'Τα μίλια καλύπτουν μόνο τον ναύλο. Φόροι, τέλη αεροδρομίου και επιβαρύνσεις πληρώνονται με χρήματα στην έκδοση· η AEGEAN δεν δημοσιεύει ποσά, φαίνονται στην κράτηση.',
    fees: { callCenter: 23, change: 23, noShow: 30 },
    distanceNote: 'Η απόσταση είναι υπολογισμός μας (μεγάλος κύκλος μεταξύ αεροδρομίων, σε αγγλικά μίλια). Η AEGEAN μπορεί να χρησιμοποιεί ελαφρώς διαφορετική απόσταση.'
  };
  /* Αεροδρόμια για τον υπολογισμό. Η λίστα δεν βεβαιώνει ότι υπάρχει απευθείας πτήση· αυτό ελέγχεται στην κράτηση. */
  const airports = [
    ['ATH', 'Αθήνα', 'GR', 37.9364, 23.9445], ['SKG', 'Θεσσαλονίκη', 'GR', 40.5197, 22.9709], ['HER', 'Ηράκλειο', 'GR', 35.3397, 25.1803],
    ['CHQ', 'Χανιά', 'GR', 35.5317, 24.1497], ['RHO', 'Ρόδος', 'GR', 36.4054, 28.0862], ['CFU', 'Κέρκυρα', 'GR', 39.6019, 19.9117],
    ['JTR', 'Σαντορίνη', 'GR', 36.3992, 25.4793], ['JMK', 'Μύκονος', 'GR', 37.4351, 25.3481],
    ['LCA', 'Λάρνακα', 'CY', 34.8751, 33.6249], ['FCO', 'Ρώμη', 'IT', 41.8003, 12.2389], ['MXP', 'Μιλάνο', 'IT', 45.6306, 8.7281],
    ['CDG', 'Παρίσι', 'FR', 49.0097, 2.5479], ['LHR', 'Λονδίνο', 'GB', 51.47, -0.4543], ['FRA', 'Φρανκφούρτη', 'DE', 50.0379, 8.5622],
    ['MUC', 'Μόναχο', 'DE', 48.3538, 11.7861], ['BER', 'Βερολίνο', 'DE', 52.3667, 13.5033], ['AMS', 'Άμστερνταμ', 'NL', 52.3105, 4.7683],
    ['BRU', 'Βρυξέλλες', 'BE', 50.9014, 4.4844], ['VIE', 'Βιέννη', 'AT', 48.1103, 16.5697], ['ZRH', 'Ζυρίχη', 'CH', 47.4582, 8.5555],
    ['MAD', 'Μαδρίτη', 'ES', 40.4983, -3.5676], ['BCN', 'Βαρκελώνη', 'ES', 41.2974, 2.0833], ['IST', 'Κωνσταντινούπολη', 'TR', 41.2753, 28.7519],
    ['TLV', 'Τελ Αβίβ', 'IL', 32.0114, 34.8867], ['CAI', 'Κάιρο', 'EG', 30.1219, 31.4056], ['DXB', 'Ντουμπάι', 'AE', 25.2532, 55.3657], ['NYC', 'Νέα Υόρκη', 'US', 40.6413, -73.7781]
  ].map(([code, city, country, lat, lon]) => ({ code, city, country, lat, lon }));
  /* Κάρτες προορισμών της αρχικής → αεροδρόμιο (null: η AEGEAN δεν πετά εκεί, εξαργύρωση μέσω συνεργάτη Star Alliance). */
  const destAirport = { rome: 'FCO', paris: 'CDG', london: 'LHR', newyork: 'NYC', tokyo: null, sydney: null };
  /* Πραγματικές τιμές εξαργύρωσης που είδαμε στην AEGEAN. Ο σταθερός πίνακας της σελίδας Miles+Bonus ΔΕΝ ταιριάζει
     με την κράτηση (π.χ. Αθήνα–Παρίσι: πίνακας ~10.500, κράτηση 15.000–25.000), άρα δεν χρησιμοποιείται για νούμερα.
     oneWay: [ελάχιστο, μέγιστο] μίλια ανά διαδρομή ανά άτομο, όπως φάνηκαν στο ημερολόγιο. rtTaxes: φόροι πήγαινε-έλα (€).
     Η θέση δεν φαινόταν στα στιγμιότυπα (προεπιλογή αναζήτησης). */
  /* Ετυμηγορία για την «Αξία μιλίων» (€ ανά 1.000 μίλια).
     Επίσημα σημεία αναφοράς: (α) η AEGEAN πουλάει μίλια 25 € / 1.000 (μέχρι 50.000 τον χρόνο) → πάνω από αυτό = εξαιρετική.
     (β) Όροι Miles+Bonus: τα μίλια για πρόσθετες υπηρεσίες εξαργυρώνονται «200 award miles per 1€» = 5 € / 1.000 → κάτω από αυτό
     παίρνεις λιγότερα από όσα θα έπαιρνες σε πρόσθετες υπηρεσίες. Μόνο το όριο 10 € είναι δικός μας πρακτικός κανόνας.
     Όροι, κεφ. 4: «Award Miles do not expire» → τα μίλια εξαργύρωσης δεν λήγουν (έλεγχος 23/10/2026). */
  const valueBands = {
    buyPrice: 25, buySource: 'ae-buy-miles', servicesPrice: 5, servicesSource: 'ae-terms', checked: '2026-10-23',
    bands: [
      { min: -Infinity, key: 'no', label: 'Δεν συμφέρει', text: 'Πληρώνεις περισσότερα με μίλια από ό,τι με χρήματα. Αγόρασε το εισιτήριο με χρήματα.' },
      { min: 0, key: 'low', label: 'Χαμηλή αξία', text: 'Γλιτώνεις λίγα για πολλά μίλια. Τα μίλια εξαργύρωσης δεν λήγουν, οπότε καλύτερα κράτα τα για άλλο ταξίδι.' },
      { min: 5, key: 'mid', label: 'Μέτρια αξία', text: 'Δεν είναι κακή, αλλά ψάξε και άλλες ημερομηνίες· συχνά θέλουν λιγότερα μίλια.' },
      { min: 10, key: 'good', label: 'Καλή εξαργύρωση', text: 'Τα μίλια σου πιάνουν καλή τιμή. Αξίζει να τα χρησιμοποιήσεις.' },
      { min: 25, key: 'top', label: 'Εξαιρετική εξαργύρωση', text: 'Τα μίλια σου αξίζουν εδώ περισσότερο απ’ όσο κοστίζει να τα αγοράσεις από την AEGEAN (25 € τα 1.000). Κλείσ’ το!' }
    ]
  };
  const observedAwards = [
    { a: 'CHQ', b: 'NYC', oneWay: [50000, 50000], rtTaxes: [551.18, 743.70], dates: '22/11 – 1/12/2026', checked: '2026-10-23', sources: ['ae-search-2026-10-23'] },
    { a: 'ATH', b: 'CDG', oneWay: [15000, 25000], rtTaxes: [104.23, 126.83], dates: '31/10 – 8/11/2026', checked: '2026-10-23', sources: ['ae-search-2026-10-23'] }
  ];
  /* Προορισμοί που δεν εξυπηρετεί η AEGEAN: εξαργύρωση σε συνεργάτη Star Alliance, με πίνακα ζωνών (όχι απόσταση).
     United, ζώνη «Ευρώπη & Β. Αφρική → Βόρεια Αμερική», μετ' επιστροφής: Economy 70.000, Business 110.000.
     Η σελίδα λέει ότι η μονή διαδρομή είναι η μισή τιμή, αλλά δείχνει και δεύτερο πίνακα μονής Business 40.000 → αντίφαση, «προς έλεγχο». */
  const partnerDests = [
    { code: 'US', city: 'ΗΠΑ (οποιαδήποτε πόλη)', airline: 'United Airlines', hub: 'ATH', sources: ['ae-united-award'], status: 'confirmed', check: 'reread', checked: '2026-10-23',
      zone: 'Ευρώπη & Β. Αφρική → Βόρεια Αμερική', roundTrip: { eco: 70000, business: 110000 },
      conflict: { business: 'Στην ίδια σελίδα υπάρχει και πίνακας μονής διαδρομής με Business 40.000. Δεν λέει πότε ισχύει ο καθένας.' },
      note: 'Η United πετά από την Αθήνα για ΗΠΑ. Η τιμή είναι ίδια για όλες τις πόλεις των ΗΠΑ (ζώνη). Οι θέσεις με μίλια δίνονται βάσει διαθεσιμότητας.' }
  ];

  /* Πανελλαδικές μέσες τιμές λιανικής (€/λίτρο, με ΦΠΑ), ημερήσιο δελτίο του Παρατηρητηρίου Τιμών Υγρών Καυσίμων.
   * Το δελτίο δεν δίνει τιμές για 98 οκτανίων ή premium diesel· εκεί ο χρήστης βάζει την τιμή της αντλίας. */
  const fuelPrices = {
    date: '2026-12-23', sources: ['fuelprices-daily'], checked: '2026-12-28',
    prices: { u95: 1.890, u100: 2.181, diesel: 1.798, lpg: 1.293 },
    labels: { u95: 'Αμόλυβδη 95', u100: 'Αμόλυβδη 100', diesel: 'Diesel κίνησης', lpg: 'Υγραέριο κίνησης' },
    /* Εκτιμήσεις ΔΙΚΕΣ ΜΑΣ (όχι επίσημες) για καύσιμα που δεν έχει το δελτίο. Απόφαση Νίκου 23/10/2026.
       98: μέσος όρος 95 και 100. Ενισχυμένο diesel: diesel + η μισή διαφορά 95→100. Πάντα «εκτίμηση», ο χρήστης τη διορθώνει. */
    estimates: {
      u98: { label: 'Αμόλυβδη 98', rule: 'avg', of: ['u95', 'u100'], text: 'μέσος όρος της 95 και της 100' },
      pdiesel: { label: 'ενισχυμένο Diesel', rule: 'plusHalfGap', base: 'diesel', gap: ['u95', 'u100'], text: 'τιμή Diesel + η μισή διαφορά 95 → 100' },
      /* Πετρέλαιο θέρμανσης: σταθερή τιμή, ΔΕΝ ενημερώνεται αυτόματα από τον πρωινό έλεγχο (01/12/2026). */
      heating: { label: 'Πετρέλαιο θέρμανσης', rule: 'fixed', price: 1.361, date: '2026-11-29', text: 'μέση πανελλαδική τιμή κατ’ οίκον, δελτίο 29/11/2026', sources: ['heating-avg-2911'] }
    }
  };

  /* Μετατροπές πόντων άλλων προγραμμάτων σε μίλια Miles+Bonus. */
  const conversions = [
    { id: 'alpha-premium', from: 'Alpha Bank Bonus – Aegean Bonus Visa Premium', to: 'mb', basePoints: 4, baseMiles: 5, multipleOf: 4, min: 4, max: null,
      annualCap: '200.000 πόντοι ανά περίοδο 1 Νοε – 31 Οκτ', status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['alpha-premium'],
      note: 'Μετατροπή σε πολλαπλάσια των 4 πόντων.' },
    { id: 'alpha-credit', from: 'Alpha Bank Bonus – Aegean Bonus Visa (πιστωτική)', to: 'mb', basePoints: 4, baseMiles: 4, multipleOf: 4, min: 4, max: null,
      annualCap: '100.000 πόντοι ανά περίοδο 1 Νοε – 31 Οκτ', status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['alpha-credit'], note: 'Μετατροπή σε πολλαπλάσια των 4 πόντων, μόνο για πόντους των τελευταίων 12 μηνών.' },
    { id: 'alpha-debit', from: 'Alpha Bank Bonus – Aegean Bonus Visa Debit', to: 'mb', basePoints: 4, baseMiles: 2, multipleOf: 4, min: 4, max: null,
      annualCap: '50.000 πόντοι για 1/11/2026 – 31/10/2027 (το παλιό όριο 15.000 ισχύει έως 31/10/2026)', status: 'confirmed', check: 'reread', checked: '2026-12-30', sources: ['alpha-debit-gr', 'alpha-debit', 'alpha-mp-aegean', 'ae-abv'], note: 'Μετατροπή σε πολλαπλάσια των 4 πόντων.' },
    { id: 'bpme', from: 'BPme', to: 'mb', basePoints: 1, baseMiles: 1, multipleOf: 1, packages: [2000, 3000, 5000, 10000], min: 2000, max: null,
      annualCap: 'Έως 10.000 πόντοι BPme τον χρόνο (ημερολογιακό έτος)', annualCapPoints: 10000, status: 'confirmed', check: 'reread', checked: '2026-12-11', sources: ['ae-bp', 'bp-aegean-terms', 'bp-aegean'],
      note: 'Όσοι πόντοι περισσεύουν πάνω από τις 10.000 τον χρόνο δεν γίνονται μίλια. Το όριο των 45.000 μιλίων/έτος αφορά τη μετατροπή μιλίων σε κουπόνι.' },
    { id: 'eko-gr', from: 'EKO Smile (Ελλάδα)', to: 'mb', basePoints: 1, baseMiles: 1, multipleOf: 1, packages: [2000, 3000, 5000, 10000], min: 2000, max: null,
      annualCap: 'Έως 10.000 πόντοι EKO Smile τον χρόνο', annualCapPoints: 10000, status: 'confirmed', check: 'reread', checked: '2026-12-11', sources: ['ae-eko', 'eko-aegean-terms'],
      note: 'Το όριο των 45.000 μιλίων/έτος αφορά την αντίστροφη μετατροπή μιλίων σε πόντους EKO.' },
    { id: 'marriott', from: 'Marriott Bonvoy', to: 'mb', basePoints: 3, baseMiles: 1, multipleOf: 3, min: 3000, max: 240000,
      annualCap: '3.000–240.000 πόντοι την ημέρα· ετήσιο όριο δεν αναφέρεται', status: 'confirmed', check: 'reread', checked: '2026-12-11', sources: ['ae:marriott', 'marriott-p2m'],
      note: 'Επιπλέον 5.000 μίλια για κάθε 60.000 πόντους ανά μεταφορά (δεν περιλαμβάνονται αυτόματα στον υπολογισμό· πρόσθεσέ τα ως bonus αν μεταφέρεις ακριβώς 60.000).' },
    { id: 'accor', from: 'ALL – Accor Live Limitless', to: 'mb', basePoints: 2000, baseMiles: 1000, multipleOf: 2000, min: 2000, max: null,
      annualCap: 'Δεν αναφέρεται', status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['ae:accor'],
      note: 'Μετατροπή ανά 2.000 πόντους. Με αυτόματη μετατροπή από το προφίλ ALL: 2 πόντοι = 1 μίλι.' },
    { id: 'heathrow', from: 'Heathrow Rewards', to: 'mb', basePoints: 250, baseMiles: 250, multipleOf: 250, min: 250, max: 10000,
      annualCap: 'Έως 10.000 πόντοι την ημέρα', status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['ae:heathrow'],
      note: 'Πολλαπλάσια των 250. Ίδιο όνομα στους δύο λογαριασμούς. Πίστωση έως 15 ημέρες.' }
  ];

  /* Προσφορές. Ληγμένες φεύγουν από την ενεργή προβολή και μένουν στο ιστορικό (βλ. offerStatus στο calc.js).
   * kind: 'earn_bonus' (περισσότερα μίλια) | 'redeem_deal' (καλύτερη εξαργύρωση) */
  const intersportId = (alphaPartners.find((p) => p.name === 'Intersport') || {}).id;
  const offers = [
    { id: 'alpha-new-premium-26', title: 'Νέα Aegean Bonus Visa Premium: 8.000 μίλια με την ενεργοποίηση', partner: 'Alpha Bank · AEGEAN Miles+Bonus', kind: 'card_welcome', cardId: 'premium', miles: 8000,
      desc: 'Αν βγάλεις νέα πιστωτική Aegean Bonus Visa Premium, παίρνεις 8.000 μίλια Miles+Bonus μόλις την ενεργοποιήσεις, και επιπλέον 3.000 πόντους Bonus. Οι 3.000 πόντοι ΔΕΝ μετατρέπονται σε μίλια.',
      start: null, end: '2026-11-30', endNote: 'Αίτηση έως 30/11/2026 · έκδοση κάρτας έως 7/12/2026',
      action: 'Αίτηση online ή σε κατάστημα της Alpha Bank, έκδοση έως 7/12/2026 και ενεργοποίηση.',
      limits: 'Οι 3.000 πόντοι Bonus πιστώνονται έως 20/12/2026 και δεν γίνονται μίλια. Η σελίδα δεν αναφέρει ελάχιστες αγορές.',
      status: 'confirmed', check: 'reread', checked: '2026-11-18', sources: ['alpha-new-premium'] },
    { id: 'alpha-new-credit-26', title: 'Νέα Aegean Bonus Visa: 5.000 μίλια με την ενεργοποίηση', partner: 'Alpha Bank · AEGEAN Miles+Bonus', kind: 'card_welcome', cardId: 'credit', miles: 5000,
      desc: 'Αν βγάλεις νέα πιστωτική Aegean Bonus Visa, παίρνεις 5.000 μίλια Miles+Bonus με την ενεργοποίηση, και επιπλέον 3.000 πόντους Bonus. Οι 3.000 πόντοι ΔΕΝ μετατρέπονται σε μίλια.',
      start: null, end: '2026-11-30', endNote: 'Αίτηση έως 30/11/2026 · έκδοση κάρτας έως 7/12/2026',
      action: 'Αίτηση online ή σε κατάστημα της Alpha Bank, έκδοση έως 7/12/2026 και ενεργοποίηση.',
      limits: 'Οι 3.000 πόντοι Bonus πιστώνονται έως 20/12/2026 και δεν γίνονται μίλια.',
      status: 'confirmed', check: 'reread', checked: '2026-11-18', sources: ['alpha-new-credit'] },
    { id: 'intersport-x2-oct26', title: 'INTERSPORT: διπλοί πόντοι Bonus στα καταστήματα', partner: 'INTERSPORT · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: intersportId, pointsPerEuro: 4,
      short: 'Μόνο στα φυσικά καταστήματα, έως 31/10/2026.',
      desc: 'Στα φυσικά καταστήματα INTERSPORT οι πόντοι Bonus γίνονται ×2: 2 × 2 = 4 πόντοι ανά €.',
      start: '2026-10-15', end: '2026-10-31', endNote: '15/10 – 31/10/2026',
      action: 'Αγορά σε φυσικό κατάστημα INTERSPORT με κάρτα Bonus. Όχι online.',
      limits: 'Δεν συνδυάζεται με άλλες προσφορές· οι πόντοι δεν πολλαπλασιάζονται περαιτέρω.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-intersport'] },
    /* Προστέθηκε 27/11/2026 (ΟΚ Νίκου «Β»). Πηγή: email της Wolt (στιγμιότυπο Νίκου 27/11 10:45). 28/11: + ανακοίνωση AEGEAN wolt_black_friday26 (χωρίς ημερομηνίες), ΟΚ Νίκου. */
    { id: 'wolt-x3-bf26', title: 'Wolt: 3 μίλια Miles+Bonus ανά € (Black Friday)', partner: 'Wolt · AEGEAN Miles+Bonus', kind: 'earn_bonus',
      short: 'Μόνο με Wolt+ και συνδεδεμένο λογαριασμό Miles+Bonus, 27/11–30/11/2026.',
      desc: 'Από 27 έως 30/11/2026 κερδίζεις 3 μίλια εξαργύρωσης Miles+Bonus για κάθε 1 € σε επιλέξιμες παραγγελίες με Wolt+, αντί για το κανονικό 1 μίλι/€. Παράδειγμα: παραγγελία 30 € → 90 μίλια αντί για 30.',
      start: '2026-11-27', end: '2026-11-30', endNote: 'μόνο με Wolt+',
      action: 'Παραγγελία στη Wolt με ενεργό Wolt+ και αριθμό μέλους Miles+Bonus στο «Loyalty Cards».',
      limits: 'Το email δεν εξηγεί ποιες παραγγελίες είναι «επιλέξιμες». Κανονικά μίλια κερδίζονται μόνο όταν εφαρμόζονται τα οφέλη Wolt+ στο checkout. Το ×3 το επιβεβαιώνει και η AEGEAN (ανακοίνωση 27/11/2026), αλλά οι ημερομηνίες 27–30/11 υπάρχουν μόνο στο email της Wolt.',
      status: 'confirmed', check: 'reread', checked: '2026-11-28', sources: ['ae-wolt-bf26', 'wolt-bf-email-26', 'ae:wolt'] },
    /* Προστέθηκε 27/11/2026 (ΟΚ Νίκου «Β»), από τους όρους της bp (PDF 24/11/2026). Δεν μπαίνει στον υπολογιστή καυσίμων (εκεί μόνο η προσφορά 98/100). */
    { id: 'bp-diesel-tue-thu', title: 'bp: πόντοι BPme στο Diesel κάθε Τρίτη και Πέμπτη', partner: 'bp', kind: 'fuel_points',
      short: 'Τρίτη: διπλάσιοι πόντοι σε bp Diesel · Πέμπτη: 8 πόντοι/λίτρο σε bp Ultimate Diesel · 24/11/2026–07/01/2027.',
      desc: 'Κάθε Τρίτη, διπλάσιοι πόντοι BPme ανά λίτρο σε bp Diesel (με τον βασικό κανόνα 1 πόντος/λίτρο, δηλαδή 2· οι όροι δεν γράφουν τον βασικό αριθμό). Κάθε Πέμπτη, 8 πόντοι BPme ανά λίτρο σε bp Ultimate Diesel, αντί για 2. Οι πόντοι BPme μετατρέπονται σε μίλια Miles+Bonus σε πακέτα· δεν είναι άμεσα μίλια.',
      start: '2026-11-24', end: '2027-01-07', endNote: '24/11/2026 – 07/01/2027, μόνο Τρίτη (Diesel) και Πέμπτη (Ultimate Diesel) (παράταση· όροι v3: έως 07/01/2027 23:59)',
      action: 'Ανεφοδιασμός σε συμμετέχον πρατήριο bp, με την κάρτα BPme (ψηφιακή ή φυσική).',
      limits: 'Έως 250 λίτρα την ημέρα με τους πόντους της προσφοράς (όροι v3)· για ό,τι περισσεύει, οι κανονικοί πόντοι BPme. Δεν συνδυάζεται με άλλες προσφορές για το ίδιο προϊόν. Η bp μπορεί να εξαιρέσει πρατήρια ή να αλλάξει/διακόψει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-25', sources: ['bp-diesel-promo-terms', 'bp-diesel-promo'] },
    /* Προστέθηκε 28/11/2026 (ΟΚ Νίκου), από τη σελίδα «μεγάλος συνεργάτης AEGEAN» της Alpha. Εξαργύρωση πόντων Alpha, όχι μίλια. */
    { id: 'alpha-aegean-coupons-26', title: 'Κουπόνια AEGEAN με πόντους Bonus: 5.000 πόντοι = 10 €', partner: 'AEGEAN · Alpha Bank Bonus', kind: 'redeem_deal',
      short: 'Κουπόνια 10 / 30 / 60 € για πτήσεις AEGEAN και Olympic Air, με πόντους Alpha Bonus από το Bonus app.',
      desc: 'Από το Bonus app ανταλλάσσεις πόντους Alpha Bonus με κουπόνι έκπτωσης για κράτηση στην AEGEAN: 5.000 πόντοι = 10 €, 15.000 = 30 €, 30.000 = 60 € (1 πόντος = 0,2 λεπτά). Σύγκριση: με Aegean Bonus Visa πιστωτική 1 πόντος γίνεται 1 μίλι· αν τα μίλιά σου αξίζουν πάνω από 2 € τα 1.000, η μετατροπή σε μίλια βγαίνει καλύτερα.',
      start: '2026-10-01', end: '2026-12-31', endNote: 'Κουπόνια και κρατήσεις έως 31/12/2026 · πτήσεις έως 31/05/2027',
      action: 'Bonus app → εξαργύρωση πόντων σε κουπόνι AEGEAN → κράτηση στο aegeanair.com με το κουπόνι.',
      limits: 'Ισχύουν ξεχωριστοί όροι εξαργύρωσης κουπονιών στη σελίδα της Alpha. Οι συνεργάτες μπορούν να ανακαλέσουν ή να αλλάξουν τις προσφορές πριν λήξουν.',
      status: 'confirmed', check: 'reread', checked: '2026-11-28', sources: ['alpha-major-aegean-el'] },
    { id: 'bp-98-100-weekend', title: 'bp: 8 πόντοι BPme ανά λίτρο σε 98 και 100', partner: 'bp', kind: 'fuel_points', calc: 'fuel:bp',
      desc: 'Κάθε Παρασκευή, Σάββατο και Κυριακή παίρνεις 8 πόντους BPme ανά λίτρο σε bp Super Unleaded 98 ή bp Ultimate Unleaded 100, αντί για 2 ή 3. Οι πόντοι BPme μετατρέπονται σε μίλια Miles+Bonus σε πακέτα.',
      start: '2026-10-16', end: '2027-01-10', endNote: 'Από 16/10/2026 έως 10/01/2027, μόνο Παρ–Σαβ–Κυρ (παράταση· όροι v4: έως 10/01/2027 23:59)',
      action: 'Πλήρωσε σε συμμετέχον πρατήριο bp και δείξε την κάρτα BPme (ψηφιακή ή φυσική).',
      limits: 'Ισχύουν τα όρια του BPme: έως 2 συναλλαγές την ημέρα και 8 τον μήνα.',
      status: 'confirmed', check: 'reread', checked: '2026-12-25', sources: ['bp-promo-98-100-terms', 'bp-promo-98-100'] },
    { id: 'kotsovolos-x5-airport', title: 'Κωτσόβολος Αεροδρόμιο: πόντοι Bonus ×5 τις Κυριακές', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 20,
      short: 'Μόνο Κυριακή, μόνο στο κατάστημα του Αεροδρομίου Ελ. Βενιζέλος, έως 25/10/2026.',
      desc: 'Κάθε Κυριακή, στο κατάστημα Κωτσόβολος του Αεροδρομίου Ελ. Βενιζέλος, οι πόντοι Bonus γίνονται ×5: 4 × 5 = 20 πόντοι ανά €.',
      start: '2026-05-31', end: '2026-10-25', endNote: 'Κάθε Κυριακή έως 25/10/2026',
      action: 'Αγορά στο φυσικό κατάστημα του Αεροδρομίου, Κυριακή, με κάρτα Bonus.',
      limits: 'Οι προσφορές συλλογής «δεν συνδυάζονται με άλλες παράλληλες προσφορές συλλογής πόντων». Η επιχείρηση μπορεί να αλλάξει ή να ανακαλέσει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-kotsovolos'] },
    { id: 'kotsovolos-x5-thess', title: 'Κωτσόβολος Τσιμισκή 43 (Θεσσαλονίκη): πόντοι Bonus ×5 τις Κυριακές', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 20,
      short: 'Μόνο Κυριακή, μόνο στο κατάστημα Τσιμισκή 43, έως 25/10/2026.',
      desc: 'Κάθε Κυριακή, στο κατάστημα Κωτσόβολος Τσιμισκή 43 στη Θεσσαλονίκη, οι πόντοι Bonus γίνονται ×5: 4 × 5 = 20 πόντοι ανά €.',
      start: '2026-05-31', end: '2026-10-25', endNote: 'Κάθε Κυριακή έως 25/10/2026',
      action: 'Αγορά στο φυσικό κατάστημα Τσιμισκή 43, Κυριακή, με κάρτα Bonus.',
      limits: 'Δεν συνδυάζεται με άλλες παράλληλες προσφορές συλλογής πόντων. Η επιχείρηση μπορεί να αλλάξει ή να ανακαλέσει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-kotsovolos'] },
    { id: 'kotsovolos-neff', title: 'Κωτσόβολος: 1€ = 50 πόντοι σε εντοιχιζόμενες συσκευές NEFF', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 50,
      short: 'Μόνο για εντοιχιζόμενες συσκευές NEFF, έως 29/10/2026.',
      desc: 'Αγορά εντοιχιζόμενης συσκευής NEFF στον Κωτσόβολο με κάρτα Bonus της Alpha: 50 πόντοι ανά € αντί για 4.',
      start: null, end: '2026-10-29', endNote: 'Έως 29/10/2026',
      action: 'Αγορά εντοιχιζόμενης συσκευής NEFF με κάρτα Bonus.',
      limits: 'Δεν συνδυάζεται με άλλες παράλληλες προσφορές συλλογής πόντων. Η επιχείρηση μπορεί να αλλάξει ή να ανακαλέσει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-kotsovolos'] },
    { id: 'kotsovolos-aeg-electrolux', title: 'Κωτσόβολος: 1€ = 50 πόντοι σε συσκευές κουζίνας AEG και Electrolux', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 50,
      short: 'Μόνο εντοιχιζόμενες και ελεύθερες συσκευές κουζίνας AEG και Electrolux, 30/10–12/11/2026.',
      desc: 'Αγορά εντοιχιζόμενης ή ελεύθερης συσκευής κουζίνας AEG ή Electrolux από τον Κωτσόβολο με κάρτα Bonus της Alpha: 50 πόντοι ανά € αντί για 4, με βάση την τιμή που αναγράφεται στο προϊόν. Οι πόντοι πιστώνονται στις 4/12/2026, αρκεί να έχεις παραλάβει το προϊόν έως 26/11/2026.',
      start: '2026-10-30', end: '2026-11-12', endNote: '30/10–12/11/2026',
      action: 'Αγορά συσκευής κουζίνας AEG ή Electrolux με κάρτα Bonus.',
      limits: 'Δεν ισχύει σε επιστροφή προϊόντος ή ακύρωση συναλλαγής. Δεν συνδυάζεται με άλλες προσφορές και οι πόντοι δεν πολλαπλασιάζονται. Η επιχείρηση μπορεί να αλλάξει ή να ανακαλέσει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-10-30', sources: ['alpha-bonus-app-kotsovolos-aeg'] },
    /* Προστέθηκε 11/11/2026 με έγκριση Νίκου, από τη σελίδα της Alpha (διαβάστηκε 11/11/2026). */
    { id: 'kotsovolos-40-nov26', title: 'Κωτσόβολος: 1€ = 40 πόντοι Bonus σε οικιακά και τεχνολογία', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 40,
      short: 'Οικιακά και τεχνολογία, σε καταστήματα, online και τηλεφωνικά, από Τετάρτη 11/11 (10:00) έως Κυριακή 15/11/2026 (23:59).',
      desc: 'Για αγορές οικιακών και προϊόντων τεχνολογίας στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha, 1 € δίνει 40 πόντους Bonus αντί για 4. Ισχύει στα φυσικά καταστήματα, στο kotsovolos.gr, τηλεφωνικά (210 289 9999) και για επαγγελματίες (b2b.kotsovolos.gr, 210 289 9800). Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας.',
      start: '2026-11-11', end: '2026-11-15', endNote: '11/11 (10:00) – 15/11/2026 (23:59)',
      action: 'Αγορά οικιακών ή προϊόντων τεχνολογίας στον Κωτσόβολο με κάρτα Bonus, μέσα στις ημέρες της προσφοράς.',
      limits: 'Δεν συνδυάζεται με άλλες προσφορές συλλογής πόντων Bonus και οι πόντοι δεν πολλαπλασιάζονται. Η σελίδα δεν γράφει ελάχιστο ή μέγιστο ποσό, ούτε πότε πιστώνονται οι πόντοι. Η επιχείρηση μπορεί να αλλάξει ή να ανακαλέσει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-11-11', sources: ['alpha-kotsovolos-40'] },
    /* Προστέθηκε 16/11/2026 (αίτημα Νίκου) από την επίσημη σελίδα AEGEAN (δημοσίευση 11/11/2026, διαβάστηκε 16/11/2026). */
    { id: 'aegean-convert-25-nov26', title: 'AEGEAN: +25% μίλια στη μετατροπή πόντων Bonus online', partner: 'AEGEAN Miles+Bonus · Alpha Bank Bonus', kind: 'earn_bonus',
      short: 'Μόνο online (aegeanair.com ή εφαρμογή AEGEAN), μόνο για την κύρια κάρτα, 16/11–25/11/2026 (παράταση από 23/11).',
      desc: 'Αν μετατρέψεις πόντους Bonus σε μίλια online στο aegeanair.com ή στην εφαρμογή AEGEAN, παίρνεις 25% επιπλέον μίλια πάνω στα μίλια που μετατρέπονται. Αναλογίες στη σελίδα: Premium 4 πόντοι = 5 μίλια, Aegean Bonus Visa 4 = 4, παλιά πιστωτική Aegean Bonus Visa 4 = 3, Debit 4 = 2. Στο πεδίο «Bonus μετατροπής» της καρτέλας Μετατροπή βάλε 25 και λήξη 25/11/2026.',
      start: '2026-11-16', end: '2026-11-25', endNote: '16/11 – 25/11/2026 (23:59, ώρα Ελλάδας· παράταση από 23/11)',
      action: 'Μετατροπή πόντων Bonus σε μίλια ONLINE (aegeanair.com ή εφαρμογή AEGEAN), με την κύρια κάρτα.',
      limits: 'Ελάχιστο 4 πόντοι, σε πολλαπλάσια του 4. Ανώτατο δεν αναφέρεται. Τα επιπλέον μίλια πιστώνονται 15 εργάσιμες μετά τη λήξη. Η σελίδα δεν λέει αν η μετατροπή μετράει στο ετήσιο όριο της κάρτας (προς έλεγχο).',
      status: 'confirmed', check: 'reread', checked: '2026-11-23', sources: ['ae-abv-online-25'] },
    /* Προστέθηκε 16/11/2026 (αίτημα Νίκου) από τη σελίδα της Alpha (διαβάστηκε 16/11/2026). Κλίμακα ανά αξία προϊόντος, όχι «πόντοι ανά €»: δεν μπαίνει στον υπολογιστή (kind 'alpha_tiers'). Πόντοι Alpha Bonus, όχι μίλια. */
    { id: 'kotsovolos-samsung-tv-nov26', title: 'Κωτσόβολος: έως 100.000 πόντοι Bonus με τηλεόραση Samsung', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_tiers', alphaPartner: 'kotsovolos',
      short: 'Τηλεοράσεις Samsung, πόντοι ανά αξία προϊόντος (5.000 έως 100.000), 16/11–28/11/2026.',
      desc: 'Αγορά τηλεόρασης Samsung στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha. Πόντοι Bonus ανά αξία: έως 799,99 € = 5.000 · 800–999,99 € = 10.000 · 1.000–1.499,99 € = 25.000 · 1.500–1.999,99 € = 60.000 · από 2.000 € = 100.000. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας.',
      start: '2026-11-16', end: '2026-11-28', endNote: '16/11 – 28/11/2026 (αγορές)',
      action: 'Αγορά τηλεόρασης Samsung σε φυσικό κατάστημα Κωτσόβολος, στο kotsovolos.gr ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Οι πόντοι πιστώνονται στις 18/12/2026, αρκεί να έχεις παραλάβει το προϊόν έως 12/12/2026. Η αξία υπολογίζεται με την τιμή που αναγράφεται στο προϊόν. Δεν ισχύει σε επιστροφή ή ακύρωση, δεν συνδυάζεται με άλλες προσφορές και οι πόντοι δεν πολλαπλασιάζονται. Η σελίδα δεν γράφει ώρες.',
      status: 'confirmed', check: 'reread', checked: '2026-11-16', sources: ['alpha-samsung-kotsovolos'] },
    /* Προστέθηκε 24/11/2026 από τον ημερήσιο έλεγχο (νέα του Bonus, Alpha), με ΟΚ Νίκου· η σελίδα διαβάστηκε 24/11/2026. */
    { id: 'hondos-10-nov26', title: 'Hondos Center: 10 πόντοι Bonus ανά €', partner: 'Hondos Center · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'hondos', pointsPerEuro: 10,
      short: 'Καταστήματα Hondos Center και hondoscenter.com, προϊόντα ομορφιάς και μόδας, 23/11–29/11/2026.',
      desc: 'Σε προϊόντα ομορφιάς και μόδας στα Hondos Center ή στο hondoscenter.com, με οποιαδήποτε κάρτα Bonus της Alpha, 1 € δίνει 10 πόντους Bonus αντί για 4. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· το Hondos Center δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας.',
      start: '2026-11-23', end: '2026-11-29', endNote: '23/11–29/11/2026',
      action: 'Αγορά προϊόντων ομορφιάς ή μόδας στα Hondos Center ή στο hondoscenter.com με κάρτα Bonus.',
      limits: 'Δεν συνδυάζεται με άλλες ενέργειες συλλογής πόντων Bonus. Η σελίδα δεν αναφέρει ανώτατο όριο ούτε πότε πιστώνονται οι πόντοι.',
      status: 'confirmed', check: 'reread', checked: '2026-11-24', sources: ['alpha-hondos-10'] },
    /* Προστέθηκε 26/11/2026 από την εφαρμογή Bonus (screenshot Νίκου). 14:34: κανάλια επιβεβαιωμένα από screenshot της σελίδας alpha.gr (το εργαλείο ανάγνωσης παίρνει σφάλμα). ΟΚ Νίκου. */
    /* Προστέθηκε 29/11/2026 21:05 από το kotsovolos.gr (ΟΚ Νίκου)· όροι από kotsovolos.gr/pages/alpha-bonus 21:08. */
    /* Προστέθηκαν 01/12/2026 (ΟΚ Νίκου «α», 11:05). Βρέθηκαν από τον έλεγχο στο el.about.aegeanair.com/media-center/nea/ και ξαναδιαβάστηκαν. */
    { id: 'ae-xmas26-redeem', title: 'Χριστούγεννα Miles+Bonus: 30% λιγότερα μίλια σε attica, Duty Free, IKEA, ΔΕΗ, Hertz · νέο: Marks & Spencer 210 μίλια/€', partner: 'AEGEAN Miles+Bonus', kind: 'redeem_deal',
      short: 'Εξαργύρωση μιλίων με 210 μίλια/€ (attica, Hellenic Duty Free, IKEA, Marks & Spencer από 04/12) ή 200 μίλια/€ (ΔΕΗ, Hertz), 01–31/12/2026. Με 2 διαφορετικούς συνεργάτες: κωδικός 20% για πτήσεις.',
      desc: 'Έως 31/12/2026 τα μίλια Miles+Bonus εξαργυρώνονται με λιγότερα μίλια ανά ευρώ: attica 210 μίλια/€ (ελάχ. 1.500, έως 50% της αξίας, καταστήματα έως 31/12 20:00 και atticadps.gr έως 23:59) · Hellenic Duty Free 210 μίλια/€ (και Reserve & Collect έως 6 ώρες πριν την αναχώρηση) · IKEA 210 μίλια/€ (ελάχ. 1.500, όχι όλη η αξία, καταστήματα και IKEA.gr) · Marks & Spencer 210 μίλια/€ (καταστήματα στην Ελλάδα, 04/12 09:00 – 31/12 21:00, με τον αριθμό μέλους πριν την πληρωμή) · ΔΕΗ 200 μίλια/€ (ελάχ. 1.600, λογαριασμοί μέσω myΔΕΗ, έως 31/12 12:00) · Hertz 200 μίλια/€ (κράτηση 01–31/12 στο rentacar.aegeanair.com, παραλαβή έως 31/03/2027, μόνο βασική τιμή). Αν εξαργυρώσεις σε τουλάχιστον 2 διαφορετικούς συνεργάτες, παίρνεις κωδικό 20% έκπτωση στον ναύλο για πτήσεις AEGEAN και Olympic Air (Economy, κράτηση έως 31/03/2027, ταξίδι έως 31/12/2027· ο κωδικός πιστώνεται στον λογαριασμό Miles+Bonus έως 31/01/2027). Σύγκριση αξίας: 210 μίλια = 1 € σημαίνει περίπου 4,8 € ανά 1.000 μίλια, ενώ ένα εισιτήριο εσωτερικού με 5.000 μίλια συνήθως αξίζει πολύ περισσότερο.',
      start: '2026-12-01', end: '2026-12-31', endNote: 'έως 31/12/2026 (ΔΕΗ έως 31/12 12:00, καταστήματα attica έως 20:00, Marks & Spencer έως 21:00)',
      action: 'Εξαργύρωσε μίλια στον συνεργάτη δίνοντας τον αριθμό μέλους Miles+Bonus. Για τον κωδικό 20%: εξαργύρωση σε 2 διαφορετικούς συνεργάτες μέσα στον Δεκέμβριο.',
      limits: 'Ο κωδικός 20%: μόνο ναύλος (όχι φόροι), μόνο online, όχι codeshare, όχι εισιτήρια με μίλια ή Miles+Cash, όχι PayPal, όχι με άλλη προσφορά. Ισχύουν και οι όροι κάθε συνεργάτη.',
      status: 'confirmed', check: 'reread', checked: '2026-12-28', sources: ['ae-xmas26'] },
    { id: 'ae-xmas26-booking', title: 'Booking.com: 4 μίλια Miles+Bonus ανά € (x2) έως 15/12', partner: 'Booking.com · AEGEAN Miles+Bonus', kind: 'earn_bonus',
      short: 'Διπλάσια μίλια: 4 μίλια/€ αντί για 2, έως 20.000 μίλια (5.000 €), 01–15/12/2026 από τον σύνδεσμο της AEGEAN.',
      desc: 'Στη χριστουγεννιάτικη προσφορά Miles+Bonus το Booking.com, μόνο από 01.12.2026 00:01 έως 15.12.2026 23:59 (ώρα CET· η υπόλοιπη προσφορά τρέχει έως 31/12), δίνει x2 μίλια: 4 μίλια για κάθε 1 € του κόστους διανυκτερεύσεων, αντί για τα κανονικά 2. Η σελίδα γράφει «x2» στην εισαγωγή και «τετραπλάσια του κόστους» στους όρους· τα δύο συμφωνούν, γιατί το ανώτατο όριο 20.000 μίλια αντιστοιχεί σε 5.000 € (20.000 ÷ 5.000 = 4 μίλια/€). Παράδειγμα: διαμονή 250 € (χωρίς φόρους) → 1.000 μίλια αντί για 500.',
      start: '2026-12-01', end: '2026-12-15', endNote: 'έως 15/12/2026, 23:59 ώρα CET',
      action: 'Κράτηση από το ίδιο το μέλος μέσω του συνδέσμου της AEGEAN για το Booking.com, με τον αριθμό μέλους Miles+Bonus.',
      limits: 'Έως 20.000 μίλια ανά μέλος (5.000 €). Τα μίλια πιστώνονται μόνο αν η διαμονή καταχωρηθεί έως 5 εβδομάδες μετά την αναχώρηση, με ίδιο ονοματεπώνυμο. Αν μείνεις λιγότερες νύχτες από την κράτηση, δεν πιστώνονται μίλια. Φόροι, τέλη και άλλες μη επιλέξιμες χρεώσεις δεν μετράνε. Το «x2 = πάνω στα κανονικά 2 μίλια/€» είναι δικός μας συμπερασμός από το ανώτατο όριο· η σελίδα δεν το γράφει ρητά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-05', sources: ['ae-xmas26', 'ae:booking'] },
    { id: 'ae-boc-dec26', title: 'Aegean Mastercard Τράπεζας Κύπρου: +30% μίλια και κωδικός 30%', partner: 'Τράπεζα Κύπρου · AEGEAN Miles+Bonus', kind: 'earn_bonus',
      short: 'Μόνο για κατόχους Aegean Mastercard της Τράπεζας Κύπρου (όχι κάρτες Alpha). Αγορές 01–31/12/2026.',
      desc: 'Οι κάτοχοι Aegean Mastercard της Τράπεζας Κύπρου παίρνουν επιπλέον 30% μίλια εξαργύρωσης στα μίλια από τις αγορές τους και κωδικό 30% έκπτωση για πτήση AEGEAN (κράτηση 30/01–30/04/2027, ταξίδι 30/01–31/12/2027, Economy, μόνο ναύλος, online). Δεν αφορά τις κάρτες Aegean Bonus Visa της Alpha Bank.',
      start: '2026-12-01', end: '2026-12-31', endNote: 'αγορές έως 31/12/2026',
      action: 'Αγορές με την Aegean Mastercard της Τράπεζας Κύπρου μέσα στον Δεκέμβριο.',
      limits: 'Εξαιρούνται οι Business κάρτες. Η προσφορά αφορά συναλλαγές 01–31/12/2026· το «Σεπτεμβρίου – Δεκεμβρίου 2026» στους όρους είναι η συνολική καμπάνια της κάρτας, με τον Δεκέμβριο ως «μεγάλο φινάλε». Τα επιπλέον μίλια πιστώνονται μέσα στις 2 πρώτες εβδομάδες του επόμενου μήνα. Ο κωδικός δεν ισχύει με άλλη προσφορά, Miles+Cash, εισιτήρια με μίλια, codeshare, PayPal.',
      status: 'confirmed', check: 'reread', checked: '2026-12-02', sources: ['ae-boc-dec26'] },
    { id: 'kotsovolos-cyber-100-nov26', title: 'Κωτσόβολος Cyber Monday: 100 πόντοι Bonus ανά € (μόνο online και τηλεφωνικά)', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 100,
      short: 'Μόνο online (kotsovolos.gr, b2b.kotsovolos.gr) και τηλεφωνικά, με όλες τις κάρτες Bonus, 29/11 21:00 – Δευτέρα 30/11/2026 12:00. Οι πόντοι πιστώνονται αμέσως.',
      desc: 'Cyber Monday στον Κωτσόβολο: με οποιαδήποτε κάρτα Bonus της Alpha, 1 € δίνει 100 πόντους Bonus. Ισχύει ΜΟΝΟ στο kotsovolos.gr, στο b2b.kotsovolos.gr και τηλεφωνικά (210 289 9999, B2B 210 289 9800), όχι στα φυσικά καταστήματα. Οι επιπλέον πόντοι αποδίδονται τη στιγμή της συναλλαγής. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-11-29', end: '2026-11-30', endNote: 'έως 30/11/2026, 12:00',
      action: 'Αγορά και πληρωμή με χρεωστική, πιστωτική ή προπληρωμένη κάρτα Bonus της Alpha Bank στο kotsovolos.gr ή τηλεφωνικά στο 210 289 9999, από 29/11 21:00 έως 30/11 12:00 (η χρέωση της κάρτας πρέπει να γίνει μέσα σε αυτό το διάστημα).',
      limits: 'Δεν ισχύει σε επιστροφή ή ακύρωση. Οι πόντοι (1€ = 100) δεν πολλαπλασιάζονται περαιτέρω. Παραγγελίες από το site που πληρώνονται στο κατάστημα δεν συμμετέχουν. Πληρωμές μέσω Klarna ή PayPal δεν συμμετέχουν. Οι όροι δεν αναφέρουν ανώτατο όριο πόντων ούτε εξαιρέσεις προϊόντων.',
      status: 'confirmed', check: 'partner', checked: '2026-11-29', sources: ['kotsovolos-cyber-26'] },
    { id: 'kotsovolos-laptop-80-nov26', title: 'Κωτσόβολος: 80 πόντοι Bonus ανά € σε όλα τα laptop', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 80,
      short: 'Όλα τα laptop στον Κωτσόβολο (καταστήματα, kotsovolos.gr, τηλέφωνο), με όλες τις κάρτες Bonus, 26/11–27/11/2026.',
      desc: 'Σε αγορά laptop στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha, 1 € δίνει 80 πόντους Bonus, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-11-26', end: '2026-11-27', endNote: '26/11–27/11/2026',
      action: 'Αγορά laptop με κάρτα Bonus της Alpha Bank από τα φυσικά καταστήματα Κωτσόβολος, το kotsovolos.gr ή τηλεφωνικά στο 210 289 9999.',
      limits: 'Οι επιπλέον πόντοι πιστώνονται στις 18/12/2026, αν το προϊόν παραληφθεί έως 12/12/2026. Δεν ισχύει σε επιστροφή ή ακύρωση. Δεν συνδυάζεται με άλλες προσφορές και οι πόντοι δεν πολλαπλασιάζονται. Η σελίδα δεν αναφέρει ανώτατο όριο πόντων.',
      status: 'confirmed', check: 'reread', checked: '2026-11-26', sources: ['alpha-kotsovolos-laptop-80'] },
    /* Προστέθηκε 07/11/2026 από τον ημερήσιο έλεγχο (νέα του Bonus, Alpha). ΠΡΟΣ ΕΛΕΓΧΟ οι ακριβείς όροι· δεν μπαίνει στα σύνολα. */
    { id: 'vodafone-bf-nov26', title: 'Vodafone Black Friday: 20 πόντοι Bonus ανά €', partner: 'Vodafone · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'vodafone', pointsPerEuro: 20,
      short: 'Μόνο φυσικά καταστήματα Vodafone, προϊόντα αξίας 300–3.000 €, 06/11–27/11/2026.',
      desc: 'Σε προϊόντα αξίας 300 έως 3.000 € στα φυσικά καταστήματα Vodafone, με οποιαδήποτε κάρτα Bonus της Alpha, 1 € δίνει 20 πόντους Bonus αντί για 4. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας.',
      start: '2026-11-06', end: '2026-11-27', endNote: '06/11–27/11/2026',
      action: 'Αγορά προϊόντων αξίας 300–3.000 € σε φυσικό κατάστημα Vodafone με κάρτα Bonus.',
      limits: 'Δεν ισχύει για πληρωμές λογαριασμών και δεν αναφέρονται online αγορές. Δεν συνδυάζεται με άλλες προσφορές και οι πόντοι δεν πολλαπλασιάζονται. Η σελίδα δεν λέει πότε πιστώνονται οι πόντοι, ποια προϊόντα ισχύουν ούτε αν το εύρος 300–3.000 € είναι ανά συναλλαγή.',
      status: 'confirmed', check: 'reread', checked: '2026-11-11', sources: ['alpha-vodafone-bf'] },
    /* Προστέθηκε 11/11/2026. Η σελίδα δεν λέει πόσοι πόντοι/€ είναι το «διπλάσιο»· γι' αυτό «προς έλεγχο», εκτός υπολογιστή και συνόλων. */
    /* Προστέθηκε 01/12/2026 από την εφαρμογή Bonus (screenshot Νίκου 08:54). Πόντοι Alpha Bonus, όχι μίλια. */
    { id: 'kotsovolos-samsung-phone-80-dec26', title: 'Κωτσόβολος: 80 πόντοι Bonus ανά € σε νέο Samsung smartphone', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 80,
      short: 'Μόνο Samsung smartphone, σε καταστήματα, kotsovolos.gr και τηλεφωνικά, 01/12–15/12/2026. Πίστωση πόντων 08/01/2027.',
      desc: 'Αγορά Samsung smartphone στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha: 80 πόντοι Bonus ανά € αντί για 4, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-01', end: '2026-12-15', endNote: '01/12–15/12/2026',
      action: 'Αγορά Samsung smartphone στο kotsovolos.gr, σε φυσικό κατάστημα Κωτσόβολος ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Οι επιπλέον πόντοι πιστώνονται στις 08/01/2027, αρκεί να έχεις παραλάβει το προϊόν έως 03/01/2027. Δεν ισχύει σε επιστροφή ή ακύρωση. Η σελίδα της Alpha δεν αναφέρει ανώτατο όριο, συγκεκριμένα μοντέλα, ελάχιστο ποσό ούτε αν συνδυάζεται με άλλες προσφορές· το «1€=80» το υπολογίζουμε ως 80 πόντους/€ συνολικά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-02', sources: ['alpha-samsung-phone-80-dec26', 'alpha-bonus-app-kotsovolos-samsung-80'] },
    { id: 'kotsovolos-toyotomi-20-dec26', title: 'Κωτσόβολος: 20 πόντοι Bonus ανά € σε κλιματιστικό Toyotomi', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 20,
      short: 'Μόνο κλιματιστικά Toyotomi GOSAI ή ERAI, σε καταστήματα, kotsovolos.gr και τηλεφωνικά, 07/12–13/12/2026. Πίστωση πόντων 08/01/2027.',
      desc: 'Αγορά κλιματιστικού Toyotomi (σειρά GOSAI ή ERAI) στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha: 20 πόντοι Bonus ανά €, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-07', end: '2026-12-13', endNote: '07/12–13/12/2026',
      action: 'Αγορά κλιματιστικού Toyotomi GOSAI ή ERAI στο kotsovolos.gr, σε φυσικό κατάστημα Κωτσόβολος ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Οι επιπλέον πόντοι πιστώνονται στις 08/01/2027, αρκεί να έχεις παραλάβει το προϊόν έως 27/12/2026. Δεν ισχύει σε επιστροφή ή ακύρωση. Δεν συνδυάζεται με άλλες προσφορές και δεν πολλαπλασιάζεται. Η σελίδα της Alpha δεν αναφέρει ελάχιστο ποσό ούτε ανώτατο όριο· το «1€=20» το υπολογίζουμε ως 20 πόντους/€ συνολικά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-10', sources: ['alpha-toyotomi-20-dec26'] },
    /* Προστέθηκε 08/12/2026 (βρέθηκε μέσω Lagonika, επιβεβαιώθηκε από την επίσημη σελίδα της Alpha). Πόντοι Alpha Bonus, όχι μίλια. */
    { id: 'kotsovolos-hp-laptop-100-dec26', title: 'Κωτσόβολος: 100 πόντοι Bonus ανά € σε laptop HP', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 100,
      short: 'Laptop HP σε καταστήματα, kotsovolos.gr και τηλεφωνικά, 07/12–20/12/2026. Πίστωση πόντων 15/01/2027.',
      desc: 'Αγορά laptop HP στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha: 100 πόντοι Bonus ανά €, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-07', end: '2026-12-20', endNote: '07/12–20/12/2026',
      action: 'Αγορά laptop HP στο kotsovolos.gr, σε φυσικό κατάστημα Κωτσόβολος ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Οι επιπλέον πόντοι πιστώνονται στις 15/01/2027, αρκεί να έχεις παραλάβει το προϊόν έως 08/01/2027. Δεν ισχύει σε επιστροφή ή ακύρωση. Η σελίδα της Alpha γράφει «κάθε αγορά laptop HP» και δεν αναφέρει συγκεκριμένα μοντέλα, ανώτατο όριο ή ελάχιστο ποσό· το «1€=100» το υπολογίζουμε ως 100 πόντους/€ συνολικά. Για σιγουριά, πλήρωσε με την ίδια την κάρτα και όχι μέσω Apple Pay ή Google Pay: σε προσφορές του Κωτσόβολου η Alpha έχει σημειώσει στο παρελθόν καθυστέρηση στους πόντους από ηλεκτρονικά πορτοφόλια.',
      status: 'confirmed', check: 'reread', checked: '2026-12-08', sources: ['alpha-hp-laptop-100-dec26'] },
    { id: 'kotsovolos-outlet-500-dec26', title: 'Κωτσόβολος Designer Outlet: 500 πόντοι Bonus με την 1η αγορά', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', fixedPoints: 500,
      short: 'Νέο κατάστημα Κωτσόβολος στο Designer Outlet (Αττική): 500 πόντοι Bonus μία φορά, με την 1η αγορά, 17/12/2026–16/01/2027.',
      desc: 'Με την πρώτη αγορά στο νέο κατάστημα Κωτσόβολος στο Designer Outlet, με οποιαδήποτε κάρτα Bonus της Alpha, παίρνεις 500 πόντους Bonus μία φορά. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μπορούν να μετατραπούν σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-17', end: '2027-01-16', endNote: '17/12/2026–16/01/2027',
      action: 'Πρώτη αγορά στο κατάστημα Κωτσόβολος του Designer Outlet (Οικοδομικό Τετράγωνο Ε71, 19004, Αττική), με κάρτα Bonus.',
      limits: 'Μόνο για την 1η συναλλαγή. Δεν συνδυάζεται με άλλες ενέργειες συλλογής Bonus πόντων (η Alpha δεν τις κατονομάζει· πιθανώς και οι τρέχουσες Xiaomi/LG). Η σελίδα της Alpha δεν αναφέρει ελάχιστο ποσό, αγορές online, πότε πιστώνονται οι πόντοι ούτε αν οι 500 δίνονται επιπλέον των κανονικών πόντων.',
      status: 'confirmed', check: 'reread', checked: '2026-12-20', sources: ['alpha-kotsovolos-outlet-500'] },
    { id: 'kotsovolos-xiaomi-100-dec26', title: 'Κωτσόβολος: 100 πόντοι Bonus ανά € σε Xiaomi 18 και 17T', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 100,
      short: 'Smartphone Xiaomi σειρών 18 και 17T σε καταστήματα, kotsovolos.gr και τηλεφωνικά, 16/12–31/12/2026. Πίστωση πόντων 22/01/2027.',
      desc: 'Αγορά smartphone Xiaomi σειράς 18 ή 17T στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha: 100 πόντοι Bonus ανά €, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μπορούν να μετατραπούν σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-16', end: '2026-12-31', endNote: '16/12–31/12/2026',
      action: 'Αγορά smartphone Xiaomi 18 ή 17T στο kotsovolos.gr, σε φυσικό κατάστημα Κωτσόβολος ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Μόνο οι σειρές Xiaomi 18 και 17T. Οι επιπλέον πόντοι πιστώνονται στις 22/01/2027, αρκεί να έχεις παραλάβει το προϊόν έως 15/01/2027. Δεν ισχύει σε επιστροφή ή ακύρωση. Η σελίδα της Alpha δεν αναφέρει ανώτατο όριο ή ελάχιστο ποσό· το «1€=100» το υπολογίζουμε ως 100 πόντους/€ συνολικά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-17', sources: ['alpha-xiaomi-100-dec26'] },
    { id: 'kotsovolos-lg-40-dec26', title: 'Κωτσόβολος: 40 πόντοι Bonus ανά € σε λευκές συσκευές LG', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 40,
      short: 'Λευκές συσκευές LG σε καταστήματα, kotsovolos.gr και τηλεφωνικά, 16/12–31/12/2026. Πίστωση πόντων 22/01/2027.',
      desc: 'Αγορά λευκής συσκευής LG στον Κωτσόβολο με οποιαδήποτε κάρτα Bonus της Alpha: 40 πόντοι Bonus ανά €, με βάση την τιμή που αναγράφεται στο προϊόν. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· ο Κωτσόβολος δεν είναι συνεργάτης Miles+Bonus. Με κάρτα Aegean Bonus, οι πόντοι μπορούν να μετατραπούν σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-16', end: '2026-12-31', endNote: '16/12–31/12/2026',
      action: 'Αγορά λευκής συσκευής LG στο kotsovolos.gr, σε φυσικό κατάστημα Κωτσόβολος ή τηλεφωνικά (210 289 9999), με κάρτα Bonus.',
      limits: 'Η σελίδα της Alpha γράφει «λευκές συσκευές LG» χωρίς συγκεκριμένα μοντέλα. Οι πόντοι δεν πολλαπλασιάζονται και η προσφορά δεν συνδυάζεται με άλλες. Οι επιπλέον πόντοι πιστώνονται στις 22/01/2027, αρκεί να έχεις παραλάβει το προϊόν έως 14/01/2027. Δεν ισχύει σε επιστροφή ή ακύρωση. Το «1€=40» το υπολογίζουμε ως 40 πόντους/€ συνολικά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-17', sources: ['alpha-lg-40-dec26'] },
    /* Προστέθηκε 01/12/2026 από την εφαρμογή Bonus (screenshot Νίκου 08:55). Σταθεροί πόντοι Alpha Bonus, μία φορά· όχι πόντοι BPme, όχι μίλια. */
    { id: 'bp-heating-10000-dec26', title: 'bp πετρέλαιο θέρμανσης: επιπλέον 10.000 πόντοι Bonus', partner: 'bp · Alpha Bank Bonus', kind: 'alpha_points', fixedPoints: 10000, plusNormal: true, minAmount: 500, alphaPartner: 'bp', fuelGrade: 'heating',
      short: 'Επιλεγμένα πρατήρια bp, 01/12–14/12/2026, αγορά από 500 €: +10.000 πόντοι μία φορά, μαζί με τους κανονικούς 4 πόντους/€ και 0,5 BPme/λίτρο. Π.χ. 1.000 λίτρα × 1,361 € = 15.444 πόντοι Bonus + 500 BPme.',
      desc: 'Αγορά bp πετρελαίου θέρμανσης από 500 € και πάνω (περίπου 368 λίτρα με 1,361 €/λτ) σε επιλεγμένα πρατήρια bp με οποιαδήποτε κάρτα Bonus της Alpha: επιπλέον 10.000 πόντοι Bonus, μόνο μία φορά. Επιπλέον, η bp δίνει πάντα 4 πόντους Bonus για κάθε 1 € στο πετρέλαιο θέρμανσης με κάρτα Bonus, και 0,5 πόντους BPme ανά λίτρο με κάρτα BPme (έως 1.000 λίτρα για όλη την περίοδο διανομής). Παράδειγμα: 1.000 λίτρα × 1,361 € (μέση τιμή, δελτίο 29/11/2026) = 1.361 € → 10.000 + 5.444 = 15.444 πόντοι Bonus, και 500 BPme. Σε μίλια με Aegean Bonus Visa: πιστωτική 15.444, Premium 19.305, χρεωστική 7.722. Οι 500 BPme γίνονται μίλια μόνο μαζί με άλλους, σε πακέτα από 2.000. Οι πόντοι Alpha Bonus και BPme είναι χωριστές ροές.',
      start: '2026-12-01', end: '2026-12-14', endNote: '01/12–14/12/2026',
      action: 'Παραγγελία στο 18199, στο 210 688 7555 ή σε επιλεγμένο πρατήριο bp που συμμετέχει, πληρωμή με κάρτα Bonus.',
      limits: 'Μόνο σε επιλεγμένα πρατήρια bp· ελάχιστη αγορά 500 €· οι πόντοι δίνονται μόνο 1 φορά. Η σελίδα της Alpha δεν λέει αν τα 500 € πρέπει να είναι σε μία συναλλαγή, ούτε πότε πιστώνονται οι πόντοι. Οι κανονικοί 4 πόντοι/€ είναι από τη σελίδα της bp· η Alpha γράφει «επιπλέον 10.000». Οι 12 άτοκες δόσεις (έως 30/04/2027) και η έκπτωση 100€ με 50.000 πόντους είναι πληρωμή/εξαργύρωση, όχι συλλογή.',
      status: 'confirmed', check: 'reread', checked: '2026-12-01', sources: ['alpha-bp-heating-dec26', 'alpha-bonus-app-bp-heating-10000', 'bp-heating-oil', 'heating-avg-2911'] },
    { id: 'fysiko-diplasioi-dec26', title: 'Φυσικό Αέριο: διπλάσιοι πόντοι Bonus στην εξόφληση λογαριασμού', partner: 'Φυσικό Αέριο Ελληνική Εταιρεία Ενέργειας · Alpha Bank Bonus', kind: 'alpha_points',
      short: 'Εξόφληση λογαριασμού ρεύματος ή/και φυσικού αερίου, 10/11–10/12/2026. Διπλάσιοι πόντοι Bonus, ποσό ανά € δεν αναφέρεται.',
      desc: 'Με όλες τις κάρτες Bonus της Alpha Bank, η εξόφληση λογαριασμού ρεύματος ή/και φυσικού αερίου (online ή σε κατάστημα εξυπηρέτησης πελατών) δίνει διπλάσιους πόντους Bonus. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus.',
      start: '2026-11-10', end: '2026-12-10', endNote: '10/11–10/12/2026',
      action: 'Εξόφληση λογαριασμού με κάρτα Bonus, online ή σε κατάστημα.',
      limits: 'Η σελίδα δεν λέει πόσοι πόντοι ανά € είναι το «διπλάσιο», ούτε αν υπάρχει ανώτατο όριο. Δεν συνδυάζεται με άλλες προσφορές. Μέσω ΚΑΣ (αυτόματες πληρωμές) ο κανόνας είναι 1 πόντος/€ (έλεγχος 23/10).',
      status: 'to_verify', check: 'reread', checked: '2026-11-11', sources: ['alpha-fysiko-diplasioi'] },
    { id: 'generali-health', title: 'Generali: 10.000 πόντοι Bonus με ασφάλεια υγείας', partner: 'Generali · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'generali', fixedPoints: 10000,
      short: 'Online αγορά του προγράμματος Health Care, έως 31/10.',
      desc: 'Αν αγοράσεις online το πρόγραμμα υγείας Health Care της Generali και το πληρώσεις με κάρτα Bonus, παίρνεις 10.000 πόντους Bonus.',
      start: null, end: '2026-10-31', endNote: 'Η σελίδα γράφει «Έως 31.10» χωρίς έτος· η προσφορά εμφανίζεται ενεργή στις 23/10/2026',
      action: 'Online αγορά του Health Care στο generali.gr, εξόφληση με κάρτα Bonus.',
      limits: 'Η σελίδα δεν λέει αν δίνονται και οι κανονικοί 4 πόντοι/€ πάνω από τους 10.000. Μέσω ΚΑΣ μόνο 1 πόντος/€.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-generali'] },
    { id: 'generali-home', title: 'Generali: 15.000 πόντοι Bonus με ασφάλεια σπιτιού', partner: 'Generali · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'generali', fixedPoints: 15000,
      short: 'Home Insurance Superior με κάλυψη περιεχομένου, έως 30/10.',
      desc: 'Με ασφάλεια σπιτιού Home Insurance Superior που καλύπτει και το περιεχόμενο, πληρωμένη με κάρτα Bonus, παίρνεις 15.000 πόντους Bonus.',
      start: null, end: '2026-10-30', endNote: 'Η σελίδα γράφει «Έως 30.10» χωρίς έτος· η προσφορά εμφανίζεται ενεργή στις 23/10/2026',
      action: 'Απόκτηση Home Insurance Superior με κάλυψη περιεχομένου, εξόφληση με κάρτα Bonus.',
      limits: 'Η σελίδα δεν λέει αν δίνονται και οι κανονικοί 4 πόντοι/€ πάνω από τους 15.000.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-generali'] },
    { id: 'kotsovolos-100', title: 'Κωτσόβολος: 1€ = 100 πόντοι Alpha Bonus', partner: 'Κωτσόβολος · Alpha Bank Bonus', kind: 'alpha_points', alphaPartner: 'kotsovolos', pointsPerEuro: 100,
      recurring: true, recurringNote: 'Επαναλαμβάνεται κατά διαστήματα (π.χ. «Weekend Bomb»), συνήθως για λίγες ώρες. Τελευταία φορά που την ελέγξαμε: 13/6/2026 20:01 – 14/6/2026 23:59.',
      desc: 'Για αγορές online στο kotsovolos.gr με οποιαδήποτε κάρτα Bonus, 1 € δίνει 100 πόντους Alpha Bonus αντί για 4. Με κάρτα Aegean Bonus, οι πόντοι μετατρέπονται σε μίλια.',
      start: '2026-06-13', end: '2026-06-14', endNote: 'Τελευταία εμφάνιση',
      action: 'Αγορά μόνο online στο kotsovolos.gr, με κάρτα Bonus, μέσα στις ώρες της προσφοράς.',
      limits: 'Οι πόντοι «δεν πολλαπλασιάζονται περαιτέρω». Η μετατροπή σε μίλια μετράει στο ετήσιο όριο της κάρτας Aegean.',
      status: 'confirmed', check: 'reread', checked: '2026-10-23', sources: ['alpha-kotsovolos-jun26'] },
    { id: 'eko-oct26', title: 'EKO: μίλια σε πόντους Smile με καλύτερη ισοτιμία', partner: 'EKO', kind: 'redeem_deal',
      desc: 'Μετατροπή μιλίων σε πόντους EKO Smile με ειδική ισοτιμία: 2.100 μίλια = 1.250 πόντοι Smile = κουπόνι €10 για καύσιμα, προϊόντα καταστήματος, πλύσιμο και άλλες υπηρεσίες πρατηρίων EKO. Δεν περιλαμβάνει bonus μιλίων.',
      start: '2026-10-01', end: '2026-10-30', endNote: 'Έως 30/10/2026, 17:00 ώρα Ελλάδας',
      action: 'Στον λογαριασμό Miles+Bonus: «Μετατροπή μιλίων» → «Convert Miles to EKO Smile».',
      limits: 'Έως 45.000 μίλια τον χρόνο, ισοδύναμα με κουπόνια αξίας €150.',
      miles: 2100, voucherEur: 10,
      status: 'confirmed', check: 'reread', checked: '2026-10-22', sources: ['ae-eko-promo'] },
    { id: 'eko-98-100-tue-thu-dec26', title: 'EKO: 8 πόντοι Smile ανά λίτρο σε 98 και 100, κάθε Τρίτη, Τετάρτη και Πέμπτη', partner: 'EKO', kind: 'fuel_points', calc: 'fuel:eko',
      short: 'Τρίτη, Τετάρτη και Πέμπτη, έως 31/12/2026: 8 πόντοι Smile/λίτρο σε EKO Premium 98 και EKO Racing 100 (αντί για 2 ή 3). 1 πόντος Smile = 1 μίλι, σε πακέτα από 2.000.',
      desc: 'Κάθε Τρίτη, Τετάρτη και Πέμπτη, με την κάρτα EKO Smile (φυσική ή ψηφιακή στο EKO App), παίρνεις 8 πόντους Smile ανά λίτρο σε EKO Premium 98 ή EKO Racing 100, αντί για 2 ή 3. Οι πόντοι Smile γίνονται μίλια Miles+Bonus 1 προς 1, σε πακέτα 2.000 / 3.000 / 5.000 / 10.000 (από το EKO App ή τον λογαριασμό Miles+Bonus). Π.χ. 50 λίτρα 98 = 400 πόντοι Smile αντί για 100.',
      start: '2026-10-13', end: '2026-12-31', endNote: 'Τρίτη, Τετάρτη και Πέμπτη, έως 31/12/2026 (παράταση με ανακοίνωση στο EKO App· οι όροι PDF έγραφαν έως 30/11)',
      action: 'Ανεφοδιασμός σε συμμετέχον πρατήριο EKO, Τρίτη, Τετάρτη ή Πέμπτη, δείχνοντας την κάρτα EKO Smile (ή το EKO App) τη στιγμή της πληρωμής.',
      limits: 'Έως 2 συναλλαγές την ημέρα και 8 τον μήνα (όροι EKO Smile). Δεν συνδυάζεται με άλλη προσφορά για το ίδιο προϊόν και την ίδια συναλλαγή. Η EKO μπορεί να εξαιρέσει πρατήρια ή να αλλάξει/διακόψει την προσφορά. Οι όροι δεν ορίζουν όριο λίτρων.',
      status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['eko-app-98-100-dec26', 'eko-98-100-terms', 'eko-news-dec26'] },
    { id: 'eko-avio-fri-dec26', title: 'EKO: 8 πόντοι Smile ανά λίτρο σε Diesel Avio, κάθε Παρασκευή', partner: 'EKO', kind: 'fuel_points',
      short: 'Κάθε Παρασκευή, έως 25/12/2026: 8 πόντοι Smile/λίτρο σε Diesel Avio Double Filtered (αντί για 2), έως 250 λίτρα την ημέρα.',
      desc: 'Κάθε Παρασκευή, με την κάρτα EKO Smile (φυσική ή ψηφιακή), παίρνεις 8 πόντους Smile ανά λίτρο σε Diesel Avio Double Filtered, αντί για 2. Μέγιστο 250 λίτρα την ημέρα· πάνω από αυτά, 2 πόντοι ανά λίτρο. Οι πόντοι Smile γίνονται μίλια Miles+Bonus 1 προς 1, σε πακέτα από 2.000. Π.χ. 50 λίτρα = 400 πόντοι Smile αντί για 100.',
      start: '2026-11-19', end: '2026-12-25', endNote: 'Κάθε Παρασκευή, 19/11–25/12/2026',
      action: 'Ανεφοδιασμός με Diesel Avio σε συμμετέχον πρατήριο EKO, Παρασκευή, δείχνοντας την κάρτα EKO Smile (ή το EKO App).',
      limits: 'Έως 250 λίτρα με 8 πόντους την ημέρα (τα επιπλέον με 2). Έως 2 συναλλαγές την ημέρα και 8 τον μήνα (όροι EKO Smile). Δεν συνδυάζεται με άλλη προσφορά για το ίδιο προϊόν. Η EKO μπορεί να εξαιρέσει πρατήρια ή να αλλάξει/διακόψει την προσφορά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['eko-avio-terms', 'eko-news-dec26'] },
    { id: 'eko-x2-monday', title: 'EKO: διπλάσιοι πόντοι Smile κάθε Δευτέρα σε 95 και Diesel EKONOMY', partner: 'EKO', kind: 'fuel_points',
      short: 'Κάθε Δευτέρα: x2 πόντοι Smile σε 95 EKONOMY και Diesel EKONOMY, δηλαδή 2 ανά λίτρο αντί για 1. Η EKO δεν αναφέρει ημερομηνία λήξης.',
      desc: 'Κάθε Δευτέρα, με την κάρτα EKO Smile, οι πόντοι Smile σε 95 EKONOMY και Diesel EKONOMY είναι διπλάσιοι: 2 ανά λίτρο αντί για 1 (με τον βασικό κανόνα των όρων EKO Smile). Οι πόντοι Smile γίνονται μίλια Miles+Bonus 1 προς 1, σε πακέτα από 2.000.',
      start: null, end: null, endNote: 'Κάθε Δευτέρα· η EKO δεν αναφέρει ημερομηνία λήξης (email και Νέα eko.gr, 09/12/2026). Ελέγχεται κάθε εβδομάδα.',
      action: 'Ανεφοδιασμός με 95 EKONOMY ή Diesel EKONOMY σε πρατήριο EKO, Δευτέρα, δείχνοντας την κάρτα EKO Smile (ή το EKO App).',
      limits: 'Δεν βρέθηκαν ξεχωριστοί όροι (PDF) για τη Δευτέρα. Ισχύουν τα όρια EKO Smile: έως 2 συναλλαγές την ημέρα και 8 τον μήνα.',
      status: 'confirmed', check: 'reread', checked: '2026-12-09', sources: ['eko-news-dec26', 'eko-x2-monday'] },
    /* Προστέθηκε 14/12/2026 (πρωινός έλεγχος). Κλήρωση, όχι σίγουροι πόντοι: kind 'alpha_draw', εκτός υπολογιστή, στόχου και συνόλων. */
    { id: 'alpha-xmas-draws-dec26', title: 'Alpha Bonus: κληρώσεις Χριστουγέννων με πόντους Bonus', partner: 'Alpha Bank Bonus', kind: 'alpha_draw',
      short: 'Κάθε αγορά σε συνεργάτες Bonus με κάρτα Bonus μπαίνει σε κλήρωση: 20 × 200.000 πόντοι την ημέρα (11/12–30/12) και 1 × 2.000.000 πόντοι στις 31/12/2026.',
      desc: 'Κλήρωση, όχι σίγουροι πόντοι. Κάθε αγορά με κάρτα Bonus της Alpha σε συνεργάτες του προγράμματος Bonus συμμετέχει. Κάθε μέρα από 11/12 έως 30/12 κληρώνονται 20 συναλλαγές με 200.000 πόντους Bonus η καθεμία, και στις 31/12 μία συναλλαγή με 2.000.000 πόντους. Είναι πόντοι Alpha Bonus, όχι μίλια Miles+Bonus· με κάρτα Aegean Bonus μετατρέπονται σε μίλια με τον κανόνα της κάρτας και μέσα στο ετήσιο όριο μετατροπής.',
      start: '2026-12-11', end: '2026-12-31', endNote: '11/12–31/12/2026',
      action: 'Αγορά σε συνεργάτη Bonus με οποιαδήποτε κάρτα Bonus της Alpha. Δεν χρειάζεται δήλωση συμμετοχής σύμφωνα με τη σελίδα.',
      limits: 'Δεν ισχύει για ακυρωμένες συναλλαγές. Δεν συνδυάζεται με άλλες προσφορές συλλογής πόντων και οι πόντοι δεν πολλαπλασιάζονται. Οι πόντοι πιστώνονται στην κάρτα της νικήτριας συναλλαγής. Η σελίδα δεν αναφέρει ελάχιστο ποσό ούτε αν περισσότερες αγορές δίνουν περισσότερες συμμετοχές· για αυτά ισχύουν οι όροι (PDF) της Alpha.',
      status: 'confirmed', check: 'reread', checked: '2026-12-14', sources: ['alpha-xmas-draws-dec26'] },
    /* Προστέθηκε 14/12/2026 (link Νίκου). Έκπτωση στα μίλια εξαργύρωσης: redeem_deal, εκτός υπολογιστών. */
    { id: 'ae-redeem20-dec26', title: 'AEGEAN: 20% λιγότερα μίλια σε εισιτήρια με μίλια, έως 22/12', partner: 'AEGEAN Miles+Bonus', kind: 'redeem_deal',
      short: 'Εισιτήρια με μίλια σε πτήσεις AEGEAN και Olympic Air, εντός Ελλάδας (από 4.000 μίλια) και από/προς Ελλάδα (από 5.600). Έκδοση από 14/12 10:00 έως 22/12 23:59.',
      desc: 'Έκπτωση 20% στα μίλια που χρειάζεται ένα εισιτήριο με εξαργύρωση μιλίων Miles+Bonus, για εκδόσεις και επανεκδόσεις από 14/12/2026 (10:00) έως 22/12/2026 (23:59). Ημερομηνίες ταξιδιού οποιεσδήποτε, ανάλογα με τη διαθεσιμότητα (πάνω από 290.000 θέσεις). Ισχύει για απλή μετάβαση και για επιστροφή.',
      start: '2026-12-14', end: '2026-12-22', endNote: '14/12 10:00 – 22/12/2026 23:59',
      action: 'Σύνδεση στο aegeanair.com → Εξαργύρωση μιλίων → «Αεροπορικό εισιτήριο», ή στην εφαρμογή AEGEAN → Miles+Bonus → «Γρήγορη πρόσβαση» → «Εξαργύρωση εισιτηρίου».',
      limits: 'Δεν ισχύει με Miles+Cash. Μόνο πτήσεις του δικτύου AEGEAN και Olympic Air. Η σελίδα δεν αναφέρει πτήσεις συνεργατών, κλάση ή περιορισμό μελών. Η σελίδα δεν αναφέρει φόρους και τέλη. Δεν αναφέρεται κράτηση από κατάστημα ή τηλεφωνικά.',
      status: 'confirmed', check: 'reread', checked: '2026-12-14', sources: ['ae-redeem20-dec26'] }
  ];

  return { schema: 1, rulesChecked: '2026-12-09', sources, programs, banks, cards, stacking, fuels, partners, partnerCats, hotelAreas, hotelRules, airlinePartners, alphaPartners, alphaNote, fuel, fuelPrices, awardChart, alphaAegeanRedeem, airports, destAirport, partnerDests, observedAwards, valueBands, conversions, offers, alphaRules };
});
