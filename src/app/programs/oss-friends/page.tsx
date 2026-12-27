import { createPageMetadata } from "@/lib/page-metadata";
import { RoleKicker } from "@/components/brand/role-kicker";
import { Texture } from "@/components/brand/texture";

export const metadata = createPageMetadata({
  title: "Our OSS Friends",
  description: "Promoting and supporting the open source community.",
  path: "/programs/oss-friends",
  ogKicker: "Programs",
});

export default function OSSFriendsPage() {
  return (
    <>
      <section className="bg-background px-3 pt-3 sm:px-4 sm:pt-4">
        <div className="relative mx-auto max-w-[96rem] overflow-hidden rounded-[1.5rem] border border-contrast/[0.06] bg-background">
          <Texture opacity={0.06} blend="multiply" />
          <div className="relative px-4 sm:px-8">
            <div className="mx-auto flex max-w-site flex-col items-center pb-14 pt-32 text-center md:pb-16 md:pt-44">
              <RoleKicker color="bg-prism-red-400" className="justify-center">
                Open source
              </RoleKicker>
              <h1 className="isolate mt-4 max-w-[20ch] text-balance text-[clamp(2.5rem,4vw,3.5rem)] leading-[1.06]">
                Our OSS friends
              </h1>
              <p className="mt-6 max-w-[48ch] text-pretty text-lg leading-relaxed text-muted-foreground">
                Open-source projects and communities that we love and support.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background px-4 pb-24 pt-14 sm:px-8 sm:pb-32">
        <div className="mx-auto max-w-site">
          <p className="text-center text-sm text-muted-foreground">
            Couldn&apos;t load the list right now, check back soon.
          </p>
        </div>
      </section>
    </>
  );
}
