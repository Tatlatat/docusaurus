/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

// @vitest-environment jsdom
import {describe, expect, it} from 'vitest';
import {renderHook} from '@testing-library/react';
import {useScrollToActiveItem} from '../useScrollToActiveItem';

function createMockContainer() {
  const container = document.createElement('div');
  container.className = 'menu';

  // Mock offsetParent to indicate it is visible
  Object.defineProperty(container, 'offsetParent', {
    value: document.body,
    configurable: true,
  });

  Object.defineProperty(container, 'clientHeight', {
    value: 200,
    configurable: true,
  });

  let scrollTopVal = 0;
  Object.defineProperty(container, 'scrollTop', {
    get() {
      return scrollTopVal;
    },
    set(val) {
      scrollTopVal = val;
    },
    configurable: true,
  });

  container.getBoundingClientRect = () =>
    ({
      top: 100,
      height: 200,
    }) as DOMRect;

  return container;
}

describe('useScrollToActiveItem', () => {
  it('scrolls down when leaf item is below visible area', () => {
    const container = createMockContainer();
    const leafItem = document.createElement('a');
    leafItem.setAttribute('aria-current', 'page');
    container.appendChild(leafItem);

    // 300px relative offset, which is below 200px clientHeight
    leafItem.getBoundingClientRect = () =>
      ({
        top: 400,
        height: 50,
      }) as DOMRect;

    const ref = {current: container};
    renderHook(() => useScrollToActiveItem(ref, '/page'));

    // scrollTop = itemBottom (350) - clientHeight (200) = 150
    expect(container.scrollTop).toBe(150);
  });

  it('scrolls up when leaf item is above visible area', () => {
    const container = createMockContainer();
    container.scrollTop = 150; // starts scrolled down

    const leafItem = document.createElement('a');
    leafItem.setAttribute('aria-current', 'page');
    container.appendChild(leafItem);

    // 100px relative offset, which is above 150px scrollTop
    leafItem.getBoundingClientRect = () =>
      ({
        top: 50,
        height: 50,
      }) as DOMRect;

    const ref = {current: container};
    renderHook(() => useScrollToActiveItem(ref, '/page'));

    // scrollTop = itemTop (100)
    expect(container.scrollTop).toBe(100);
  });

  it('does not scroll when item is already in view', () => {
    const container = createMockContainer();
    container.scrollTop = 50;

    const leafItem = document.createElement('a');
    leafItem.setAttribute('aria-current', 'page');
    container.appendChild(leafItem);

    // 100px relative offset, which is in view:
    // between scrollTop (50) and scrollTop + clientHeight (250)
    leafItem.getBoundingClientRect = () =>
      ({
        top: 150,
        height: 50,
      }) as DOMRect;

    const ref = {current: container};
    renderHook(() => useScrollToActiveItem(ref, '/page'));

    expect(container.scrollTop).toBe(50);
  });

  it('does not scroll if container is hidden (offsetParent null)', () => {
    const container = createMockContainer();
    Object.defineProperty(container, 'offsetParent', {
      value: null,
      configurable: true,
    });

    const leafItem = document.createElement('a');
    leafItem.setAttribute('aria-current', 'page');
    container.appendChild(leafItem);

    leafItem.getBoundingClientRect = () =>
      ({
        top: 400,
        height: 50,
      }) as DOMRect;

    const ref = {current: container};
    renderHook(() => useScrollToActiveItem(ref, '/page'));

    expect(container.scrollTop).toBe(0);
  });

  it('triggers scroll via MutationObserver when category expands lazily', async () => {
    const container = createMockContainer();
    const ref = {current: container};
    renderHook(() => useScrollToActiveItem(ref, '/page'));

    expect(container.scrollTop).toBe(0);

    // Now append the active page link (lazy loaded)
    const leafItem = document.createElement('a');
    leafItem.setAttribute('aria-current', 'page');
    leafItem.getBoundingClientRect = () =>
      ({
        top: 400,
        height: 50,
      }) as DOMRect;

    container.appendChild(leafItem);

    // Wait for the MutationObserver to fire
    await new Promise((resolve) => {
      setTimeout(resolve, 50);
    });

    expect(container.scrollTop).toBe(150);
  });
});
