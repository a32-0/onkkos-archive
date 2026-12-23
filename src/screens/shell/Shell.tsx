import type { ReactNode } from "react";

import { APP } from "@/content/app";
import { NAV, SHELL } from "@/content/nav";
import { TOUR } from "@/content/tour";
import { profileRoute, ROUTES } from "@/routes";
import { Header } from "@/ui/Header/Header";
import { PlayerChip } from "@/ui/PlayerChip/PlayerChip";
import { TabBar } from "@/ui/TabBar/TabBar";
import { TopBar } from "@/ui/TopBar/TopBar";

import { BackLink, Visit } from "./history";
import { KeepSpot } from "./KeepSpot";
import { Link } from "./Link";
import { Main } from "./Main";
import { News } from "./News";
import { ReadToast } from "./ReadToast";
import styles from "./Shell.module.css";
import { tabItems, type ShellTab } from "./tabs";
import { Tour, type TourStep } from "./Tour";
import { Unlocks } from "./Unlocks";
import type { ShellChrome } from "./voice";

export interface ShellBar {
  title: string;
  back: string;
  heading?: boolean;
}

function tourSteps(tab: ShellTab | null): TourStep[] {
  const tabs = tabItems(tab).map((item) => `nav[aria-label="${NAV.label}"] a[href="${item.href}"]`);
  const [navigation = "", resume = "", goal = ""] = tabs;
  return [
    { key: "navigation", anchor: navigation, ...TOUR.steps.navigation },
    { key: "resume", anchor: resume, ...TOUR.steps.resume },
    { key: "goal", anchor: goal, ...TOUR.steps.goal },
    { key: "profile", anchor: `header a[href="${profileRoute(tab)}"]`, ...TOUR.steps.profile },
  ];
}

export function Shell({
  chrome,
  tab,
  tabs,
  bar,
  children,
}: {
  chrome: ShellChrome;
  tab: ShellTab | null;
  tabs: boolean;
  bar?: ShellBar;
  children: ReactNode;
}) {
  const { player } = chrome;
  const items = tabItems(tab);
  return (
    <div
      className={styles.shell}
      data-relief={chrome.relief}
      data-motion={chrome.motion ?? undefined}
    >
      <Visit />
      {chrome.keepsSpot && <KeepSpot />}
      <div className={styles.top}>
        {!bar && (
          <Header
            variant="chip"
            wordmark={APP.name}
            home={ROUTES.system}
            link={Link}
            chip={
              <PlayerChip
                href={profileRoute(tab)}
                name={player.name}
                avatar={player.avatar}
                link={Link}
              />
            }
          />
        )}
        {bar && (
          <TopBar
            title={bar.title}
            back={bar.back}
            backLabel={SHELL.back}
            heading={bar.heading}
            link={BackLink}
          />
        )}
        <ReadToast player={player} />
      </div>
      <Main>{children}</Main>
      {tabs && !bar && (
        <div className={styles.bottom}>
          <TabBar label={NAV.label} items={items} placement="bottom" link={Link} />
        </div>
      )}
      {chrome.tour && tabs && !bar && <Tour steps={tourSteps(tab)} end={chrome.endTour} />}
      {chrome.news && <News end={chrome.endNews} />}
      {chrome.unlocks && <Unlocks view={chrome.unlocks} end={chrome.endUnlocks} />}
    </div>
  );
}
