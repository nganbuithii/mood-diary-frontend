import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, LegalSection } from "@/components/legal/legal-document";

export const metadata: Metadata = {
  title: "Terms",
  description: "The simple rules for using Mood Diary.",
};

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of use"
      intro="The short version: write kindly, keep your account safe, and know that Mood Diary is a personal journal, not a replacement for professional care."
    >
      <LegalSection title="Your account">
        <p>
          You need to be at least 13 to use Mood Diary. Keep your password to yourself; you’re responsible for what
          happens in your account.
        </p>
      </LegalSection>

      <LegalSection title="Your words stay yours">
        <p>
          Everything you write belongs to you. We store it only to show it back to you and deliver your letters. See
          our{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            privacy page
          </Link>{" "}
          for the details.
        </p>
      </LegalSection>

      <LegalSection title="Letters to other people">
        <ul>
          <li>Only send letters to people who would be glad to get one, and never to harass, threaten, or advertise.</li>
          <li>You can send up to 3 a day and have up to 20 on their way at once.</li>
          <li>You can cancel a letter until 24 hours before it arrives. After that it’s on its way.</li>
          <li>We may stop delivering letters from accounts that misuse this.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Not medical advice">
        <p>
          Mood Diary helps you notice how you feel. It isn’t therapy or medical care. If you’re struggling or in
          danger, please reach out to someone you trust or your local emergency services.
        </p>
      </LegalSection>

      <LegalSection title="The service">
        <p>
          We work hard to keep Mood Diary running and your entries safe, but it’s provided as is. Please export your
          data now and then. We may update these terms; if the changes matter, we’ll tell you in the app first.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
