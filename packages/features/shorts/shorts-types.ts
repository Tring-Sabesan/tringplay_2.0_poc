import { z } from "zod";

export const shortSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  videoUrl: z.url(),
  /** Optional poster image; the feed shows the theme background until the video's first frame. */
  thumbnail: z.string().nullable(),
  creatorName: z.string(),
  /** Optional avatar; initials are drawn when it is missing. */
  creatorImage: z.string().nullable(),
  isBookmarked: z.boolean(),
  hashtags: z.array(z.string()),
});

export type Short = z.infer<typeof shortSchema>;
