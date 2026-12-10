import { createBdd, test as base } from 'playwright-bdd';
import { pageFixtures, type PageFixtures } from '../../fixtures/pages';

// Same page objects as the E2E tests, made available to the Gherkin steps
export const test = base.extend<PageFixtures>(pageFixtures);
export const { Given, When, Then } = createBdd(test);
