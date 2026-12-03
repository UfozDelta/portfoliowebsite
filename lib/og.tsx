import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_URL } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

const BLUE = "#0066ff";
const INK = "#0a0a0a";
const MUTED = "#666666";

type OgFont = { name: string; data: ArrayBuffer; weight: 400 | 600; style: "normal" };

let fontsPromise: Promise<OgFont[]> | undefined;

/** Reads a file into a standalone ArrayBuffer (satori's font type does not accept a Node Buffer). */
async function readArrayBuffer(file: Promise<Buffer>): Promise<ArrayBuffer> {
  const buffer = await file;
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

/** Geist TTFs (satori cannot read woff2). Loaded once per server process. Paths stay literal so build tracing ships the files. */
export function ogFonts(): Promise<OgFont[]> {
  fontsPromise ??= Promise.all([
    readArrayBuffer(readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf"))),
    readArrayBuffer(readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf"))),
    readArrayBuffer(readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-mono/GeistMono-Regular.ttf"))),
  ]).then(([regular, semibold, mono]) => [
    { name: "Geist", data: regular, weight: 400, style: "normal" },
    { name: "Geist", data: semibold, weight: 600, style: "normal" },
    { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
  ]);
  return fontsPromise;
}

const MAX_SUBTITLE = 140;

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 3).trimEnd()}...` : text;
}

/** One design for every Open Graph image: light, monochrome, with a single blue accent. */
export async function ogImage(opts: { path: string; title: string; subtitle?: string; name: string }) {
  const host = new URL(SITE_URL).host;
  const titleSize = opts.title.length > 28 ? 68 : 84;
  const subtitle = opts.subtitle ? truncate(opts.subtitle, MAX_SUBTITLE) : "";

  const jsx = (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 88,
        background: "#ffffff",
        color: INK,
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", whiteSpace: "pre", fontFamily: "Geist Mono", fontSize: 30, color: MUTED }}>
        <span style={{ color: BLUE }}>{"> "}</span>
        {opts.path}
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              maxWidth: 960,
              fontSize: titleSize,
              fontWeight: 600,
              letterSpacing: -2,
              lineHeight: 1.1,
              color: INK,
            }}
          >
            {opts.title}
          </div>
          <div style={{ width: 40, height: 72, marginLeft: 16, background: BLUE }} />
        </div>
        {subtitle ? (
          <div style={{ display: "flex", marginTop: 28, maxWidth: 940, fontSize: 32, fontWeight: 400, lineHeight: 1.35, color: MUTED }}>
            {subtitle}
          </div>
        ) : null}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 400, color: INK }}>{opts.name}</div>
        <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 24, color: MUTED }}>{host}</div>
      </div>
    </div>
  );

  return new ImageResponse(jsx, { ...ogSize, fonts: await ogFonts() });
}
