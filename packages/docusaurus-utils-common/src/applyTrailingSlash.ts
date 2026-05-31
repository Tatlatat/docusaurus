/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {addPrefix, removeSuffix} from './stringUtils';
import type {DocusaurusConfig} from '@docusaurus/types';

export type ApplyTrailingSlashParams = Pick<
  DocusaurusConfig,
  'trailingSlash' | 'baseUrl'
>;

export function addTrailingSlash(str: string): string {
  return str.endsWith('/') ? str : `${str}/`;
}

// Extension must start with an alphabetic char (e.g., .png) or be one of the
// known digit-starting asset extensions (e.g., .7z, .3gp, .3g2, .3ds).
// This avoids false positives on versioned directories with pre-release suffixes
// like /docs/3.0rc1 or /docs/v1.0-beta. Hyphens at the start are disallowed.
const ASSET_FILE_EXTENSION_REGEX = /\.([a-z][a-z0-9-]{0,14}|7z|3gp|3g2|3ds)$/i;

function getPathFileExtension(pathname: string): string | null {
  const lastSegment = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  return lastSegment.match(ASSET_FILE_EXTENSION_REGEX)?.[1] ?? null;
}

// Trailing slash handling depends in some site configuration options
export default function applyTrailingSlash(
  path: string,
  options: ApplyTrailingSlashParams,
): string {
  const {trailingSlash, baseUrl} = options;

  if (path.startsWith('#')) {
    // Never apply trailing slash to an anchor link
    return path;
  }

  function handleTrailingSlash(str: string, trailing: boolean): string {
    return trailing ? addTrailingSlash(str) : removeTrailingSlash(str);
  }

  // undefined = legacy retrocompatible behavior
  if (typeof trailingSlash === 'undefined') {
    return path;
  }

  // Split into pathname and suffix (?query or #anchor) to avoid string replacement bugs
  const [pathname, suffix = ''] = path.split(/([#?].*)/) as [string, string?];

  // baseUrl guard FIRST — preserve invariant from #5077
  const shouldNotApply = pathname === '/' || pathname === baseUrl;
  if (shouldNotApply) {
    return path;
  }

  // Only prevent applying trailing slash when trailingSlash is true and it's an asset file.
  // Note: when trailingSlash is false, handleTrailingSlash will remove trailing slashes
  // from both pages and assets, which is the correct and desired behavior.
  if (trailingSlash === true && getPathFileExtension(pathname) !== null) {
    const cleanPathname = removeTrailingSlash(pathname);
    return `${cleanPathname}${suffix}`;
  }

  const newPathname = handleTrailingSlash(pathname, trailingSlash);

  return `${newPathname}${suffix}`;
}

/** Appends a leading slash to `str`, if one doesn't exist. */
export function addLeadingSlash(str: string): string {
  return addPrefix(str, '/');
}

/** Removes the trailing slash from `str`. */
export function removeTrailingSlash(str: string): string {
  return removeSuffix(str, '/');
}
