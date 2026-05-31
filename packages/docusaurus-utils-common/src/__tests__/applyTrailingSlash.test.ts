/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {describe, expect, it} from 'vitest';
import applyTrailingSlash, {
  addTrailingSlash,
  type ApplyTrailingSlashParams,
  addLeadingSlash,
  removeTrailingSlash,
} from '../applyTrailingSlash';

function params(
  trailingSlash: boolean | undefined,
  baseUrl: string = '/',
): ApplyTrailingSlashParams {
  return {trailingSlash, baseUrl};
}

describe('applyTrailingSlash', () => {
  it('applies to empty', () => {
    expect(applyTrailingSlash('', params(true))).toBe('/');
    expect(applyTrailingSlash('', params(false))).toBe('');
    expect(applyTrailingSlash('', params(undefined))).toBe('');
  });

  it('does not apply to /', () => {
    expect(applyTrailingSlash('/', params(true))).toBe('/');
    expect(applyTrailingSlash('/', params(false))).toBe('/');
    expect(applyTrailingSlash('/', params(undefined))).toBe('/');

    expect(applyTrailingSlash('/?query#anchor', params(true))).toBe(
      '/?query#anchor',
    );
    expect(applyTrailingSlash('/?query#anchor', params(false))).toBe(
      '/?query#anchor',
    );
    expect(applyTrailingSlash('/?query#anchor', params(undefined))).toBe(
      '/?query#anchor',
    );
  });

  it('does not apply to /baseUrl/', () => {
    const baseUrl = '/baseUrl/';
    expect(applyTrailingSlash('/baseUrl/', params(true, baseUrl))).toBe(
      '/baseUrl/',
    );
    expect(applyTrailingSlash('/baseUrl/', params(false, baseUrl))).toBe(
      '/baseUrl/',
    );
    expect(applyTrailingSlash('/baseUrl/', params(undefined, baseUrl))).toBe(
      '/baseUrl/',
    );

    expect(
      applyTrailingSlash('/baseUrl/?query#anchor', params(true, baseUrl)),
    ).toBe('/baseUrl/?query#anchor');
    expect(
      applyTrailingSlash('/baseUrl/?query#anchor', params(false, baseUrl)),
    ).toBe('/baseUrl/?query#anchor');
    expect(
      applyTrailingSlash('/baseUrl/?query#anchor', params(undefined, baseUrl)),
    ).toBe('/baseUrl/?query#anchor');
  });

  it('does not apply to #anchor links', () => {
    expect(applyTrailingSlash('#', params(true))).toBe('#');
    expect(applyTrailingSlash('#', params(false))).toBe('#');
    expect(applyTrailingSlash('#', params(undefined))).toBe('#');
    expect(applyTrailingSlash('#anchor', params(true))).toBe('#anchor');
    expect(applyTrailingSlash('#anchor', params(false))).toBe('#anchor');
    expect(applyTrailingSlash('#anchor', params(undefined))).toBe('#anchor');
  });

  it('applies to simple paths', () => {
    expect(applyTrailingSlash('abc', params(true))).toBe('abc/');
    expect(applyTrailingSlash('abc', params(false))).toBe('abc');
    expect(applyTrailingSlash('abc', params(undefined))).toBe('abc');
    expect(applyTrailingSlash('abc/', params(true))).toBe('abc/');
    expect(applyTrailingSlash('abc/', params(false))).toBe('abc');
    expect(applyTrailingSlash('abc/', params(undefined))).toBe('abc/');
    expect(applyTrailingSlash('/abc', params(true))).toBe('/abc/');
    expect(applyTrailingSlash('/abc', params(false))).toBe('/abc');
    expect(applyTrailingSlash('/abc', params(undefined))).toBe('/abc');
    expect(applyTrailingSlash('/abc/', params(true))).toBe('/abc/');
    expect(applyTrailingSlash('/abc/', params(false))).toBe('/abc');
    expect(applyTrailingSlash('/abc/', params(undefined))).toBe('/abc/');
  });

  it('applies to path with #anchor', () => {
    expect(applyTrailingSlash('/abc#anchor', params(true))).toBe(
      '/abc/#anchor',
    );
    expect(applyTrailingSlash('/abc#anchor', params(false))).toBe(
      '/abc#anchor',
    );
    expect(applyTrailingSlash('/abc#anchor', params(undefined))).toBe(
      '/abc#anchor',
    );
    expect(applyTrailingSlash('/abc/#anchor', params(true))).toBe(
      '/abc/#anchor',
    );
    expect(applyTrailingSlash('/abc/#anchor', params(false))).toBe(
      '/abc#anchor',
    );
    expect(applyTrailingSlash('/abc/#anchor', params(undefined))).toBe(
      '/abc/#anchor',
    );
  });

  it('applies to path with ?search', () => {
    expect(applyTrailingSlash('/abc?search', params(true))).toBe(
      '/abc/?search',
    );
    expect(applyTrailingSlash('/abc?search', params(false))).toBe(
      '/abc?search',
    );
    expect(applyTrailingSlash('/abc?search', params(undefined))).toBe(
      '/abc?search',
    );
    expect(applyTrailingSlash('/abc/?search', params(true))).toBe(
      '/abc/?search',
    );
    expect(applyTrailingSlash('/abc/?search', params(false))).toBe(
      '/abc?search',
    );
    expect(applyTrailingSlash('/abc/?search', params(undefined))).toBe(
      '/abc/?search',
    );
  });

  it('applies to path with ?search#anchor', () => {
    expect(applyTrailingSlash('/abc?search#anchor', params(true))).toBe(
      '/abc/?search#anchor',
    );
    expect(applyTrailingSlash('/abc?search#anchor', params(false))).toBe(
      '/abc?search#anchor',
    );
    expect(applyTrailingSlash('/abc?search#anchor', params(undefined))).toBe(
      '/abc?search#anchor',
    );
    expect(applyTrailingSlash('/abc/?search#anchor', params(true))).toBe(
      '/abc/?search#anchor',
    );
    expect(applyTrailingSlash('/abc/?search#anchor', params(false))).toBe(
      '/abc?search#anchor',
    );
    expect(applyTrailingSlash('/abc/?search#anchor', params(undefined))).toBe(
      '/abc/?search#anchor',
    );
  });

  it('applies to fully qualified urls', () => {
    expect(
      applyTrailingSlash('https://xyz.com/abc?search#anchor', params(true)),
    ).toBe('https://xyz.com/abc/?search#anchor');
    expect(
      applyTrailingSlash('https://xyz.com/abc?search#anchor', params(false)),
    ).toBe('https://xyz.com/abc?search#anchor');
    expect(
      applyTrailingSlash(
        'https://xyz.com/abc?search#anchor',
        params(undefined),
      ),
    ).toBe('https://xyz.com/abc?search#anchor');
    expect(
      applyTrailingSlash('https://xyz.com/abc/?search#anchor', params(true)),
    ).toBe('https://xyz.com/abc/?search#anchor');
    expect(
      applyTrailingSlash('https://xyz.com/abc/?search#anchor', params(false)),
    ).toBe('https://xyz.com/abc?search#anchor');
    expect(
      applyTrailingSlash(
        'https://xyz.com/abc/?search#anchor',
        params(undefined),
      ),
    ).toBe('https://xyz.com/abc/?search#anchor');
  });

  it('does not apply to files with extensions', () => {
    expect(applyTrailingSlash('/assets/file.pdf', params(true))).toBe(
      '/assets/file.pdf',
    );
    expect(applyTrailingSlash('/assets/file.pdf', params(false))).toBe(
      '/assets/file.pdf',
    );
    expect(applyTrailingSlash('/assets/file.pdf/', params(true))).toBe(
      '/assets/file.pdf',
    );
    expect(applyTrailingSlash('/assets/file.pdf/', params(false))).toBe(
      '/assets/file.pdf',
    );
    expect(
      applyTrailingSlash('/assets/file.pdf?download=true#page-1', params(true)),
    ).toBe('/assets/file.pdf?download=true#page-1');
    expect(
      applyTrailingSlash(
        '/assets/file.pdf/?download=true#page-1',
        params(true),
      ),
    ).toBe('/assets/file.pdf?download=true#page-1');

    expect(applyTrailingSlash('/assets/file.docx', params(true))).toBe(
      '/assets/file.docx',
    );
    expect(applyTrailingSlash('/assets/file.docx/', params(true))).toBe(
      '/assets/file.docx',
    );
    expect(applyTrailingSlash('/assets/file.tar.gz', params(true))).toBe(
      '/assets/file.tar.gz',
    );
    expect(applyTrailingSlash('/assets/file.tar.gz/', params(true))).toBe(
      '/assets/file.tar.gz',
    );

    // 1. Missing extensions in previous allowlist (e.g. sitemap.xml, favicon.ico)
    expect(applyTrailingSlash('/sitemap.xml', params(true))).toBe(
      '/sitemap.xml',
    );
    expect(applyTrailingSlash('/favicon.ico', params(true))).toBe(
      '/favicon.ico',
    );
    expect(applyTrailingSlash('/manifest.webmanifest', params(true))).toBe(
      '/manifest.webmanifest',
    );
    expect(applyTrailingSlash('/media/clip.3gp', params(true))).toBe(
      '/media/clip.3gp',
    );
    expect(applyTrailingSlash('/archive/backup.7z', params(true))).toBe(
      '/archive/backup.7z',
    );
    expect(applyTrailingSlash('/static/app.x-javascript', params(true))).toBe(
      '/static/app.x-javascript',
    );
    expect(
      applyTrailingSlash(
        '/assets/report.pdf/?download=/assets/report.pdf/',
        params(true),
      ),
    ).toBe('/assets/report.pdf?download=/assets/report.pdf/');

    // 2. baseUrl with extension — guard bypass shouldNotApply
    expect(applyTrailingSlash('/cdn.js/', params(true, '/cdn.js/'))).toBe(
      '/cdn.js/',
    );

    // 3. trailingSlash: undefined with asset — legacy behavior preserved
    expect(applyTrailingSlash('/file.pdf/', params(undefined))).toBe(
      '/file.pdf/',
    );

    // 4. File extension with query string
    expect(applyTrailingSlash('/bundle.js?v=abc', params(true))).toBe(
      '/bundle.js?v=abc',
    );

    // 5. Path containing extension in intermediate segment (should still have trailing slash)
    expect(applyTrailingSlash('/acme.js/about', params(true))).toBe(
      '/acme.js/about/',
    );

    // 6. Domain-like path
    expect(applyTrailingSlash('https://company.io/docs', params(true))).toBe(
      'https://company.io/docs/',
    );

    // 7. trailingSlash: false with extension URL
    expect(applyTrailingSlash('/assets/file.pdf', params(false))).toBe(
      '/assets/file.pdf',
    );

    // Should still apply to version directories/numbers without typical file extensions
    expect(applyTrailingSlash('/docs/3.0', params(true))).toBe('/docs/3.0/');
    expect(applyTrailingSlash('/docs/3.0', params(false))).toBe('/docs/3.0');
    expect(applyTrailingSlash('/docs/3.0.0', params(true))).toBe(
      '/docs/3.0.0/',
    );

    // Should still apply to version directories with pre-release suffixes or v-prefixes
    expect(applyTrailingSlash('/docs/3.0rc1', params(true))).toBe(
      '/docs/3.0rc1/',
    );
    expect(applyTrailingSlash('/docs/v1.0-beta', params(true))).toBe(
      '/docs/v1.0-beta/',
    );
    expect(applyTrailingSlash('/docs/2.0.0-rc.1', params(true))).toBe(
      '/docs/2.0.0-rc.1/',
    );

    // Extension starting with a hyphen (not a valid extension, should get trailing slash)
    expect(applyTrailingSlash('/path/file.-ext', params(true))).toBe(
      '/path/file.-ext/',
    );
  });
});

describe('addTrailingSlash', () => {
  it('is no-op for path with trailing slash', () => {
    expect(addTrailingSlash('/abcd/')).toBe('/abcd/');
  });
  it('adds / for path without trailing slash', () => {
    expect(addTrailingSlash('/abcd')).toBe('/abcd/');
  });
});

describe('addLeadingSlash', () => {
  it('is no-op for path with leading slash', () => {
    expect(addLeadingSlash('/abc')).toBe('/abc');
  });
  it('adds / for path without leading slash', () => {
    expect(addLeadingSlash('abc')).toBe('/abc');
  });
});

describe('removeTrailingSlash', () => {
  it('is no-op for path without trailing slash', () => {
    expect(removeTrailingSlash('/abcd')).toBe('/abcd');
  });
  it('removes / for path with trailing slash', () => {
    expect(removeTrailingSlash('/abcd/')).toBe('/abcd');
  });
});
