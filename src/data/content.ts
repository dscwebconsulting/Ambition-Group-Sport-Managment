import { z } from 'zod';
import rawContent from '../../data/en/site-content.json';

const PlayerSchema = z.object({
  id: z.string(),
  name: z.string(),
  club: z.string(),
  image: z.string(),
  special: z.boolean(),
  specialNote: z.string().optional(),
  minorConsentRequiredBeforePublish: z.boolean().optional(),
});

const MilestoneSchema = z.object({
  year: z.string(),
  title: z.string(),
  description: z.string(),
});

const ServiceSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  description: z.string(),
});

const StaffSchema = z.object({
  name: z.string(),
  role: z.string(),
  bio: z.string(),
});

const SiteContentSchema = z.object({
  meta: z.object({
    language: z.string(),
    availableLanguages: z.array(z.string()),
    languageSwitchStatus: z.string(),
    sourceDomain: z.string(),
    extractedAt: z.string(),
  }),
  brand: z.object({
    name: z.string(),
    shortName: z.string(),
    slogan: z.string(),
    values: z.array(z.string()),
    email: z.string().email(),
    instagramUrl: z.string().url(),
    linkedinUrl: z.string().url(),
    legal: z.object({
      companyName: z.string(),
      vatNumber: z.string(),
      shareCapital: z.string(),
      address: z.string(),
    }),
  }),
  playersSection: z.object({
    intro: z.string(),
    newsLinkLabel: z.string(),
    newsLinkUrl: z.string().url(),
    players: z.array(PlayerSchema),
  }),
  ourStory: z.object({
    subject: z.string(),
    milestones: z.array(MilestoneSchema),
  }),
  about: z.object({
    intro: z.string(),
    services: z.array(ServiceSchema),
    agencyMilestones: z.array(MilestoneSchema),
    staff: z.array(StaffSchema),
  }),
  socialCommitment: z.object({
    title: z.string(),
    subtitle: z.string(),
    status: z.string(),
    description: z.string(),
  }),
});

export type SiteContent = z.infer<typeof SiteContentSchema>;
export type Player = z.infer<typeof PlayerSchema>;

export const siteContent: SiteContent = SiteContentSchema.parse(rawContent);
