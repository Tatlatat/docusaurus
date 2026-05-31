/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React, {memo, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';
import Translate from '@docusaurus/Translate';
import {groupBlogSidebarItemsByYear} from '@docusaurus/plugin-content-blog/client';
import Heading from '@theme/Heading';
import type {Props} from '@theme/BlogSidebar/Content';

function BlogSidebarYearGroup({
  year,
  yearGroupHeadingClassName,
  children,
}: {
  year: string;
  yearGroupHeadingClassName?: string;
  children: ReactNode;
}) {
  return (
    <div role="group">
      <Heading as="h3" className={yearGroupHeadingClassName}>
        {year}
      </Heading>
      {children}
    </div>
  );
}

function BlogSidebarTagsSection({
  tags,
  tagsPath,
}: {
  tags: NonNullable<Props['sidebar']>['tags'];
  tagsPath?: string;
}): ReactNode {
  if (!tags || tags.length === 0) {
    return null;
  }

  const limit = 20;
  const displayedTags = tags.slice(0, limit);
  const remainingCount = tags.length - limit;

  return (
    <div className="margin-top--md">
      <Heading as="h3">
        <Translate
          id="theme.blog.sidebar.tagsSectionTitle"
          description="The title for the tags section in the blog sidebar">
          Tags
        </Translate>
      </Heading>
      <ul className="clean-list">
        {displayedTags.map((tag) => (
          <li key={tag.permalink} className="margin-bottom--sm">
            <Link to={tag.permalink}>
              {tag.label} <small>({tag.count})</small>
            </Link>
          </li>
        ))}
        {tagsPath && (
          <li className="margin-top--sm">
            <Link to={tagsPath}>
              <Translate
                id="theme.blog.sidebar.viewAllTags"
                description="The label for the link to view all tags in the blog sidebar">
                View all tags
              </Translate>
              {remainingCount > 0 && (
                <>
                  {' '}
                  <small>
                    <Translate
                      id="theme.blog.sidebar.andMoreTags"
                      values={{count: remainingCount}}
                      description="The label for remaining tags count in the sidebar">
                      {'({count} more)'}
                    </Translate>
                  </small>
                </>
              )}
            </Link>
          </li>
        )}
      </ul>
    </div>
  );
}

function BlogSidebarArchiveSection({
  archivePath,
}: {
  archivePath?: string;
}): ReactNode {
  if (!archivePath) {
    return null;
  }

  return (
    <div className="margin-top--md">
      <Heading as="h3">
        <Translate
          id="theme.blog.sidebar.archiveSectionTitle"
          description="The title for the archive section in the blog sidebar">
          Archives
        </Translate>
      </Heading>
      <ul className="clean-list">
        <li>
          <Link to={archivePath}>
            <Translate
              id="theme.blog.sidebar.archiveLink"
              description="The label for the archive link in the blog sidebar">
              View all posts
            </Translate>
          </Link>
        </li>
      </ul>
    </div>
  );
}

function BlogSidebarFeedSection({
  feedLinks,
}: {
  feedLinks?: {type: string; url: string; title?: string}[];
}): ReactNode {
  if (!feedLinks || feedLinks.length === 0) {
    return null;
  }

  const feedLabels: Record<string, string> = {
    rss: 'RSS',
    atom: 'Atom',
    json: 'JSON',
  };

  return (
    <div className="margin-top--md">
      <Heading as="h3">
        <Translate
          id="theme.blog.sidebar.subscribeSectionTitle"
          description="The title for the subscribe/feeds section in the blog sidebar">
          Subscribe
        </Translate>
      </Heading>
      <ul className="clean-list">
        {feedLinks.map((feed) => (
          <li key={feed.type} className="margin-bottom--sm">
            <Link
              to={feed.url}
              target="_blank"
              rel="noopener noreferrer"
              autoAddBaseUrl={false}>
              {feed.title ?? feedLabels[feed.type] ?? feed.type.toUpperCase()}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BlogSidebarContent({
  items,
  yearGroupHeadingClassName,
  ListComponent,
  sidebar,
}: Props): ReactNode {
  const themeConfig = useThemeConfig();

  const recentPostsSection = themeConfig.blog.sidebar.groupByYear ? (
    <>
      {groupBlogSidebarItemsByYear(items).map(([year, yearItems]) => (
        <BlogSidebarYearGroup
          key={year}
          year={year}
          yearGroupHeadingClassName={yearGroupHeadingClassName}>
          <ListComponent items={yearItems} />
        </BlogSidebarYearGroup>
      ))}
    </>
  ) : (
    <ListComponent items={items} />
  );

  return (
    <>
      {recentPostsSection}
      {sidebar && (
        <BlogSidebarTagsSection
          tags={sidebar.tags}
          tagsPath={sidebar.tagsPath}
        />
      )}
      {sidebar && (
        <BlogSidebarArchiveSection archivePath={sidebar.archivePath} />
      )}
      {sidebar && <BlogSidebarFeedSection feedLinks={sidebar.feedLinks} />}
    </>
  );
}

export default memo(BlogSidebarContent);
