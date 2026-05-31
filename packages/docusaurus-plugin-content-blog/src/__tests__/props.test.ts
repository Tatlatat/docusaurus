/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {describe, expect, it} from 'vitest';
import {fromPartial} from '@total-typescript/shoehorn';
import {toBlogSidebarProp, toTagsProp} from '../props';
import type {BlogPost, BlogTags} from '@docusaurus/plugin-content-blog';

describe('toTagsProp', () => {
  type Tags = Parameters<typeof toTagsProp>[0]['blogTags'];
  type Tag = Tags[number];

  const tag1: Tag = {
    label: 'Tag 1',
    permalink: '/tag1',
    items: ['item1', 'item2'],
    pages: [],
    unlisted: false,
  };

  const tag2: Tag = {
    label: 'Tag 2',
    permalink: '/tag2',
    items: ['item3'],
    pages: [],
    unlisted: false,
  };

  function testTags(...tags: Tag[]) {
    const blogTags: Tags = {};
    tags.forEach((tag) => {
      blogTags[tag.permalink] = tag;
    });
    return toTagsProp({blogTags});
  }

  it('works', () => {
    expect(testTags(tag1, tag2)).toEqual([
      {
        count: tag1.items.length,
        label: tag1.label,
        permalink: tag1.permalink,
      },
      {
        count: tag2.items.length,
        label: tag2.label,
        permalink: tag2.permalink,
      },
    ]);
  });

  it('filters unlisted tags', () => {
    expect(testTags(tag1, {...tag2, unlisted: true})).toEqual([
      {
        count: tag1.items.length,
        label: tag1.label,
        permalink: tag1.permalink,
      },
    ]);

    expect(testTags({...tag1, unlisted: true}, tag2)).toEqual([
      {
        count: tag2.items.length,
        label: tag2.label,
        permalink: tag2.permalink,
      },
    ]);
  });
});

describe('toBlogSidebarProp', () => {
  function createBlogPost(overrides: Partial<BlogPost> = {}): BlogPost {
    return fromPartial({
      id: '1',
      metadata: {
        title: 'title 1',
        permalink: '/blog/blog-1',
        unlisted: false,
        date: '2021-01-01',
        frontMatter: {},
        authors: [{name: 'author'}],
        source: 'xyz',
        hasTruncateMarker: true,
        ...overrides.metadata,
      },
      ...overrides,
    });
  }

  it('creates sidebar prop without optional fields', () => {
    const blogPosts: BlogPost[] = [
      fromPartial({
        id: '1',
        metadata: {
          title: 'title 1',
          permalink: '/blog/blog-1',
          unlisted: false,
          date: '2021-01-01',
          frontMatter: {toto: 42},
          authors: [{name: 'author'}],
          source: 'xyz',
          hasTruncateMarker: true,
        },
      }),
      fromPartial({
        id: '2',
        metadata: {
          title: 'title 2',
          permalink: '/blog/blog-2',
          unlisted: true,
          date: '2024-01-01',
          frontMatter: {hello: 'world', sidebar_label: 'title 2 (custom)'},
          tags: [{label: 'tag1', permalink: '/tag1', inline: false}],
        },
      }),
    ];

    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts,
    });

    expect(sidebarProp).toMatchInlineSnapshot(`
      {
        "items": [
          {
            "date": "2021-01-01",
            "permalink": "/blog/blog-1",
            "title": "title 1",
            "unlisted": false,
          },
          {
            "date": "2024-01-01",
            "permalink": "/blog/blog-2",
            "title": "title 2 (custom)",
            "unlisted": true,
          },
        ],
        "title": "sidebar title",
      }
    `);
  });

  it('creates sidebar prop with tags sorted by count', () => {
    const blogTags: BlogTags = {
      '/tag-popular': {
        label: 'Popular Tag',
        permalink: '/tag-popular',
        description: 'A popular tag',
        items: ['post1', 'post2', 'post3'],
        pages: [],
        unlisted: false,
      },
      '/tag-less-popular': {
        label: 'Less Popular Tag',
        permalink: '/tag-less-popular',
        description: 'A less popular tag',
        items: ['post1'],
        pages: [],
        unlisted: false,
      },
      '/tag-unlisted': {
        label: 'Unlisted Tag',
        permalink: '/tag-unlisted',
        description: 'An unlisted tag',
        items: ['post1'],
        pages: [],
        unlisted: true,
      },
    };

    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
      blogTags,
    });

    expect(sidebarProp.tags).toEqual([
      {label: 'Popular Tag', permalink: '/tag-popular', count: 3},
      {label: 'Less Popular Tag', permalink: '/tag-less-popular', count: 1},
    ]);
    // Unlisted tags should be filtered out
    expect(sidebarProp.tags).toHaveLength(2);
  });

  it('creates sidebar prop with archive and tags paths', () => {
    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
      archiveBasePath: 'archive',
      tagsBasePath: 'tags',
      baseUrl: '/',
      routeBasePath: 'blog',
    });

    expect(sidebarProp.archivePath).toBe('/blog/archive');
    expect(sidebarProp.tagsPath).toBe('/blog/tags');
  });

  it('creates sidebar prop with feed links', () => {
    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
      feedOptions: {
        type: ['rss', 'atom'],
        title: 'Blog Feed',
        copyright: 'Copyright',
        xslt: {rss: null, atom: null},
      },
      baseUrl: '/',
      routeBasePath: 'blog',
    });

    expect(sidebarProp.feedLinks).toEqual([
      {type: 'rss', url: '/blog/rss.xml', title: 'Blog Feed'},
      {type: 'atom', url: '/blog/atom.xml', title: 'Blog Feed'},
    ]);
  });

  it('handles null archiveBasePath gracefully', () => {
    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
      archiveBasePath: null,
      baseUrl: '/',
      routeBasePath: 'blog',
    });

    expect(sidebarProp.archivePath).toBeUndefined();
  });

  it('does not include tags when blogTags is not provided', () => {
    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
    });

    expect(sidebarProp.tags).toBeUndefined();
  });

  it('does not include feed links when feedOptions has no type', () => {
    const sidebarProp = toBlogSidebarProp({
      blogSidebarTitle: 'sidebar title',
      blogPosts: [createBlogPost()],
      feedOptions: {
        type: null,
        copyright: 'Copyright',
        xslt: {rss: null, atom: null},
      },
      baseUrl: '/',
      routeBasePath: 'blog',
    });

    expect(sidebarProp.feedLinks).toBeUndefined();
  });
});
