# Salesforce MCP Tester Guide

## 1. What this app does

Salesforce MCP Tester is a local application that helps a manual tester turn structured test cases into Playwright automation scripts.

The app is designed to work with Playwright MCP and supports a module-wise testing flow.

Example:
- Module: Course Management
- Test case: Create a new course
- Steps: Login, open Course Management, click Create, enter values, save, validate message

The application can:
- Import test cases from CSV or Excel files
- Group test cases by module
- Convert steps into Playwright automation logic
- Generate Playwright test files module-wise
- Let the tester review generated scripts before execution
- Run all generated tests or only one module
- Show run history and run status in the UI

## 2. Main workflow

The app follows this sequence:

1. Prepare test cases in CSV or XLSX format
2. Start the local app
3. Upload the test case file
4. Select the imported dataset
5. Generate scripts in review mode or generate and run immediately
6. Review generated files inside the generated-tests folder
7. Run a specific module or all modules
8. Inspect the run result from the UI

## 3. Prerequisites

Before using the app, make sure the following are available:

### Software
- Node.js 18 or later
- npm
- A local browser supported by Playwright
- Access to Salesforce Sandbox

### Repository requirements
- This repository must already exist locally
- The app is inside the folder apps/salesforce-mcp-tester
- Dependencies for this app must be installed

### Salesforce requirements
- Salesforce sandbox login URL
- Salesforce username
- Salesforce password or password+token combination
- Stable selectors or clear field labels in the target Salesforce pages

## 4. Folder location

The application is located here:

apps/salesforce-mcp-tester

Important folders and files:
- apps/salesforce-mcp-tester/package.json
- apps/salesforce-mcp-tester/.env.example
- apps/salesforce-mcp-tester/testcase-template.csv
- apps/salesforce-mcp-tester/generated-tests
- apps/salesforce-mcp-tester/src/public
- apps/salesforce-mcp-tester/src/routes/api.js
- apps/salesforce-mcp-tester/src/services

## 5. Install the app

Open a terminal in the repository root and run:

```bash
cd apps/salesforce-mcp-tester
npm install
```

If PowerShell blocks npm, use:

```bash
npm.cmd install
```

## 6. Configure environment variables

Create a local environment file from the sample:

```bash
copy .env.example .env
```

Update the values in the .env file.

Example:

```env
PORT=4300
SF_LOGIN_URL=https://test.salesforce.com
SF_USERNAME=your.username@example.com
SF_PASSWORD=your-password-and-token
SF_BROWSER=chrome
SF_HEADLESS=false
AUTO_RUN_DEFAULT=false
```

Explanation:
- PORT: local web server port
- SF_LOGIN_URL: Salesforce sandbox login page
- SF_USERNAME: Salesforce login user
- SF_PASSWORD: Salesforce password or password+security token
- SF_BROWSER: browser channel used for execution
- SF_HEADLESS: false opens browser, true runs in background
- AUTO_RUN_DEFAULT: reserved for default execution preference

## 7. Start the app

Run:

```bash
npm run start
```

If needed on PowerShell:

```bash
npm.cmd run start
```

Then open this URL in the browser:

http://localhost:4300

## 8. How to prepare test cases

Use the sample template file:

apps/salesforce-mcp-tester/testcase-template.csv

### Required columns
- module
- test_name
- step_order
- action

### Optional columns
- test_case_id
- target
- value
- expected
- url
- notes

### Supported actions
- navigate
- open_url
- click
- type
- enter_text
- press_enter
- hover
- select
- assert_text
- assert_url

### Example row set

```csv
module,test_case_id,test_name,step_order,action,target,value,expected,url,notes
course management,CM_001,Create course happy path,1,navigate,,,,https://test.salesforce.com,Open sandbox login
course management,CM_001,Create course happy path,2,type,Username input,qa.user@example.com,,,Fill username
course management,CM_001,Create course happy path,3,type,Password input,secret-value,,,Fill password
course management,CM_001,Create course happy path,4,click,Log In button,,,,Submit login
course management,CM_001,Create course happy path,5,assert_text,,,Home,,Landing page check
```

## 9. How to use the UI

The UI has four main sections.

### Import Test Cases
- Click Upload
- Select a CSV or XLSX file
- The app imports and stores the dataset in memory

### Generate Scripts
- Choose the imported dataset
- Click Generate (Review First) to only create files
- Click Generate + Auto Run to create files and immediately start execution

### Run Module
- Enter a module name such as course-management
- Click Run Module to execute only that module

### Runs
- Click Refresh Runs to view execution state
- Review run id, status, module, and completion details

## 10. Generated output

Generated Playwright spec files are written here:

apps/salesforce-mcp-tester/generated-tests

The app creates one spec file per module.

Example:
- course-management.spec.ts
- lead-management.spec.ts
- user-administration.spec.ts

## 11. Review-first mode vs auto-run mode

### Review-first mode
Use this when the tester wants to inspect the generated script before running.

Result:
- Playwright spec files are created
- No test run starts automatically

### Auto-run mode
Use this when the tester wants the system to generate and immediately execute the tests.

Result:
- Playwright spec files are created
- Test execution starts immediately
- Run status appears in the Runs section

## 12. Current limitations

This MVP currently has these limits:
- Dataset storage is in memory only
- Run history is not persisted across app restarts
- Salesforce selectors may require refinement for complex Lightning pages
- The app currently supports a defined list of actions only
- Generated scripts may still need tester review before production use

## 13. Troubleshooting

### App does not start
Check:
- Node.js version is 18+
- npm dependencies are installed
- The selected port is free

### Upload fails
Check:
- CSV/XLSX columns match the expected schema
- Required columns are present
- File content is not empty

### Run fails
Check:
- Salesforce credentials are correct
- Browser is available for Playwright execution
- Module name matches the generated module slug
- Generated test files exist inside generated-tests

### PowerShell blocks npm
Use npm.cmd instead of npm.

## 14. Recommended operating process

Recommended approach for testers:
- Start with one module only
- Use review-first mode first
- Validate generated selectors and assertions
- Run that single module
- Refine the input test cases if required
- Expand to more modules once the flow is stable

## 15. Summary

This app is a local tester-assist tool that converts structured manual test cases into module-wise Playwright scripts for Salesforce testing. It is best used as a review-and-run tool during early automation design and manual validation.
