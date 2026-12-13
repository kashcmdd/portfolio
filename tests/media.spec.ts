import { expect, test } from '@playwright/test';

/**
 * The two ambient videos used to inherit a Mux playback id that had never been
 * public, so every visitor opened a 403 and Safari — which plays HLS natively,
 * with no hls.js error event to catch — was left with a blank panel. Nothing in
 * lint, the build or the axe scan can see that: the page is accessible, it is
 * just empty.
 *
 * Playback itself is not asserted. Playwright's bundled Chromium has no
 * proprietary codecs, so an H.264 file legitimately cannot decode there; what
 * matters is that the element points at a local file and that no third-party
 * host is asked for video at all.
 */

const REMOTE_MEDIA = /(stream\.mux\.com|cloudfront\.net)/;

test('ambient videos come from local files and no dead stream is requested', async ({
  page,
}) => {
  const remote: string[] = [];
  page.on('request', (request) => {
    if (REMOTE_MEDIA.test(request.url())) remote.push(request.url());
  });

  await page.goto('');

  for (const section of ['#skills', '#contact']) {
    await page.locator(section).scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(1500);

  const videos = await page.locator('video').evaluateAll((elements) =>
    elements.map((element) => {
      const video = element as HTMLVideoElement;
      return {
        currentSrc: video.currentSrc || video.getAttribute('src') || '',
        poster: video.getAttribute('poster') || '',
      };
    })
  );

  expect(videos.length).toBeGreaterThanOrEqual(2);
  for (const video of videos) {
    expect(video.currentSrc).toMatch(/\/portfolio\/video\/[a-z]+\.mp4$/);
    expect(video.poster).toMatch(/\/portfolio\/video\/[a-z]+\.jpg$/);
  }

  // The failure mode this replaces: a 403 to the streaming host on every visit.
  expect(remote).toEqual([]);
});

test('reduced motion keeps the still frame and requests no video', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const videoRequests: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'media') videoRequests.push(request.url());
  });

  await page.goto('');
  for (const section of ['#skills', '#contact']) {
    await page.locator(section).scrollIntoViewIfNeeded();
  }
  await page.waitForTimeout(800);

  // A poster rather than a player: the texture stays, the stream does not.
  await expect(page.locator('#skills video')).toHaveCount(0);
  await expect(page.locator('#skills img[src*="/video/"]')).toHaveCount(1);
  expect(videoRequests).toEqual([]);
});
