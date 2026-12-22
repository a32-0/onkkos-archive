"use client";

import { useId, useState } from "react";

import { APP_NEWS, APP_UPDATED } from "@/content/app-news";
import { feedbackForm, releaseNotes } from "@/routes";
import { AppUpdated } from "@/ui/AppUpdated/AppUpdated";
import { Sheet } from "@/ui/Sheet/Sheet";

export function News({ end }: { end: () => Promise<void> }) {
  const id = useId();
  const [open, setOpen] = useState(true);

  return (
    <Sheet
      open={open}
      onClose={() => {
        setOpen(false);
        void end();
      }}
      labelledBy={`${id}-title`}
      describedBy={`${id}-notes`}
    >
      <AppUpdated
        id={id}
        version={APP_UPDATED.version(APP_NEWS.version)}
        title={APP_UPDATED.title}
        notes={APP_NEWS.notes}
        more={APP_NEWS.hasMore ? APP_UPDATED.more : null}
        link={{ label: APP_UPDATED.releaseNotes, href: releaseNotes(APP_NEWS.version) }}
        close={APP_UPDATED.close}
        feedback={{
          ask: APP_UPDATED.feedback,
          label: APP_UPDATED.shareFeedback,
          href: feedbackForm(APP_NEWS.version),
        }}
        onClose={() => setOpen(false)}
      />
    </Sheet>
  );
}
