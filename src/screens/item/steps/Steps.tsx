"use client";

import { Fragment, useId } from "react";

import { STATES } from "@/content/states";
import { ComponentRow } from "@/ui/ComponentRow/ComponentRow";
import { Divider } from "@/ui/Divider/Divider";
import { RowDetail } from "@/ui/RowDetail/RowDetail";
import { RowProse } from "@/ui/RowProse/RowProse";
import { SectionHeader } from "@/ui/SectionHeader/SectionHeader";
import { StepRow } from "@/ui/StepRow/StepRow";
import { Timeline } from "@/ui/Timeline/Timeline";
import { WikiLink } from "@/ui/WikiLink/WikiLink";

import { foldedRows, useItemMemory } from "../memory";
import type { StepRowView, StepsView } from "./state";
import styles from "./Steps.module.css";

function RowBody({ row }: { row: StepRowView }) {
  const link = row.link && (
    <WikiLink href={row.link.href} label={row.link.label} target={row.link.target} />
  );
  const prose = row.prose !== null && row.prose.length > 0;
  return (
    <>
      {(row.detail !== null || (!prose && link)) && (
        <RowDetail text={row.detail ?? ""} link={prose ? undefined : link} />
      )}
      {prose && <RowProse paragraphs={row.prose ?? []} link={link} />}
    </>
  );
}

export function Steps({ view }: { view: StepsView }) {
  const prefix = useId();
  const [{ rows = {} }, remember] = useItemMemory(view.scope);
  const open = (row: StepRowView) => rows[row.id] ?? !row.done;
  const flip = (row: StepRowView) => {
    const known = view.blocks.flatMap((block) =>
      block.cards.flatMap((card) => card.groups.flatMap((group) => group.rows.map(({ id }) => id))),
    );
    const next = { id: row.id, open: !open(row), opensByItself: !row.done };
    remember({ rows: foldedRows(rows, next, new Set(known)) });
  };
  const bodyId = (id: string) => `${prefix}-${id.replace(/[^A-Za-z0-9]+/g, "-")}`;

  return (
    <div className={styles.steps}>
      {view.blocks.map((block) => (
        <section key={block.key} className={styles.block}>
          <Divider label={block.title} />
          {block.cards.map((card) => (
            <div key={card.key} id={card.anchor ?? undefined} className={styles.card}>
              {card.header && <SectionHeader title={card.header.title} art={card.header.art} />}
              {card.groups.map((group, index) => (
                <Fragment key={group.key}>
                  {index > 0 && <Divider />}
                  {card.checkable ? (
                    <div className={styles.components}>
                      {group.rows.map((row) => (
                        <div key={row.id} id={row.anchor ?? undefined}>
                          <ComponentRow
                            title={row.title}
                            art={row.art ?? null}
                            locked={row.locked}
                            status={row.locked ? STATES.locked : undefined}
                            open={open(row)}
                            bodyId={bodyId(row.id)}
                            onToggle={() => flip(row)}
                          >
                            <RowBody row={row} />
                          </ComponentRow>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Timeline
                      steps={group.rows.map((row) => ({
                        id: row.id,
                        alternative: row.alternative,
                        best: row.best,
                        locked: row.locked,
                        done: row.done,
                        content: (
                          <div id={row.anchor ?? undefined}>
                            <StepRow
                              title={row.title}
                              {...(row.art !== undefined && { art: row.art })}
                              best={row.best}
                              locked={row.locked}
                              done={row.done}
                              status={
                                row.locked ? STATES.locked : row.done ? STATES.done : undefined
                              }
                              open={open(row)}
                              bodyId={bodyId(row.id)}
                              onToggle={() => flip(row)}
                            >
                              <RowBody row={row} />
                            </StepRow>
                          </div>
                        ),
                      }))}
                    />
                  )}
                </Fragment>
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
