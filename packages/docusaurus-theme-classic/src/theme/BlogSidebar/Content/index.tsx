/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React, {memo, type ReactNode} from 'react';
import Translate from '@docusaurus/Translate';
import {useThemeConfig} from '@docusaurus/theme-common';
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

function RecentPostsSection({
  items,
  yearGroupHeadingClassName,
  ListComponent,
  groupByYear,
}: {
  items: Props['items'];
  yearGroupHeadingClassName?: string;
  ListComponent: Props['ListComponent'];
  groupByYear: boolean;
}): ReactNode {
  if (groupByYear) {
    const itemsByYear = groupBlogSidebarItemsByYear(items);
    return (
      <>
        {itemsByYear.map(([year, yearItems]) => (
          <BlogSidebarYearGroup
            key={year}
            year={year}
            yearGroupHeadingClassName={yearGroupHeadingClassName}>
            <ListComponent items={yearItems} />
          </BlogSidebarYearGroup>
        ))}
      </>
    );
  }
  return <ListComponent items={items} />;
}

function TagsSection(): ReactNode {
  return (
    <Heading as="h3">
      <Translate id="theme.blog.sidebar.tagsTitle">Tags</Translate>
    </Heading>
  );
}

function ArchiveSection(): ReactNode {
  return (
    <Heading as="h3">
      <Translate id="theme.blog.sidebar.archiveTitle">Archive</Translate>
    </Heading>
  );
}

function FeedsSection(): ReactNode {
  return (
    <Heading as="h3">
      <Translate id="theme.blog.sidebar.feedsTitle">Feeds</Translate>
    </Heading>
  );
}

function BlogSidebarContent({
  items,
  yearGroupHeadingClassName,
  ListComponent,
}: Props): ReactNode {
  const themeConfig = useThemeConfig();
  const sectionItems = themeConfig.blog.sidebar.items ?? [
    {type: 'recentPosts'},
  ];

  return (
    <>
      {sectionItems.map((section) => {
        switch (section.type) {
          case 'recentPosts':
            return (
              <RecentPostsSection
                key="recentPosts"
                items={items}
                yearGroupHeadingClassName={yearGroupHeadingClassName}
                ListComponent={ListComponent}
                groupByYear={themeConfig.blog.sidebar.groupByYear}
              />
            );
          case 'tags':
            return <TagsSection key="tags" />;
          case 'archive':
            return <ArchiveSection key="archive" />;
          case 'rss':
            return <FeedsSection key="rss" />;
          default:
            return null;
        }
      })}
    </>
  );
}

export default memo(BlogSidebarContent);
