# Salesforce MCP Tester (Local MVP)

Local app to connect Playwright MCP with Salesforce-oriented manual testing flow:
- Import CSV/XLSX test cases
- Group and generate Playwright scripts module-wise
- Review generated scripts before run
- Optionally auto-run generated module tests

Detailed documentation:
- [docs/Salesforce-MCP-Tester-Guide.md](docs/Salesforce-MCP-Tester-Guide.md)
- [docs/Salesforce-MCP-Tester-Guide.html](docs/Salesforce-MCP-Tester-Guide.html)

## 1) Install

```bash
cd apps/salesforce-mcp-tester
npm install
```

Windows PowerShell users can run `npm.cmd install` if script execution policy blocks `npm`.

## 2) Configure

```bash
copy .env.example .env
```

Set Salesforce sandbox values in `.env`:
- `SF_LOGIN_URL`
- `SF_USERNAME`
- `SF_PASSWORD`

## 3) Start app

```bash
npm run start
```

Open `http://localhost:4300`.

## 4) CSV/XLSX columns

Use [testcase-template.csv](testcase-template.csv) as the starter template.

Required columns:
- `module`
- `test_name`
- `step_order`
- `action`

Optional columns:
- `test_case_id`
- `target`
- `value`
- `expected`
- `url`
- `notes`

## 5) Supported actions

- `navigate` / `open_url`
- `click`
- `type` / `enter_text`
- `press_enter`
- `hover`
- `select`
- `assert_text`
- `assert_url`

## 6) Execution modes

- **Review First**: only generates scripts into `generated-tests/`
- **Generate + Auto Run**: generates scripts then starts Playwright test run

## Notes

- Generated files are written per module as `generated-tests/<module>.spec.ts`.
- The app attempts MCP-backed code generation first; if MCP output is unavailable for a step, it falls back to deterministic Playwright line templates.
- Current storage is in-memory for datasets and run metadata.
