export function retiredLink(value: string) {
  try {
    const url = new URL(value);
    return (
      url.hostname === "needu.oopy.io" ||
      value.includes("1FAIpQLSeNlq_QAK3B7A5IC1xTff9KFm9qdgRr2x5-aqfMKPlhvmj8hg")
    );
  } catch {
    return false;
  }
}
export function contentUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"))
    return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}
