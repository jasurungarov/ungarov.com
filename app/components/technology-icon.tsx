import {
  siClerk,
  siCloudflare,
  siCss,
  siEslint,
  siFigma,
  siFirebase,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siMongodb,
  siMongoose,
  siMysql,
  siNetlify,
  siNextdotjs,
  siNodedotjs,
  siReact,
  siRedux,
  siShadcnui,
  siStripe,
  siTailwindcss,
  siTelegram,
  siTypescript,
  siVercel,
  siVitest,
  siVuedotjs,
  siZod,
} from "simple-icons";
import {
  Braces,
  Gauge,
  Globe,
  Layers,
  MonitorSmartphone,
  PanelsTopLeft,
  Search,
  Server,
  ShieldCheck,
  Terminal,
  TestTubeDiagonal,
  type LucideIcon,
} from "lucide-react";

const icons = new Map([
  ["clerk", siClerk],
  ["cloudflare r2", siCloudflare],
  ["css3", siCss],
  ["eslint", siEslint],
  ["figma", siFigma],
  ["firebase", siFirebase],
  ["git", siGit],
  ["github", siGithub],
  ["html5", siHtml5],
  ["javascript", siJavascript],
  ["jwt", siJsonwebtokens],
  ["mongodb", siMongodb],
  ["mongoose", siMongoose],
  ["mysql", siMysql],
  ["netlify", siNetlify],
  ["next.js", siNextdotjs],
  ["next.js api routes", siNextdotjs],
  ["node.js", siNodedotjs],
  ["react", siReact],
  ["redux", siRedux],
  ["shadcn/ui", siShadcnui],
  ["stripe", siStripe],
  ["tailwind css", siTailwindcss],
  ["telegram", siTelegram],
  ["telegram bot api", siTelegram],
  ["typescript", siTypescript],
  ["vercel", siVercel],
  ["vitest", siVitest],
  ["vue.js", siVuedotjs],
  ["zod", siZod],
]);

const concepts = new Map<string, LucideIcon>([
  ["zustand", Layers],
  ["server actions", Server],
  ["rest api", Braces],
  ["rbac", ShieldCheck],
  ["next-intl", Globe],
  ["vs code", Terminal],
  ["playwright", TestTubeDiagonal],
  ["ssr", Server],
  ["ssg", PanelsTopLeft],
  ["isr", Layers],
  ["seo", Search],
  ["web performance", Gauge],
  ["responsive design", MonitorSmartphone],
]);

export function TechnologyIcon({
  name,
  monochrome = false,
}: {
  name: string;
  monochrome?: boolean;
}) {
  const icon = icons.get(name.toLowerCase());
  if (!icon) {
    const Symbol = concepts.get(name.toLowerCase());
    return Symbol ? <Symbol size={16} aria-hidden="true" /> : null;
  }

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill={monochrome ? "currentColor" : `#${icon.hex}`}
    >
      <path d={icon.path} />
    </svg>
  );
}
