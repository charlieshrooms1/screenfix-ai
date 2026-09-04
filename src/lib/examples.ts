import type { DiagnosisResult } from "./types";

export type ExampleAccent = "copper" | "teal" | "indigo" | "amber" | "slate";

export type ExampleCase = {
  slug: string;
  eyebrow: string;
  title: string;
  question: string;
  accent: ExampleAccent;
  diagnosis: DiagnosisResult;
  frames: { label: string; caption: string; boxes: { n: number; x: number; y: number; w: number; h: number }[] }[];
};

export const EXAMPLES: ExampleCase[] = [
  {
    slug: "windows-installer-failed",
    eyebrow: "Windows · installer",
    title: "Visual C++ Redistributable setup failed",
    question: "Why won't this installer finish? I need it for a game.",
    accent: "copper",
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
    accent: "indigo",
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
    accent: "teal",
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
  {
    slug: "wifi-connected-no-internet",
    eyebrow: "Windows · network",
    title: "Wi‑Fi says connected but nothing loads",
    question: "Windows shows Wi‑Fi connected with full bars, but browsers and Teams just spin.",
    accent: "teal",
    frames: [
      {
        label: "Network status",
        caption: "Taskbar Wi‑Fi flyout showing Connected, plus a browser tab stuck on “Waiting for…”.",
        boxes: [
          { n: 1, x: 0.55, y: 0.55, w: 0.38, h: 0.28 },
          { n: 2, x: 0.1, y: 0.12, w: 0.45, h: 0.1 },
        ],
      },
    ],
    diagnosis: {
      title: "Connected Wi‑Fi with no working default route or DNS",
      likelyCause:
        "The adapter associated with the AP, but DHCP handed a bad gateway, DNS, or a captive portal never finished. Windows still paints “Connected” while TCP to the public internet fails.",
      confidence: 0.82,
      osClues: ["Windows 11", "Wi‑Fi connected", "no yellow bang on icon"],
      appClues: ["Edge / Chrome spinning", "Teams offline badge"],
      steps: [
        {
          n: 1,
          title: "Test beyond the browser",
          instruction:
            "Open Windows Terminal and run: ping 1.1.1.1 then ping google.com. If the IP works but the name fails, this is DNS. If both fail, stay on gateway / IP.",
          region: { x: 0.55, y: 0.55, w: 0.38, h: 0.28 },
        },
        {
          n: 2,
          title: "Forget and rejoin the network",
          instruction:
            "Settings → Network & internet → Wi‑Fi → Manage known networks → Forget this network. Reconnect and complete any hotel/captive portal page that appears.",
        },
        {
          n: 3,
          title: "Renew the lease",
          instruction:
            "In Terminal: ipconfig /release then ipconfig /renew, then ipconfig /flushdns. Confirm Default Gateway is not 0.0.0.0.",
          region: { x: 0.1, y: 0.12, w: 0.45, h: 0.1 },
        },
        {
          n: 4,
          title: "Override bad DNS if needed",
          instruction:
            "Adapter properties → IPv4 → Use the following DNS: 1.1.1.1 and 1.0.0.1 (or your org’s). Retry the browser before changing anything else.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Bars mean association, not a working route — fix lease, captive portal, or DNS before reinstalling drivers.",
    },
  },
  {
    slug: "printer-offline",
    eyebrow: "Windows · devices",
    title: "Printer shows Offline though it is on",
    question: "The printer has paper and lights, but every print job sits in Offline.",
    accent: "slate",
    frames: [
      {
        label: "Printers & scanners",
        caption: "Settings list with the device marked Offline and a paused queue icon.",
        boxes: [
          { n: 1, x: 0.2, y: 0.3, w: 0.55, h: 0.14 },
          { n: 2, x: 0.65, y: 0.55, w: 0.22, h: 0.1 },
        ],
      },
    ],
    diagnosis: {
      title: "Windows queued the printer as offline / use-printer-offline",
      likelyCause:
        "The queue still points at an old USB or stale IP port, or “Use Printer Offline” was left on after a sleep. The hardware is fine; the Windows queue is not talking to the live port.",
      confidence: 0.84,
      osClues: ["Windows 11", "Print Spooler running"],
      appClues: ["Settings → Bluetooth & devices → Printers", "queue status Offline"],
      steps: [
        {
          n: 1,
          title: "Clear Use Printer Offline",
          instruction:
            "Open the printer queue from Settings → Printers & scanners → Open print queue. In the Printer menu, uncheck Use Printer Offline if it is ticked.",
          region: { x: 0.2, y: 0.3, w: 0.55, h: 0.14 },
        },
        {
          n: 2,
          title: "Set it as default and resume",
          instruction:
            "Back in Printers & scanners, open the device → Set as default. Resume any paused jobs, then print a test page.",
          region: { x: 0.65, y: 0.55, w: 0.22, h: 0.1 },
        },
        {
          n: 3,
          title: "Fix a stale network port",
          instruction:
            "Printer properties → Ports. Confirm the selected port matches the printer’s current IP (check the printer’s network panel). If wrong, Add Port → Standard TCP/IP with the live address.",
        },
        {
          n: 4,
          title: "Restart the spooler once",
          instruction:
            "Services → Print Spooler → Restart. Reopen the queue and delete stuck jobs older than today before reprinting.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Uncheck offline mode, verify the port IP, then restart the spooler — do not reinstall drivers first.",
    },
  },
  {
    slug: "outlook-attachment-blocked",
    eyebrow: "Outlook · email",
    title: "Outlook blocked this attachment",
    question: "A coworker sent a .msg / zip and Outlook greyed it out as blocked.",
    accent: "indigo",
    frames: [
      {
        label: "Message reading pane",
        caption: "Outlook desktop with a blocked attachment banner and greyed file chip.",
        boxes: [
          { n: 1, x: 0.15, y: 0.2, w: 0.7, h: 0.12 },
          { n: 2, x: 0.15, y: 0.42, w: 0.35, h: 0.08 },
        ],
      },
    ],
    diagnosis: {
      title: "Outlook Level 1 / Safe Attachments policy blocked the file",
      likelyCause:
        "Classic Outlook blocks certain extensions (Level 1) or Microsoft 365 Safe Attachments is holding the file for scan. This is policy, not a corrupt mailbox — forcing “unblock all” via registry is the wrong first move on a work PC.",
      confidence: 0.8,
      osClues: ["Windows", "Outlook desktop"],
      appClues: ["Outlook for Microsoft 365", "Blocked attachments banner"],
      steps: [
        {
          n: 1,
          title: "Read which policy fired",
          instruction:
            "Hover the greyed attachment. Note whether Outlook says it is a blocked file type or “Safe Attachments is scanning.” Those are different fixes.",
          region: { x: 0.15, y: 0.2, w: 0.7, h: 0.12 },
        },
        {
          n: 2,
          title: "Ask for a safer package",
          instruction:
            "Have the sender re-send as a OneDrive / SharePoint link, or zip with a password shared out of band. Prefer cloud links over executable-looking extensions.",
          region: { x: 0.15, y: 0.42, w: 0.35, h: 0.08 },
        },
        {
          n: 3,
          title: "Use Outlook on the web if policy allows",
          instruction:
            "Open outlook.office.com, find the same message, and try Download. Some tenants allow web download when desktop Level 1 blocks.",
        },
        {
          n: 4,
          title: "Escalate to IT — do not edit Level1Remove",
          instruction:
            "If this is a legitimate business file type your team needs often, ask IT to adjust the attachment policy. Editing Outlook’s Level1Remove registry value on a managed PC usually violates policy.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Treat the block as policy: safer re-send or IT exception — not a local registry hack.",
    },
  },
  {
    slug: "excel-file-in-use",
    eyebrow: "Excel · files",
    title: "Excel says file is locked by another user",
    question: "I am the only one in the folder but Excel claims someone else has it open.",
    accent: "amber",
    frames: [
      {
        label: "File in use dialog",
        caption: "Excel modal naming a lock owner with Read Only / Notify / Cancel buttons.",
        boxes: [
          { n: 1, x: 0.25, y: 0.28, w: 0.5, h: 0.22 },
          { n: 2, x: 0.45, y: 0.62, w: 0.28, h: 0.08 },
        ],
      },
    ],
    diagnosis: {
      title: "Stale Excel lock (~$ owner file) or autosave session still held",
      likelyCause:
        "Excel or OneDrive left a lock file after a crash, sleep, or second Excel process. The named “other user” is often you on another device, or a leftover ~$ workbook in the same folder.",
      confidence: 0.85,
      osClues: ["Windows 11", "OneDrive / network share"],
      appClues: ["Microsoft Excel", "File in Use dialog"],
      steps: [
        {
          n: 1,
          title: "Confirm you are not open elsewhere",
          instruction:
            "Check other PCs, Excel Online browser tabs, and Excel processes in Task Manager. Close every copy of the workbook before deleting locks.",
          region: { x: 0.25, y: 0.28, w: 0.5, h: 0.22 },
        },
        {
          n: 2,
          title: "Clear the lock file on the share",
          instruction:
            "In File Explorer show hidden items. In the workbook’s folder, delete the ~$YourFile.xlsx lock if it exists and nobody has the file open. Then reopen.",
        },
        {
          n: 3,
          title: "Release OneDrive / co-authoring",
          instruction:
            "If the file lives in OneDrive or SharePoint, open the web version → … → Details and check who is editing. Sign out of stale sessions, then Open in Desktop app again.",
          region: { x: 0.45, y: 0.62, w: 0.28, h: 0.08 },
        },
        {
          n: 4,
          title: "Recover from autosave if needed",
          instruction:
            "File → Open → Recover Unsaved Workbooks if the crash left edits only in autosave. Save As a new name, then replace the locked original once the lock is gone.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Close other sessions, remove the ~$ lock, then check OneDrive co-authors before forcing a takeover.",
    },
  },
  {
    slug: "windows-update-stuck",
    eyebrow: "Windows · updates",
    title: "Windows Update stuck at 0% / downloading forever",
    question: "Settings has been on “Downloading 0%” for hours and reboot did nothing.",
    accent: "copper",
    frames: [
      {
        label: "Windows Update",
        caption: "Settings → Windows Update with a spinner stuck at Downloading 0%.",
        boxes: [
          { n: 1, x: 0.2, y: 0.25, w: 0.55, h: 0.16 },
          { n: 2, x: 0.2, y: 0.55, w: 0.3, h: 0.08 },
        ],
      },
    ],
    diagnosis: {
      title: "Windows Update download pipeline wedged (BITS / SoftwareDistribution)",
      likelyCause:
        "The update service stack or BITS queue is wedged — often after a flaky VPN, metered connection, or interrupted patch. The UI stays at 0% even though the PC is otherwise fine.",
      confidence: 0.78,
      osClues: ["Windows 11", "Windows Update service running"],
      appClues: ["Settings → Windows Update", "Downloading 0%"],
      steps: [
        {
          n: 1,
          title: "Pause metering and VPN",
          instruction:
            "Disconnect VPN. Settings → Network → confirm the active adapter is not marked Metered. Then hit Retry on Windows Update.",
          region: { x: 0.2, y: 0.25, w: 0.55, h: 0.16 },
        },
        {
          n: 2,
          title: "Restart update services",
          instruction:
            "In an elevated Terminal: net stop wuauserv && net stop bits && net start bits && net start wuauserv. Return to Settings and check for updates again.",
        },
        {
          n: 3,
          title: "Clear the download cache",
          instruction:
            "Stop wuauserv and bits again, rename C:\\Windows\\SoftwareDistribution\\Download to Download.bak, restart the services, then Check for updates. Windows will re-fetch cleanly.",
          region: { x: 0.2, y: 0.55, w: 0.3, h: 0.08 },
        },
        {
          n: 4,
          title: "Run the built-in troubleshooter",
          instruction:
            "Settings → System → Troubleshoot → Other troubleshooters → Windows Update. Apply what it offers, reboot once, and only then consider an in-place repair install.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Unstick BITS and SoftwareDistribution before chasing hardware or a full reinstall.",
    },
  },
  {
    slug: "edge-extension-hijack",
    eyebrow: "Edge · browser",
    title: "New tab opens a search site I did not install",
    question: "Every new tab dumps me on a random search page and my homepage changed.",
    accent: "indigo",
    frames: [
      {
        label: "New tab hijack",
        caption: "Edge new tab showing an unfamiliar search brand and a puzzle-piece extensions icon.",
        boxes: [
          { n: 1, x: 0.15, y: 0.15, w: 0.7, h: 0.2 },
          { n: 2, x: 0.85, y: 0.06, w: 0.08, h: 0.08 },
        ],
      },
    ],
    diagnosis: {
      title: "Unwanted Edge extension or startup search hijack",
      likelyCause:
        "A recently installed extension (or a bundled toolbar from unrelated freeware) replaced the new-tab and search provider. This is almost never “Edge is broken” — it is an extension or default-search change.",
      confidence: 0.88,
      osClues: ["Windows", "Microsoft Edge"],
      appClues: ["edge://extensions", "Search engine used in address bar"],
      steps: [
        {
          n: 1,
          title: "List extensions with permission",
          instruction:
            "Open edge://extensions. Disable anything you do not recognize — especially items that can “Change your search settings” or “Read and change all data”.",
          region: { x: 0.85, y: 0.06, w: 0.08, h: 0.08 },
        },
        {
          n: 2,
          title: "Reset search and new tab",
          instruction:
            "Settings → Privacy, search, and services → Address bar and search → Search engine used in address bar → set Bing or Google. Then Settings → Start, home, and new tab page → restore Microsoft’s new tab.",
          region: { x: 0.15, y: 0.15, w: 0.7, h: 0.2 },
        },
        {
          n: 3,
          title: "Check startup boost / on-startup pages",
          instruction:
            "Settings → Start, home, and new tab → When Edge starts. Remove unfamiliar “Open these pages” URLs that force the hijack site on launch.",
        },
        {
          n: 4,
          title: "Repair Edge only if it persists",
          instruction:
            "Settings → Apps → Installed apps → Microsoft Edge → Modify → Repair. If a third-party “optimizer” installed the hijack, uninstall that app from the same list.",
        },
      ],
      safety: { allowed: true, reason: "" },
      pii: { found: false, types: [] },
      summary: "Disable the rogue extension and restore Edge search / new-tab defaults before repairing the browser.",
    },
  },
];

export function getExample(slug: string) {
  return EXAMPLES.find((e) => e.slug === slug) || null;
}
