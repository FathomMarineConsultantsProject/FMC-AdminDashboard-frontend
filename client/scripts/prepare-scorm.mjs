import { copyFile, readdir, readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = join(project, "dist-scorm");
const source = join(project, "src/features/scorm/player/export/index.html");
const expected = ["index.html", "player.js", "styles.css"];

// Copy the classic-script launch document. The backend adds course-data.js.
await copyFile(source, join(output, "index.html"));
const actual = await readdir(output);
const unexpected = actual.filter(name => !expected.includes(name));
if (unexpected.length) throw new Error(`Unexpected output (backend only copies three files): ${unexpected.join(", ")}`);
for (const name of expected) {
    const info = await stat(join(output, name));
    if (!info.isFile() || !info.size) throw new Error(`Missing or empty build file: ${name}`);
}
const html = await readFile(join(output, "index.html"), "utf8");
const dataIndex = html.indexOf('src="./course-data.js"');
const playerIndex = html.indexOf('src="./player.js"');
if (dataIndex < 0 || playerIndex < 0 || dataIndex >= playerIndex || !html.includes('href="./styles.css"')) {
    throw new Error("Invalid SCORM launch resource order.");
}
console.log("SCORM player bundle ready: dist-scorm/index.html, player.js, styles.css");
