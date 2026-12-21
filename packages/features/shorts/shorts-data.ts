import { z } from "zod";

import raw from "./data/shorts.json";
import { shortSchema } from "./shorts-types";

import type { Short } from "./shorts-types";

/** Static sample shorts. Replace this module's source with a provider call when an API exists. */
export const SHORTS: Short[] = z.array(shortSchema).parse(raw);
