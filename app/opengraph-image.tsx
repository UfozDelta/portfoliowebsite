import { getProfile } from "@/lib/data";
import { ogImage } from "@/lib/og";

export const alt = "Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const profile = await getProfile();
  return ogImage({
    path: "~/",
    title: profile.name,
    subtitle: profile.tagline,
    name: profile.name,
  });
}
