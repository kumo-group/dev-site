import { createPageMetadata } from "@/lib/page-metadata";
import { RoleKicker } from "@/components/brand/role-kicker";
import { Texture } from "@/components/brand/texture";
import { NewsletterSignup } from "./newsletter-signup";

export const metadata = createPageMetadata({
  title: "Sign up for Kumo's monthly newsletter",
  description:
    "The Kumo newsletter is packed with all the latest releases, updates, blogs, and more. Sign up today to stay up-to-date with Kumo.",
  path: "/newsletter",
  ogKicker: "Newsletter",
});

export default function NewsletterPage() {
  return (
    <section className="bg-background px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="relative mx-auto max-w-[96rem] overflow-hidden rounded-[1.5rem] border border-contrast/[0.06] bg-background">
        <Texture opacity={0.06} blend="multiply" />
        <div className="relative px-4 sm:px-8">
          <div className="mx-auto flex max-w-site flex-col items-center pb-14 pt-32 text-center md:pb-16 md:pt-44">
            <RoleKicker color="bg-prism-yellow-300" className="justify-center">
              Newsletter
            </RoleKicker>
            <h1 className="isolate mt-4 max-w-[20ch] text-balance text-[clamp(2.5rem,4vw,3.5rem)] leading-[1.06]">
              Get our monthly newsletter
            </h1>
            <p className="mt-6 max-w-[48ch] text-pretty text-lg leading-relaxed text-muted-foreground">
              Release updates, tutorials, and more content delivered to your inbox monthly.
            </p>
            <div className="mt-8 w-full max-w-md text-left">
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
