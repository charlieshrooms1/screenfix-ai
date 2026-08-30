import type { DiagnosisResult } from "./types";

export type ExampleCase = {
  slug: string;
  eyebrow: string;
  title: string;
  question: string;
  diagnosis: DiagnosisResult;
  frames: { label: string; caption: string; boxes: { n: number; x: number; y: number; w: number; h: number }[] }[];
};

export const EXAMPLES: ExampleCase[] = [
  {
    slug: "windows-installer-failed",
    eyebrow: "Windows · installer",
    title: "Visual C++ Redistributable setup failed",
    question: "Why won't this installer finish? I need it for a game.",
    frames: [
      {
        label: "Setup failed",
        caption: "The Microsoft Visual C++ dialog with a fatal error near the end of the progress bar.",
        boxes: [
          { n: 1, x: 0.18, y: 0.22, w: 0.64, h: 0.18 },
          { n: 2, x: 0.62, y: 0.7, w: 0.2, h: 0.1 },
        ],
      },
    ],
    diagnosis: {
      title: "Visual C++ Redistributable 2015–2022 failed with 0x80070666",
      likelyCause:
        "A newer or the same version of the Visual C++ runtime is already on the PC. Windows Setup refuses to install an older package over it (error 0x80070666), which games still surface as a generic “setup failed” dialog.",
      confidence: 0.86,
      osClues: ["Windows 11", "UAC not prompting — already elevated"],
      appClues: ["VC_redist.x64.exe", "Microsoft Visual C++ 2015-2022 Redistributable"],
      steps: [
        {
          n: 1,
          title: "Read the real error",
          instruction:
            "On the failed dialog, click “Log file”. Confirm the line containing 0x80070666 or “A later version of the product is already installed.”",
          region: { x: 0.18, y: 0.22, w: 0.64, h: 0.18 },
        },
        {
          n: 2,
          title: "Check installed runtimes",
          instruction:
            "Open Settings → Apps → Installed apps. Search for “Visual C++”. If “Microsoft Visual C++ 2015-2022 Redistributable (x64)” is already listed, you do not need this installer.",
        },
        {
          n: 3,
          title: "Repair instead of reinstalling",
          instruction:
            "Click the existing Visual C++ 2015–2022 entry → Modify → Repair. Reboot if Windows asks, then launch the game again.",
        },
        {
          n: 4,
          title: "Only then install the matching architecture",
          instruction:
            "If the runtime is missing, download VC_redist.x64.exe from Microsoft’s current supported page — not a third-party mirror. Run it, then try the game.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "The installer is colliding with a runtime that is already present; repair it rather than forcing setup.",
    },
  },
  {
    slug: "chrome-wont-load",
    eyebrow: "Chrome · website",
    title: "This site can’t be reached",
    question: "Chrome says the connection was reset. Other sites work.",
    frames: [
      {
        label: "Chrome error",
        caption: "Chrome dinosaur-adjacent error: ERR_CONNECTION_RESET on a specific hostname.",
        boxes: [
          { n: 1, x: 0.12, y: 0.28, w: 0.5, h: 0.16 },
          { n: 3, x: 0.08, y: 0.06, w: 0.55, h: 0.08 },
        ],
      },
    ],
    diagnosis: {
      title: "Chrome ERR_CONNECTION_RESET on a single site",
      likelyCause:
        "The browser can reach the network, but the TCP session to this host is being reset. Common causes: a local firewall/antivirus HTTPS scan, a stale HTTP/3 (QUIC) path, or a captive DNS cache — not a broken Windows install.",
      confidence: 0.74,
      osClues: ["Windows", "Wi-Fi connected"],
      appClues: ["Google Chrome", "ERR_CONNECTION_RESET"],
      steps: [
        {
          n: 1,
          title: "Confirm it is site-specific",
          instruction:
            "Open a second tab to https://example.com. If that loads, stay focused on this host rather than repairing Windows networking.",
          region: { x: 0.12, y: 0.28, w: 0.5, h: 0.16 },
        },
        {
          n: 2,
          title: "Disable QUIC briefly",
          instruction:
            "Go to chrome://flags/#enable-quic, set Experimental QUIC protocol to Disabled, relaunch Chrome, and retry the site.",
        },
        {
          n: 3,
          title: "Flush the host cache",
          instruction:
            "In Chrome open chrome://net-internals/#dns and click Clear host cache. Then in Windows Terminal (Admin not required): ipconfig /flushdns.",
          region: { x: 0.08, y: 0.06, w: 0.55, h: 0.08 },
        },
        {
          n: 4,
          title: "Rule out HTTPS scanning",
          instruction:
            "If you run an antivirus “HTTPS scanning” or “encrypted web” feature, turn it off for a minute and reload. If the site appears, add it as an exception rather than leaving scanning off.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Treat this as a path reset to one host: QUIC, DNS cache, then HTTPS-scanning software.",
    },
  },
  {
    slug: "confusing-windows-setting",
    eyebrow: "Windows · settings",
    title: "Where did the display scaling go?",
    question: "External monitor looks huge and I cannot find the old scaling slider.",
    frames: [
      {
        label: "Settings → System → Display",
        caption: "Windows 11 Display settings with Scale dropdown and a second monitor selected.",
        boxes: [
          { n: 1, x: 0.22, y: 0.18, w: 0.28, h: 0.12 },
          { n: 2, x: 0.22, y: 0.48, w: 0.4, h: 0.1 },
        ],
      },
    ],
    diagnosis: {
      title: "Windows 11 moved per-monitor scaling under Display",
      likelyCause:
        "You are looking at the old Control Panel “Make text bigger” page, but this monitor is managed by Settings → System → Display. Windows 11 uses a Scale dropdown per selected monitor, not a global slider, so the second display stays at 200% while the laptop is at 100%.",
      confidence: 0.9,
      osClues: ["Windows 11 23H2+", "two displays"],
      appClues: ["Settings app", "System > Display"],
      steps: [
        {
          n: 1,
          title: "Select the huge monitor",
          instruction:
            "Open Settings → System → Display. Click the rectangle for the external monitor (usually “2”) so it is highlighted before changing anything.",
          region: { x: 0.22, y: 0.18, w: 0.28, h: 0.12 },
        },
        {
          n: 2,
          title: "Set Scale to 100% or 125%",
          instruction:
            "Under Scale & layout, open the Scale dropdown and pick 100% or 125%. Do not use “Custom scaling” unless you must — it is harder to undo.",
          region: { x: 0.22, y: 0.48, w: 0.4, h: 0.1 },
        },
        {
          n: 3,
          title: "Keep sign-in scale in sync",
          instruction:
            "If the login screen is still huge, scroll to Multiple displays → click the link that mentions “advanced scaling”, turn Custom scaling off, then sign out and back in once.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Pick the correct monitor first, then change its Scale dropdown — not the old text-size slider.",
    },
  },
];

export function getExample(slug: string) {
  return EXAMPLES.find((e) => e.slug === slug) || null;
}
