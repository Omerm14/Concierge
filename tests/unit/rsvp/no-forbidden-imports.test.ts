import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const rsvpDir = path.join(__dirname, "..", "..", "..", "lib", "rsvp");
const repoRoot = path.join(__dirname, "..", "..", "..");

function listFilesRecursive(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const entryPath = path.join(dir, entry);
    if (statSync(entryPath).isDirectory()) {
      return listFilesRecursive(entryPath);
    }
    return /\.tsx?$/.test(entry) ? [entryPath] : [];
  });
}

function assertNoForbiddenImports(files: string[]) {
  expect(files.length).toBeGreaterThan(0);

  for (const file of files) {
    const contents = readFileSync(file, "utf-8");
    expect(contents).not.toMatch(/@supabase/);
    expect(contents).not.toMatch(/\bfetch\(/);
    expect(contents).not.toMatch(/from "node:fs"/);
    expect(contents).not.toMatch(/from "fs"/);
    expect(contents).not.toMatch(/whatsapp/i);
    expect(contents).not.toMatch(/@anthropic-ai/);
  }
}

describe("lib/rsvp boundary", () => {
  it("never imports @supabase, fetch, WhatsApp, or Anthropic APIs", () => {
    const files = readdirSync(rsvpDir)
      .filter((f) => f.endsWith(".ts"))
      .map((f) => path.join(rsvpDir, f));

    assertNoForbiddenImports(files);
  });
});

// CON-12 AC6: the guest RSVP surface (page + components) must stay just as
// PII/persistence-free as the lib/rsvp reducer it renders.
describe("app/rsvp + components/rsvp boundary", () => {
  it("never imports @supabase, fetch, WhatsApp, or Anthropic APIs", () => {
    const files = [
      ...listFilesRecursive(path.join(repoRoot, "app", "rsvp")),
      ...listFilesRecursive(path.join(repoRoot, "components", "rsvp")),
    ];

    assertNoForbiddenImports(files);
  });
});
