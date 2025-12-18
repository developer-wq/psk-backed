const currentYear = new Date().getFullYear();

const isValidYearOrEmpty = (v) => {
  // allow empty values: null, undefined, empty string
  if (v === null || v === undefined || v === "") return true;

  // convert strings that look like integers to numbers (optional)
  const n = typeof v === "string" ? Number(v) : v;

  return Number.isInteger(n) && n >= 1900 && n <= currentYear;
};

export { isValidYearOrEmpty };
