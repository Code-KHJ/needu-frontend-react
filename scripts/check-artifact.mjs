import { readFile, readdir } from "node:fs/promises";
const files = await readdir("dist/assets");
for (const name of files.filter((x) => x.endsWith(".js"))) {
  const content = await readFile("dist/assets/" + name, "utf8");
  for (const marker of [
    "member@example.invalid",
    "admin@example.invalid",
    "합성 푸른마을",
    "synthetic-password-123",
    "service_role",
  ]) {
    if (content.includes(marker))
      throw new Error(
        "Production artifact contains forbidden demo/privilege marker: " +
          marker,
      );
  }
}
console.log(
  "Production artifact: demo identities and service-role markers absent.",
);
