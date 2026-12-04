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

// GHSA-88q3-gch3-5396 is fixed in install-artifact-from-github >= 1.7.0.
// re2 pulls it in as an optional dependency, so the resolved lockfile entry
// must be on the patched line.
describe("install-artifact-from-github dependency security fix", () => {
  it("resolves install-artifact-from-github to >= 1.7.0", () => {
    const lockfile = JSON.parse(readFileSync(lockfilePath, "utf8"));
    const entries = Object.entries(lockfile.packages ?? {}).filter(([name]) =>
      /(^|\/)node_modules\/install-artifact-from-github$/.test(name)
    );

    expect(entries.length).to.be.at.least(1);

    const vulnerable = entries
      .filter(([, pkg]) => {
        const [major, minor] = pkg.version.split(".").map(Number);
        return major < 1 || (major === 1 && minor < 7);
      })
      .map(([name]) => name);

    expect(vulnerable).to.deep.equal([]);
  });
});
