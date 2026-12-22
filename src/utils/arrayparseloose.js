const parseArrayFieldLoose = (value) => {
  // already an array
  if (Array.isArray(value)) return value;

  // null / undefined / empty
  if (!value) return [];

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (trimmed === "[]" || trimmed === "") return [];

    // strip surrounding [ ] if present
    const inner = trimmed.startsWith("[") && trimmed.endsWith("]")
      ? trimmed.slice(1, -1)
      : trimmed;

    if (!inner.trim()) return [];

    // split on commas, trim each, strip stray quotes if any exist
    return inner
      .split(",")
      .map((v) => v.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }

  return [];
};

export default parseArrayFieldLoose;