/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import {normalizeUrl} from '@docusaurus/utils';
import type {TagsListItem, TagModule} from '@docusaurus/utils';
import type {
  AuthorItemProp,
  AuthorWithKey,
  BlogPost,
  BlogSidebar,
  BlogTag,
  BlogTags,
} from '@docusaurus/plugin-content-blog';

export function toTagsProp({blogTags}: {blogTags: BlogTags}): TagsListItem[] {
  return Object.values(blogTags)
    .filter((tag) => !tag.unlisted)
    .map((tag) => ({
      label: tag.label,
      permalink: tag.permalink,
      description: tag.description,
      count: tag.items.length,
    }));
}

export function toTagProp({
  blogTagsListPath,
  tag,
}: {
  blogTagsListPath: string;
  tag: BlogTag;
}): TagModule {
  return {
    label: tag.label,
    permalink: tag.permalink,
    description: tag.description,
    allTagsPath: blogTagsListPath,
    count: tag.items.length,
    unlisted: tag.unlisted,
  };
}

export function toAuthorItemProp({
  author,
  count,
}: {
  author: AuthorWithKey;
  count: number;
}): AuthorItemProp {
  return {
    ...author,
    count,
  };
}

function toSidebarTags({
  blogTags,
}: {
  blogTags: BlogTags;
}): BlogSidebar['tags'] {
  return Object.values(blogTags)
    .filter((tag) => !tag.unlisted)
    .map((tag) => ({
      label: tag.label,
      permalink: tag.permalink,
      count: tag.items.length,
    }))
    .sort((a, b) => b.count - a.count);
}

function toSidebarFeedLinks({
  feedOptions,
  baseUrl,
  routeBasePath,
}: {
  feedOptions: import('@docusaurus/plugin-content-blog').FeedOptions;
  baseUrl: string;
  routeBasePath: string;
}): BlogSidebar['feedLinks'] {
  const feedTypes = feedOptions.type;
  if (!feedTypes || feedTypes.length === 0) {
    return undefined;
  }

  const feedFilenameMap: Record<string, string> = {
    rss: 'rss.xml',
    atom: 'atom.xml',
    json: 'feed.json',
  };

  const blogBaseUrl = normalizeUrl([baseUrl, routeBasePath]);

  return feedTypes.map((type) => {
    const filename = feedFilenameMap[type] ?? `${type}.xml`;
    return {
      type,
      url: normalizeUrl([blogBaseUrl, filename]),
      title: feedOptions.title,
    };
  });
}

export function toBlogSidebarProp({
  blogSidebarTitle,
  blogPosts,
  blogTags,
  feedOptions,
  archiveBasePath,
  tagsBasePath,
  baseUrl,
  routeBasePath,
}: {
  blogSidebarTitle: string;
  blogPosts: BlogPost[];
  blogTags?: BlogTags;
  feedOptions?: import('@docusaurus/plugin-content-blog').FeedOptions;
  archiveBasePath?: string | null;
  tagsBasePath?: string;
  baseUrl?: string;
  routeBasePath?: string;
}): BlogSidebar {
  const result: BlogSidebar = {
    title: blogSidebarTitle,
    items: blogPosts.map((blogPost) => ({
      title:
        blogPost.metadata.frontMatter.sidebar_label ?? blogPost.metadata.title,
      permalink: blogPost.metadata.permalink,
      unlisted: blogPost.metadata.unlisted,
      date: blogPost.metadata.date,
    })),
  };

  if (blogTags) {
    result.tags = toSidebarTags({blogTags});
  }

  if (archiveBasePath && baseUrl && routeBasePath) {
    result.archivePath = normalizeUrl([
      baseUrl,
      routeBasePath,
      archiveBasePath,
    ]);
  }

  if (tagsBasePath && baseUrl && routeBasePath) {
    result.tagsPath = normalizeUrl([baseUrl, routeBasePath, tagsBasePath]);
  }

  if (feedOptions && baseUrl && routeBasePath) {
    result.feedLinks = toSidebarFeedLinks({
      feedOptions,
      baseUrl,
      routeBasePath,
    });
  }

  return result;
}
