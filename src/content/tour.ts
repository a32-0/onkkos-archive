export const TOUR = {
  label: "A first look",
  step: (at: number, of: number) => `${at} of ${of}`,
  skip: "Skip",
  back: "Back",
  next: "Next",
  done: "Done",
  steps: {
    navigation: {
      title: "Star Chart",
      body: "What each place has to master or collect. The ring shows how much gear you’ve mastered there.",
    },
    resume: {
      title: "Catch up",
      body: "Everything new from the update you pick on, and how to get it.",
    },
    goal: {
      title: "Search",
      body: "Look up anything you want, or take a milestone. You get every step, in order.",
    },
    profile: {
      title: "Profile",
      body: "Your account and your settings. Tutorial, in Settings, plays this tour again.",
    },
  },
} as const;
