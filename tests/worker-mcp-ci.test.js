const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

describe('Worker Route Hygiene, Discovery Parity & CI Gate', () => {
  const rootDir = path.join(__dirname, '..');

  it('prevents wrangler.toml from shadowing static Pages discovery files or live remote-mcp-server routes', () => {
    const wranglerToml = fs.readFileSync(path.join(rootDir, 'wrangler.toml'), 'utf8');
    expect(wranglerToml).toContain('pattern = "daca.me/api/contact*"');

    // Stale MCP routes and obsolete worker/mcp.js must stay removed so deploys never overwrite remote-mcp-server
    expect(wranglerToml).not.toContain('daca.me/mcp*');
    expect(wranglerToml).not.toContain('daca.me/messages*');
    expect(fs.existsSync(path.join(rootDir, 'worker/mcp.js'))).toBe(false);

    // Canonical static discovery files live in the repo root and must NOT be shadowed by Worker routes
    expect(wranglerToml).not.toContain('daca.me/llms.txt');
    expect(wranglerToml).not.toContain('daca.me/schema.jsonld');
    expect(wranglerToml).not.toContain('daca.me/.well-known/mcp.json');

    const mcpManifest = JSON.parse(
      fs.readFileSync(path.join(rootDir, '.well-known/mcp.json'), 'utf8')
    );
    expect(mcpManifest.endpoints.mcp).toBe('https://daca.me/mcp');
  });

  it('ships an executable Jules Triad audit script and GitHub Actions CI gate that pass cleanly', () => {
    const ciYaml = fs.readFileSync(path.join(rootDir, '.github/workflows/ci.yml'), 'utf8');
    expect(ciYaml).toContain('sh scripts/audit-triad.sh .');
    expect(ciYaml).toContain('npx jest --no-cache');
    expect(ciYaml).toContain('npx playwright test');

    const output = execFileSync('sh', [path.join(rootDir, 'scripts/audit-triad.sh'), rootDir], {
      encoding: 'utf8'
    });
    expect(output).toContain('Audit PASSED (0 violations).');
  });
});
