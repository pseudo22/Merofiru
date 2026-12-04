import { describe, it } from "mocha";
import { expect } from "chai";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const lockfilePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "client",
  "package-lock.json"
);

// GHSA-x8j4-g9rr-8j87 is fixed in react-router >= 7.18.3. The client pulls
// react-router in through react-router-dom, so every resolved entry must be on
// the patched line.
describe("react-router dependency security fix", () => {
  it("resolves every react-router entry to >= 7.18.3", () => {
    const lockfile = JSON.parse(readFileSync(lockfilePath, "utf8"));
    const entries = Object.entries(lockfile.packages ?? {}).filter(([name]) =>
      /(^|\/)node_modules\/react-router$/.test(name)
    );

    expect(entries.length).to.be.at.least(1);

    const vulnerable = entries
      .filter(([, pkg]) => {
        const [major, minor, patch] = pkg.version.split(".").map(Number);
        if (major !== 7) return major < 7;
        if (minor !== 18) return minor < 18;
        return patch < 3;
      })
      .map(([name]) => name);

    expect(vulnerable).to.deep.equal([]);
  });
});
