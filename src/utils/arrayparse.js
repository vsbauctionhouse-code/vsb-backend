const parseArrayField = (value) => {
  // already an array
  if (Array.isArray(value)) return value;

  // null / undefined / empty
  if (!value) return [];

  // string cases (form-data)
  if (typeof value === "string") {
    // exact empty array string
    if (value.trim() === "[]") return [];

    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

export default parseArrayField;