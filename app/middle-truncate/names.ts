/*
 * The demo list: one person's files (Kemi, planning a wedding with Tolu), plus rows that each
 * test one hard case. The accented name is written with escapes because it is decomposed on
 * purpose (e + combining acute), the hard case.
 */
/* addOn: the add-on this row needs, named in its note. listClass: a class the wide-end add-on targets. */
export type FileRow = {
  name: string;
  date: string;
  kind: string;
  note?: string;
  addOn?: string;
  listClass?: string;
};

export const FILE_ROWS: FileRow[] = [
  {
    name: "Kemi-and-Tolu-wedding-budget-v3.xlsx",
    date: "Nov 3",
    kind: "sheet",
  },
  {
    name: "Kemi-and-Tolu-wedding-budget-v4-after-venue-call.xlsx",
    date: "Nov 10",
    kind: "sheet",
  },
  {
    name: "Ikoyi-flat-tenancy-agreement-signed-by-both.pdf",
    date: "Nov 12",
    kind: "pdf",
  },
  {
    name: "cv.pdf",
    date: "Nov 14",
    kind: "pdf",
    note: "Fits: plain text, no ellipsis",
  },
];

export const EDGE_ROWS: FileRow[] = [
  {
    name: "Mums-old-phone-backup-2026-12-09.tar.gz",
    date: "Dec 9",
    kind: "zip",
    note: "Double extension",
  },
  {
    name: ".kemi-and-tolu-wedding-site.env.local",
    date: "Dec 2",
    kind: "txt",
    note: "Dotfile",
  },
  {
    name: "Wedding speech draft for Tolu (2).docx",
    date: "Nov 21",
    kind: "doc",
    note: "Spaces and brackets",
  },
  {
    name: "Grandma's jollof rice recipe  the real one.docx",
    date: "Nov 18",
    kind: "doc",
    note: "A double space that has to survive",
  },
  {
    name: "Beach day with the cousins \u{1F469}‍\u{1F469}‍\u{1F467}‍\u{1F466}\u{1F469}‍\u{1F469}‍\u{1F467}‍\u{1F466}\u{1F44D}\u{1F3FE}.jpg",
    date: "Oct 30",
    kind: "img",
    note: "Emoji made of several code points",
  },
  {
    name: "Clémence-mémoire-de-fin-d-études-v3.pdf",
    date: "Oct 28",
    kind: "pdf",
    note: "Decomposed accents",
  },
  {
    name: "外婆的红烧肉食谱完整版附照片.pdf",
    date: "Oct 24",
    kind: "pdf",
    note: "CJK: try the wider-end add-on",
    addOn: "wide-end",
    listClass: "cjk-list",
  },
  {
    name: "وصفة-كبسة-جدتي-النسخة-الكاملة.pdf",
    date: "Oct 22",
    kind: "pdf",
    note: "Arabic: try the right-to-left add-on",
    addOn: "rtl",
  },
  {
    name: "מתכון-החלה-של-סבתא-גרסה-מלאה.pdf",
    date: "Oct 20",
    kind: "pdf",
    note: "Hebrew: try the right-to-left add-on",
    addOn: "rtl",
  },
  {
    name: "Kemi-and-Tolu-first-dance-song-shortlist",
    date: "Oct 17",
    kind: "doc",
    note: "No extension",
  },
];
