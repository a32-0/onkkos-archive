import { z } from "zod";

const cite = z.string().min(1);

const requirements = z.object({
  incubator: z.object({
    quest: z.string(),
    core: z.string(),
    template: z.string(),
    templates: z.number().int().positive(),
    upgrade: z.string(),
    cite,
  }),
  kubrow: z.object({ egg: z.string(), cite }),
  kavat: z.object({ segment: z.string(), code: z.string(), cite }),
  vasca: z.object({ templates: z.number().int().positive(), cite }),
  son: z.object({ place: z.string(), rifle: z.string(), cite }),
  hound: z.object({ hub: z.string(), cite }),
  railjack: z.object({ quest: z.string(), cite }),
  focus: z.object({ store: z.string(), cite }),
});

export type Requirements = z.infer<typeof requirements>;

export function normalizeRequirements(input: unknown): Requirements {
  return requirements.parse(input);
}
