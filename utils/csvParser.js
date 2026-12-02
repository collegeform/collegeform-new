// Minimal CSV parser (no external dependency). Good enough for the simple,
// flat student-upload sheets coaching centers will send — handles quoted
// fields and commas-inside-quotes, which is the one thing a naive
// `line.split(',')` gets wrong.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  // Normalize line endings
  const clean = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];

    if (inQuotes) {
      if (char === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      pushField();
    } else if (char === "\n") {
      pushRow();
    } else {
      field += char;
    }
  }
  // last field/row (if file doesn't end with newline)
  if (field.length > 0 || row.length > 0) {
    pushRow();
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

// Turns CSV rows into an array of objects keyed by the header row.
// Header matching is case-insensitive and ignores surrounding spaces, e.g.
// "Student Name", "student_name" and "studentname" all map to the same key
// if you pass the right aliases.
export function csvRowsToObjects(rows) {
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/[\s_]+/g, ""));
  return rows.slice(1).map((row) => {
    const obj = {};
    headers.forEach((header, idx) => {
      obj[header] = (row[idx] || "").trim();
    });
    return obj;
  });
}
