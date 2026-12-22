import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, LegalSection } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Mood Diary keeps, why, and how you stay in control of it.",
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Your diary is yours"
      intro="Mood Diary is a small, independent project. We keep only what the app needs to work, we never sell or share your words, and you can take everything with you or delete it at any time."
    >
      <LegalSection title="What we keep">
        <ul>
          <li>
            <strong>Your account:</strong> your name, email, an optional photo, and your password, stored only as a
            one-way hash.
          </li>
          <li>
            <strong>What you write:</strong> diary entries, moods, photos, songs you attach, and letters. Only you can
            read them.
          </li>
          <li>
            <strong>Letters you send to someone else:</strong> their name and email, so we can deliver the letter on its
            day.
          </li>
          <li>
            <strong>On your device:</strong> a sign-in cookie, your theme, and unsent drafts. No advertising or tracking
            cookies.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Emails we send">
        <p>
          Only the ones you ask for: password resets, daily reminders if you turn them on, a note when a letter to
          future you arrives, and, for letters you send to someone, a note to them when you seal it and on the day it
          arrives.
        </p>
        <p>
          Emails about letters never include the letter itself, only a private link. Anyone who receives one can stop
          all letters from Mood Diary with one click. We then keep a scrambled (hashed) version of their address, just
          so we remember not to write again.
        </p>
      </LegalSection>

      <LegalSection title="Services that help us run">
        <p>To keep Mood Diary online, a few providers process data on our behalf, only for that purpose:</p>
        <ul>
          <li>Vercel (the website) and Render / Amazon Web Services (the server)</li>
          <li>Neon (the database)</li>
          <li>Cloudinary (photos and profile pictures)</li>
          <li>Brevo (sending emails)</li>
          <li>Apple iTunes Search (finding songs; only your search words are sent)</li>
        </ul>
      </LegalSection>

      <LegalSection title="You're in control">
        <ul>
          <li>
            <strong>Export:</strong> download all your data anytime from your{" "}
            <Link href="/profile" className="underline underline-offset-4">
              profile
            </Link>
            .
          </li>
          <li>
            <strong>Delete:</strong> deleting your account removes your entries, photos, and letters, including letters
            still on their way to someone.
          </li>
          <li>
            <strong>Deleted entries</strong> wait 30 days in case you change your mind, then are gone for good.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Questions">
        <p>Reply to any email from Mood Diary and a real person will read it.</p>
      </LegalSection>
    </LegalDocument>
  );
}
