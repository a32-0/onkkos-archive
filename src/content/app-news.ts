export const APP_NEWS = {
  version: "2.7.0",
  notes: [
    {
      title: "How to get comes first",
      line: "Every item opens with where it comes from.",
    },
    {
      title: "Wiki links that help",
      line: "Each step opens the page that explains it.",
    },
    {
      title: "Nothing to master",
      line: "The Void and Perita say so, instead of counting 0/0.",
    },
  ],
  hasMore: true,
} as const;

export const APP_UPDATED = {
  title: "Archive updated",
  version: (version: string) => `Version ${version}`,
  more: "And more…",
  releaseNotes: "Notes",
  close: "Got it",
} as const;
