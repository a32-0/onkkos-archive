import { APP } from "@/content/app";
import { FEATURES } from "@/content/features";
import { VOICE } from "@/content/voice";
import { catchUpAt, ROUTES } from "@/routes";
import { Button } from "@/ui/Button/Button";
import { ChoiceCard } from "@/ui/ChoiceCard/ChoiceCard";
import { Header } from "@/ui/Header/Header";
import { OnkkoLine } from "@/ui/OnkkoLine/OnkkoLine";

import { Link } from "../shell/Link";
import { ReadToast } from "../shell/ReadToast";
import type { ShellPlayer } from "../shell/read-cycle";
import styles from "./TwoWaysIn.module.css";
import { ICONS } from "@/ui/Icon/language";

export function TwoWaysIn({
  name,
  voice,
  skip,
  player,
}: {
  name: string | null;
  voice: boolean;
  skip: string;
  player: ShellPlayer;
}) {
  return (
    <div className={styles.screen}>
      <div className={styles.top}>
        <Header variant="wordmark" wordmark={APP.name} />
        <ReadToast player={player} />
      </div>
      <main className={styles.page}>
        <div className={styles.intro}>
          {voice && <OnkkoLine place="top" line={VOICE.features(name)} accent={name} />}
          <h1 className={styles.title}>{FEATURES.title}</h1>
          <p className={styles.lead}>{FEATURES.lead}</p>
        </div>

        <div className={styles.cards}>
          <ChoiceCard
            use="two-ways-in"
            href={catchUpAt("resume")}
            icon={ICONS.tab.catchUp}
            title={FEATURES.catchUp.title}
            line={FEATURES.catchUp.line}
            link={Link}
          />
          <ChoiceCard
            use="two-ways-in"
            href={ROUTES.goals}
            icon={ICONS.tab.search}
            title={FEATURES.goals.title}
            line={FEATURES.goals.line}
            link={Link}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" href={skip} link={Link}>
            {FEATURES.skip}
          </Button>
          <Button variant="text" href={ROUTES.connect} link={Link}>
            {FEATURES.back}
          </Button>
        </div>
      </main>
    </div>
  );
}
