"use client";

import {
  useEffect,
  useId,
  useOptimistic,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";

import { SHELL } from "@/content/nav";
import { RANK } from "@/content/rank";
import type { Choice } from "@/domain/choice";
import type { UpdateState } from "@/domain/types/update-state";
import type { RankOverviewView } from "@/screens/rank/state";
import { feedbackForm, releaseNotes } from "@/routes";
import { Alert } from "@/ui/Alert/Alert";
import { Button } from "@/ui/Button/Button";
import { ControlRow } from "@/ui/ControlRow/ControlRow";
import { Divider } from "@/ui/Divider/Divider";
import { LevelLine } from "@/ui/LevelLine/LevelLine";
import { List, ListEntry } from "@/ui/List/List";
import { LESS_MOTION } from "@/ui/motion";
import { RankOverview } from "@/ui/RankOverview/RankOverview";
import { Segmented } from "@/ui/Segmented/Segmented";
import { Sheet } from "@/ui/Sheet/Sheet";

import { Drawn } from "./Drawn";
import { forgetItems } from "../item/memory";
import { Link } from "./Link";
import styles from "./Profile.module.css";
import { readCycle, staleLine, useLocalTime } from "./read-cycle";
import { keptLevel, type ZoomSetting } from "./zoom";
import { Shell } from "./Shell";
import type { ShellTab } from "./tabs";
import type { ShellChrome } from "./voice";
import { FormWait } from "./Wait";

const FOLLOW_MS = 3_000;

function followResize(notify: () => void): () => void {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
}

function ZoomRow({ zoom }: { zoom: ZoomSetting }) {
  const level = useSyncExternalStore(
    followResize,
    () => keptLevel(document.cookie, zoom),
    () => zoom.level,
  );
  const options = zoom.levels.map((each) => ({
    value: String(each),
    label: SHELL.zoomLevel(each),
  }));
  const [, start] = useTransition();
  const choose = (value: string) => {
    const form = new FormData();
    form.set("zoom", value);
    start(() => zoom.choose(form));
  };
  return (
    <ControlRow label={SHELL.zoom}>
      <LevelLine
        label={SHELL.zoom}
        name="zoom"
        options={options}
        chosen={String(level)}
        onChoose={choose}
      />
    </ControlRow>
  );
}

function followMotion(notify: () => void): () => void {
  const query = window.matchMedia(LESS_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

function asksLessMotion(): boolean {
  return window.matchMedia(LESS_MOTION).matches;
}

function SwitchRow({
  label,
  name,
  value,
  choose,
}: {
  label: string;
  name: string;
  value: Choice;
  choose: (form: FormData) => Promise<void>;
}) {
  const [shown, show] = useOptimistic<string>(value);
  const [, start] = useTransition();
  return (
    <ControlRow label={label}>
      <Segmented
        label={label}
        options={[
          { value: "on", label: SHELL.on },
          { value: "off", label: SHELL.off },
        ]}
        chosen={shown}
        onChoose={(next) =>
          start(async () => {
            show(next);
            const form = new FormData();
            form.set(name, next);
            await choose(form);
          })
        }
      />
    </ControlRow>
  );
}

function updateLine(update: UpdateState): string {
  if (update.state === "current") return SHELL.upToDate;
  if (update.state === "downloading") return SHELL.downloading(update.version);
  if (update.state === "ready") return SHELL.installsOnRestart(update.version);
  return SHELL.unreachable;
}

export function Profile({
  chrome,
  tab,
  back,
  version = null,
  check,
  restart,
  store = false,
  rank = null,
  zoom = null,
}: {
  chrome: ShellChrome;
  tab: ShellTab | null;
  back: string;
  version?: string | null;
  check?: () => Promise<UpdateState>;
  restart?: () => Promise<void>;
  store?: boolean;
  rank?: RankOverviewView | null;
  zoom?: ZoomSetting | null;
}) {
  const { player, voice, disconnect, resetTour } = chrome;
  const calm = useSyncExternalStore(followMotion, asksLessMotion, () => false);
  const local = useLocalTime(player.nextReadAt);
  const [update, setUpdate] = useState<UpdateState | null>(null);
  const [checking, startCheck] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const ids = useId();
  useEffect(() => {
    if (update?.state !== "downloading" || !check) return;
    let live = true;
    const timer = setTimeout(
      () => void check().then((answer) => live && setUpdate(answer)),
      FOLLOW_MS,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [update, check]);
  const ask = () => {
    if (!check) return;
    startCheck(async () => {
      const answer = await check();
      startCheck(() => setUpdate(answer));
    });
  };
  return (
    <Shell chrome={chrome} tab={tab} tabs bar={{ title: SHELL.profile, back }}>
      <div className={styles.page}>
        {rank ? (
          <div className={styles.ranked}>
            <div className={styles.heading}>
              <p className={styles.place}>{player.name}</p>
              <p className={styles.kickers}>
                {!RANK.legendary(player.masteryRank) && (
                  <span className={styles.kicker}>{SHELL.masteryRank(player.masteryRank)}</span>
                )}
                <span className={styles.title}>{SHELL.rankTitle(player.masteryRank)}</span>
              </p>
            </div>
            <Drawn>
              <RankOverview {...rank} link={Link} />
            </Drawn>
          </div>
        ) : (
          <div className={styles.player}>
            {player.avatar ? (
              <img className={styles.glyph} src={player.avatar} alt="" />
            ) : (
              <span className={styles.avatar} aria-hidden />
            )}
            <p className={styles.name}>{player.name}</p>
            <div className={styles.rank}>
              <p className={styles.figure}>{SHELL.masteryRank(player.masteryRank)}</p>
              <p className={styles.caption}>{SHELL.rankTitle(player.masteryRank)}</p>
            </div>
          </div>
        )}
        <section className={styles.settings}>
          <Divider label={SHELL.settings} />
          <List label={SHELL.settings}>
            {zoom && (
              <ListEntry>
                <ZoomRow zoom={zoom} />
              </ListEntry>
            )}
            <ListEntry>
              <SwitchRow
                label={SHELL.relief}
                name="relief"
                value={chrome.relief}
                choose={chrome.setRelief}
              />
            </ListEntry>
            <ListEntry>
              <SwitchRow
                label={SHELL.motion}
                name="motion"
                value={chrome.motion ?? (calm ? "off" : "on")}
                choose={chrome.setMotion}
              />
            </ListEntry>
            {voice.met && (
              <ListEntry>
                <SwitchRow
                  label={SHELL.onkko}
                  name="onkko"
                  value={voice.on ? "on" : "off"}
                  choose={chrome.setOnkko}
                />
              </ListEntry>
            )}
            <ListEntry>
              <ControlRow label={SHELL.tutorial} action>
                <form action={resetTour} className={styles.reset}>
                  <Button variant="secondary" type="submit">
                    {SHELL.reset}
                  </Button>
                  <FormWait />
                </form>
              </ControlRow>
            </ListEntry>
          </List>
        </section>
        <section className={styles.settings}>
          <Divider label={SHELL.about} />
          <List label={SHELL.about}>
            {version && (
              <>
                <ListEntry>
                  <ControlRow label={SHELL.version}>
                    <span className={styles.version}>
                      <a
                        className={styles.notes}
                        href={releaseNotes(version)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={SHELL.releaseNotes(version)}
                      >
                        {version}
                        <span aria-hidden> ↗</span>
                      </a>
                    </span>
                  </ControlRow>
                </ListEntry>
                <ListEntry>
                  {store ? (
                    <ControlRow label={SHELL.updates}>
                      <span className={styles.version}>{SHELL.throughStore}</span>
                    </ControlRow>
                  ) : update ? (
                    <ControlRow label={SHELL.updates}>
                      <span className={styles.version} role="status">
                        {updateLine(update)}
                      </span>
                    </ControlRow>
                  ) : (
                    <ControlRow label={SHELL.updates} action>
                      <Button
                        variant="secondary"
                        loading={checking}
                        disabled={!check}
                        onClick={ask}
                      >
                        {checking ? SHELL.checking : SHELL.check}
                      </Button>
                    </ControlRow>
                  )}
                </ListEntry>
              </>
            )}
            {update?.state === "ready" && restart && (
              <ListEntry>
                <div className={styles.restart}>
                  <Button variant="secondary" onClick={() => void restart()}>
                    {SHELL.restartNow}
                  </Button>
                </div>
              </ListEntry>
            )}
            <ListEntry>
              <ControlRow label={SHELL.feedback}>
                <span className={styles.version}>
                  <a
                    className={styles.notes}
                    href={feedbackForm(version)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {SHELL.shareFeedback}
                    <span aria-hidden> ↗</span>
                  </a>
                </span>
              </ControlRow>
            </ListEntry>
          </List>
        </section>
        <div className={styles.foot}>
          {player.failedAt !== null && local !== null && (
            <Alert tone="warning" message={staleLine(player, local)} />
          )}
          {player.failedAt === null && local !== null && (
            <Alert
              tone="info"
              message={readCycle(player, local).map((part, index) => (
                <span key={index} className={part.strong ? styles.strong : undefined}>
                  {part.text}
                </span>
              ))}
            />
          )}
          <Button variant="danger" onClick={() => setLeaving(true)}>
            {SHELL.disconnect}
          </Button>
          <Sheet
            open={leaving}
            onClose={() => setLeaving(false)}
            labelledBy={`${ids}-title`}
            describedBy={`${ids}-body`}
          >
            <h2 id={`${ids}-title`} className={styles.confirmTitle}>
              {SHELL.disconnectTitle}
            </h2>
            <p id={`${ids}-body`} className={styles.confirmBody}>
              {SHELL.disconnectBody}
            </p>
            <form action={disconnect} onSubmit={forgetItems} className={styles.confirmActions}>
              <Button variant="danger" type="submit">
                {SHELL.disconnect}
              </Button>
              <Button variant="secondary" data-first onClick={() => setLeaving(false)}>
                {SHELL.cancel}
              </Button>
              <FormWait />
            </form>
          </Sheet>
        </div>
      </div>
    </Shell>
  );
}
