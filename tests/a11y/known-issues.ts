/**
 * Accessibility baseline: serious/critical violations that were triaged and
 * accepted for now, with the reason. Anything NOT listed here fails the test.
 *
 * How to triage a new violation:
 *   1. Run `npm run test:a11y`, open the report, read the "summary" attachment.
 *   2. Follow the rule's helpUrl to understand the issue.
 *   3. Either it's a regression -> leave the test failing and report a defect,
 *      or it's a known issue you can't fix (here: we don't own Sauce Demo) ->
 *      add it below with a short justification.
 *
 * Format: { pageName: { ruleId: 'why it is accepted' } }
 */
export type PageName =
  | 'login'
  | 'login-error'
  | 'inventory'
  | 'cart'
  | 'checkout-information'
  | 'checkout-overview';

export const KNOWN_ISSUES: Partial<Record<PageName, Record<string, string>>> = {
  // Example (fill in after your first run):
  // inventory: {
  //   'select-name': 'Sort dropdown has no accessible name. Third-party demo site, logged as known issue.',
  // },
};
