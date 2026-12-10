import { expect, test } from '@playwright/test';

/**
 * REST API tests with Playwright's built-in `request` fixture (no browser).
 * Target: JSONPlaceholder, a public fake API.
 */
test.describe('Posts API', () => {
  test('GET /posts returns 100 posts with the expected fields', async ({ request }) => {
    const response = await request.get('/posts');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const posts = await response.json();
    expect(posts).toHaveLength(100);
    for (const post of posts) {
      expect(post).toEqual({
        userId: expect.any(Number),
        id: expect.any(Number),
        title: expect.any(String),
        body: expect.any(String),
      });
    }
  });

  test('GET /posts/1 returns the requested post', async ({ request }) => {
    const response = await request.get('/posts/1');

    expect(response.ok()).toBeTruthy();
    expect(await response.json()).toMatchObject({ id: 1, userId: 1 });
  });

  test('GET a post that does not exist returns 404', async ({ request }) => {
    const response = await request.get('/posts/99999');

    expect(response.status()).toBe(404);
  });

  test('GET /comments?postId=1 only returns comments for post 1', async ({ request }) => {
    const response = await request.get('/comments', { params: { postId: 1 } });
    const comments = await response.json();

    expect(comments.length).toBeGreaterThan(0);
    expect(comments.every((c: { postId: number }) => c.postId === 1)).toBe(true);
  });

  test('POST /posts creates a post and echoes the payload', async ({ request }) => {
    const payload = { title: 'Test automation', body: 'Created by Playwright', userId: 7 };

    const response = await request.post('/posts', { data: payload });

    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ ...payload, id: expect.any(Number) });
  });
});
