import { normalizeAction } from './utils.js';

export function toMcpTool(step) {
  const action = normalizeAction(step.action);
  switch (action) {
    case 'navigate':
    case 'open_url':
      return {
        name: 'browser_navigate',
        arguments: {
          url: step.url || step.value,
        },
      };
    case 'click':
      return {
        name: 'browser_click',
        arguments: {
          element: step.target,
        },
      };
    case 'type':
    case 'enter_text':
      return {
        name: 'browser_type',
        arguments: {
          element: step.target,
          text: step.value,
          submit: false,
        },
      };
    case 'press_enter':
      return {
        name: 'browser_press_key',
        arguments: {
          key: 'Enter',
        },
      };
    case 'hover':
      return {
        name: 'browser_hover',
        arguments: {
          element: step.target,
        },
      };
    case 'select':
      return {
        name: 'browser_select_option',
        arguments: {
          element: step.target,
          values: [step.value],
        },
      };
    case 'wait':
      return {
        name: 'browser_wait',
        arguments: {
          time: Number(step.value || 1000),
        },
      };
    default:
      return null;
  }
}

export function toPlaywrightLine(step) {
  const action = normalizeAction(step.action);
  switch (action) {
    case 'navigate':
    case 'open_url':
      return `await page.goto(${toLiteral(step.url || step.value)});`;
    case 'click':
      return `await page.getByRole('button', { name: ${toLiteral(step.target)} }).click();`;
    case 'type':
    case 'enter_text':
      return `await page.getByLabel(${toLiteral(step.target)}).fill(${toLiteral(step.value)});`;
    case 'press_enter':
      return "await page.keyboard.press('Enter');";
    case 'hover':
      return `await page.locator(${toLiteral(step.target)}).hover();`;
    case 'select':
      return `await page.locator(${toLiteral(step.target)}).selectOption(${toLiteral(step.value)});`;
    case 'assert_text':
      return `await expect(page.getByText(${toLiteral(step.expected || step.value)})).toBeVisible();`;
    case 'assert_url':
      return `await expect(page).toHaveURL(${toLiteral(step.expected || step.value)});`;
    default:
      return `// Unsupported action '${step.action}' from row ${step.sourceRow}`;
  }
}

function toLiteral(value) {
  return JSON.stringify(String(value || ''));
}
