"use client";

import { useState } from "react";

import { ITEM } from "@/content/item";
import { MAP } from "@/content/system";
import { VOICE } from "@/content/voice";
import type { ItemView } from "@/routes";
import { BuiltInto } from "@/ui/BuiltInto/BuiltInto";
import { ControlRow } from "@/ui/ControlRow/ControlRow";
import { Divider } from "@/ui/Divider/Divider";
import { ItemHero } from "@/ui/ItemHero/ItemHero";
import { ModEffect } from "@/ui/ModEffect/ModEffect";
import { ModOverview } from "@/ui/ModOverview/ModOverview";
import { OnkkoLine } from "@/ui/OnkkoLine/OnkkoLine";
import { PlaceCrumb } from "@/ui/PlaceCrumb/PlaceCrumb";
import { RouteLine, RouteList } from "@/ui/RouteLine/RouteLine";
import { Segmented, type SegmentedOption } from "@/ui/Segmented/Segmented";
import { SummaryRow } from "@/ui/SummaryRow/SummaryRow";

import { Link } from "../shell/Link";
import { Shell } from "../shell/Shell";
import type { ShellChrome } from "../shell/voice";
import { useItemMemory } from "./memory";
import { Steps } from "./steps/Steps";
import styles from "./Item.module.css";
import type { ItemPageView } from "./state";

const VIEWS: readonly [SegmentedOption, SegmentedOption] = [
  { value: "summary", label: ITEM.summary },
  { value: "steps", label: ITEM.steps },
];

function isView(value: string): value is ItemView {
  return VIEWS.some((option) => option.value === value);
}

export function ItemScreen({ chrome, page }: { chrome: ShellChrome; page: ItemPageView }) {
  const [memory, remember] = useItemMemory(page.steps.scope);
  const [chosen, setChosen] = useState<ItemView | null>(null);
  const view = chosen ?? (page.asked ? null : memory.view) ?? page.view;
  const choose = (value: string) => {
    if (!isView(value)) return;
    setChosen(value);
    remember({ view: value });
    window.history.replaceState(null, "", page.hrefs[value]);
  };
  return (
    <Shell
      chrome={chrome}
      tab={page.tab}
      tabs
      bar={{ title: page.title, back: page.back, heading: false }}
    >
      <div className={styles.page}>
        <div className={styles.head}>
          {chrome.voice.on && (
            <OnkkoLine place="top" line={page.owned ? VOICE.itemOwned : VOICE.item} />
          )}
          {page.crumb && (
            <PlaceCrumb
              href={page.crumb.href}
              label={MAP.youreOn}
              place={page.crumb.place}
              art={null}
              orb={page.crumb.orb}
              link={Link}
            />
          )}
          <ItemHero
            kicker={page.kicker}
            name={page.name}
            description={page.description}
            wiki={page.wiki}
            art={page.art}
            state={page.hero}
            bare={page.mod !== null}
          />
          {page.mod && <ModOverview {...page.mod.overview} />}
          {page.builtInto.length > 0 && (
            <BuiltInto label={ITEM.builtInto} chips={page.builtInto} link={Link} />
          )}
        </div>
        <div className={styles.body}>
          <ControlRow label={ITEM.view} stacks>
            <Segmented label={ITEM.view} options={VIEWS} chosen={view} onChoose={choose} />
          </ControlRow>
          {view === "summary" && (
            <div className={styles.sections}>
              {page.mod && page.mod.effects.length > 0 && (
                <section className={styles.section}>
                  <Divider label={page.mod.title} />
                  {page.mod.effects.map((effect, at) => (
                    <ModEffect key={at} {...effect} />
                  ))}
                </section>
              )}
              {page.sections.map((section) => (
                <section key={section.id} className={styles.section}>
                  <Divider label={section.title} />
                  {section.routes ? (
                    <RouteList>
                      {section.routes.map((route) => (
                        <RouteLine
                          key={route.key}
                          icon={route.icon}
                          title={route.title}
                          line={route.line || undefined}
                          price={route.price || undefined}
                          odds={route.odds || undefined}
                          rotation={route.rotation || undefined}
                          {...(route.href !== undefined && { href: route.href })}
                          link={Link}
                        />
                      ))}
                    </RouteList>
                  ) : (
                    <div className={styles.card}>
                      {section.rows.map((row) => (
                        <SummaryRow
                          key={row.key}
                          href={row.href}
                          name={row.name}
                          reading={row.reading || undefined}
                          place={row.place || undefined}
                          art={row.art}
                          {...(row.blueprint !== undefined && { blueprint: row.blueprint })}
                          link={Link}
                        />
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
          {view === "steps" && <Steps view={page.steps} />}
        </div>
      </div>
    </Shell>
  );
}
