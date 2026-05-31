/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {useEffect, type RefObject} from 'react';

/**
 * Scrolls the active sidebar menu item into the visible area of the sidebar
 * container when the active path changes (e.g., when navigating via a direct
 * link). Only scrolls the sidebar container itself, not the main window.
 *
 * @note This hook expects the `containerRef` target to be inside a scrollable
 * container with the `.menu` class (the default structure of Docusaurus
 * sidebar menus on both Desktop and Mobile). If no `.menu` ancestor is found,
 * the hook does nothing.
 */
export function useScrollToActiveItem(
  containerRef: RefObject<HTMLElement | null>,
  activePath: string,
): void {
  useEffect(() => {
    const rawContainer = containerRef.current;
    if (!rawContainer) {
      return undefined;
    }

    // Find the actual scrollable container (which has the .menu class)
    const container = rawContainer.closest('.menu') as HTMLElement;
    if (!container) {
      return undefined;
    }

    let scrolled = false;
    let observer: MutationObserver | null = null;

    function checkAndScroll() {
      if (scrolled) {
        return;
      }

      // If container is hidden (e.g., hidden mobile sidebar), do not scroll yet
      if (container.offsetParent === null || container.clientHeight === 0) {
        return;
      }

      // Find the leaf active item (closest matching the page URL or deepest active)
      const leafItem = container.querySelector(
        '[aria-current="page"]',
      ) as HTMLElement | null;
      const activeItem =
        leafItem ||
        (Array.from(
          container.querySelectorAll('.menu__link--active'),
        ).pop() as HTMLElement | null);

      if (activeItem) {
        const containerRect = container.getBoundingClientRect();
        const activeItemRect = activeItem.getBoundingClientRect();

        // If the rects have zero size, it is not actually visible/layouted yet
        if (activeItemRect.height === 0 || containerRect.height === 0) {
          return;
        }

        // Calculate offsetTop and offsetBottom relative to the scroll container
        const itemTop =
          activeItemRect.top - containerRect.top + container.scrollTop;
        const itemBottom = itemTop + activeItemRect.height;
        const {scrollTop, clientHeight} = container;

        if (itemTop < scrollTop) {
          // Active item is above the visible area — scroll up
          container.scrollTop = itemTop;
        } else if (itemBottom > scrollTop + clientHeight) {
          // Active item is below the visible area — scroll down
          container.scrollTop = itemBottom - clientHeight;
        }

        // Only mark scrolled = true if we found the leaf item (aria-current="page")
        if (leafItem) {
          scrolled = true;
          if (observer) {
            observer.disconnect();
            observer = null;
          }
        }
      }
    }

    // Attempt to scroll immediately
    checkAndScroll();

    // Set up MutationObserver to handle lazy-loaded collapsible categories
    if (!scrolled) {
      observer = new MutationObserver(() => {
        checkAndScroll();
      });
      observer.observe(container, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [containerRef, activePath]);
}
