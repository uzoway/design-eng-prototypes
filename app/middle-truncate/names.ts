/*
 * The names the sweep tests, as a file list. The accented names are written with escapes
 * because they are decomposed on purpose (e + combining acute), the hard case.
 */
/* addOn: the add-on this row needs, named in its note. listClass: a class the wide-end add-on targets. */
export type FileRow = { name: string; date: string; kind: string; note?: string; addOn?: string; listClass?: string };

export const TWEET_ROWS: FileRow[] = [
  { name: "Q4-board-deck-final-v3.pdf", date: "Nov 3", kind: "pdf" },
  { name: "Q4-board-deck-final-v4-notes.pdf", date: "Nov 10", kind: "pdf" },
  { name: "Brand-guidelines-2026-master-copy.pdf", date: "Nov 12", kind: "pdf" },
  { name: "a.pdf", date: "Nov 14", kind: "pdf", note: "Fits: plain text, no ellipsis" },
];

export const EDGE_ROWS: FileRow[] = [
  { name: "nightly-backup-2026-12-09.tar.gz", date: "Dec 9", kind: "zip", note: "Double extension" },
  { name: ".env.production.local", date: "Dec 2", kind: "txt", note: "Dotfile" },
  { name: "Q4 board deck final (1).pdf", date: "Nov 21", kind: "pdf", note: "Spaces and brackets" },
  { name: "Board meeting notes  final version.docx", date: "Nov 18", kind: "doc", note: "A double space that has to survive" },
  {
    name: "Family trip \u{1F469}‍\u{1F469}‍\u{1F467}‍\u{1F466} photos \u{1F469}‍\u{1F469}‍\u{1F467}‍\u{1F466}\u{1F469}‍\u{1F469}‍\u{1F467}‍\u{1F466}\u{1F44D}\u{1F3FD}.jpg",
    date: "Oct 30",
    kind: "img",
    note: "Emoji made of several code points",
  },
  { name: "Résumé-café-menu-finál-v3.pdf", date: "Oct 28", kind: "pdf", note: "Decomposed accents" },
  { name: "第四季度董事会演示文稿最终版本第三版.pdf", date: "Oct 24", kind: "pdf", note: "CJK: try the wider-end add-on", addOn: "wide-end", listClass: "cjk-list" },
  { name: "تقرير-الربع-الرابع-النسخة-النهائية.pdf", date: "Oct 22", kind: "pdf", note: "Arabic: try the right-to-left add-on", addOn: "rtl" },
  { name: "דוח-רבעוני-סופי-גרסה-שלישית.pdf", date: "Oct 20", kind: "pdf", note: "Hebrew: try the right-to-left add-on", addOn: "rtl" },
  { name: "Q4-board-deck-final-version-three", date: "Oct 17", kind: "doc", note: "No extension" },
];
