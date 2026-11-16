import { describe, it } from "mocha";
import { expect } from "chai";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const lockfilePath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "package-lock.json"
);

// GHSA-37ch-88jc-xwx2 is fixed in path-to-regexp >= 0.1.13. express pins the
// vulnerable 0.1.x line, so the resolved 0.1.x entry must be patched.
describe("path-to-regexp dependency security fix", () => {
  it("resolves every path-to-regexp 0.1.x entry to >= 0.1.13", () => {
    const lockfile = JSON.parse(readFileSync(lockfilePath, "utf8"));
    const entries = Object.entries(lockfile.packages ?? {}).filter(([name]) =>
      /(^|\/)node_modules\/path-to-regexp$/.test(name)
    );

    expect(entries.length).to.be.at.least(1);

    const vulnerable = entries
      .filter(([, pkg]) => {
        const [major, minor, patch] = pkg.version.split(".").map(Number);
        if (major !== 0) return false;
        if (minor !== 1) return minor < 1;
        return patch < 13;
      })
      .map(([name]) => name);

    expect(vulnerable).to.deep.equal([]);
  });
});
