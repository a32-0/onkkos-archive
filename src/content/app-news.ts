export const APP_NEWS = {
  version: "2.8.0",
  notes: [
    {
      title: "A truer Mastery Rank",
      line: "Your progress now counts Amps, the Plexus, Venari and more.",
    },
    {
      title: "Companions at their real rank",
      line: "MOAs, Hounds and K-Drives showed a higher rank than yours.",
    },
    {
      title: "Clearer notes",
      line: "Profile shows when your data was read, over Disconnect.",
    },
  ],
  hasMore: true,
} as const;

export const APP_UPDATED = {
  title: "Archive updated",
  version: (version: string) => `Version ${version}`,
  more: "And more…",
  releaseNotes: "Notes",
  feedback: "Something missing or wrong?",
  shareFeedback: "Share feedback",
  close: "Got it",
} as const;
