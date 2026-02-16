export function unwrap(json) {
  return json && typeof json === "object" && "data" in json ? json.data : json;
}
