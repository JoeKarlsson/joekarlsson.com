---
title: 'How I Built a Muse Gadget That Answers from My Work Tools'
seoTitle: 'How I Built a Muse Gadget for My Work Tools'
date: 2026-12-10
slug: 'muse-gadget-sdk-personal-ai-agent'
description: 'Build a $40 Muse gadget with the Muse Gadget SDK, connect it to your work data over MCP, then customize the firmware if you want to go further.'
categories: ['AI']
writtenFor: 'CData'
tags: ['meta-muse', 'mcp', 'ai-agents', 'esp32', 'hardware', 'tutorial', 'cdata']
heroImage: '/images/blog/muse-gadget-sdk-personal-ai-agent/thumb-19615c2a.webp'
heroAlt: 'A painted green parrot with a black collar perches on a leafy branch, India, about 1820'
canonicalUrl: 'https://www.cdata.com/blog/muse-gadget-sdk-personal-ai-agent'
faq:
  - question: 'What is the Muse Gadget SDK?'
    answer: "The Muse Gadget SDK is Meta's open-source toolkit for building devices that talk to Muse, Meta's personal AI agent. It includes firmware for ESP32 boards, an SDK for Linux devices like the Raspberry Pi, a desktop simulator, and a web flasher. Most of the code is Apache 2.0, and CNX Software covered its release in October 2026."
  - question: 'How much does it cost to build a Muse gadget?'
    answer: 'About $40 for the Waveshare ESP32-S3-Touch-AMOLED-1.75C, plus a USB-C cable. The SDK is free and open source. You also need a Muse account, and any data connectors you add have their own pricing.'
  - question: 'Do I need to know C or embedded programming?'
    answer: "No. The stock firmware flashes from a browser, and pairing happens in the Muse app. You need code only to customize the firmware, and a coding agent that reads the SDK's AGENTS.md can do most of that for you."
  - question: 'Can I run an AI agent on an ESP32-S3?'
    answer: "Yes, as a thin client. An ESP32-S3 can't run a large language model, but it can record your voice, send it to an agent like Muse, and show or speak the answer. In a Muse gadget, the agent and its tools run in the cloud, and the board is the interface."
  - question: 'Which boards work with the Muse Gadget SDK?'
    answer: "Many ESP32 boards and Linux devices like the Raspberry Pi. The supported boards and what each one can do are in the SDK's ESP32 README. I used the Waveshare 1.75C because it gets the full UI: an animated avatar, touch, push-to-talk, and a settings screen."
  - question: 'Is it safe to connect work data to a desk gadget?'
    answer: "Mostly, if you set it up carefully. The gadget doesn't hold logins for your work apps. Those live with the connectors on your Muse account. Set the controls there: keep connections read-only, pre-approve only the tools you're comfortable running unattended, and keep in mind that anyone near your desk can ask it questions."
  - question: 'Can I sell or share a Muse gadget I build?'
    answer: "Not with your token inside it, without Meta's permission. The SDK token terms limit tokens to personal, non-commercial use, rule out selling, advertising, or publicly listing devices that contain one, and require Meta's written permission for other distribution. The firmware source is a separate matter: it's mostly Apache 2.0, so you can share and fork the code."
  - question: "Where do I get help if my gadget won't flash or pair?"
    answer: "Start with the SDK's ESP32 README, which covers flashing, pairing, status lights, and resetting a board. The SDK's community Discord is the next stop."
tldr: "I built a $40 desk gadget for Meta's Muse agent with the Muse Gadget SDK on a Waveshare ESP32-S3 round touchscreen. The stock firmware flashes from a browser, pairs in the Muse app, and answers from any connector on your Muse account, including GitHub, Jira, and Asana through an MCP server. Custom firmware is optional: a coding agent and the SDK's desktop simulator did most of my avatar and voice changes, and new features need their memory in PSRAM or audio fails to start."
contentNotice: 'Originally published on the [CData blog](https://www.cdata.com/blog/muse-gadget-sdk-personal-ai-agent).'
---

I built a tiny, ridiculously cute gadget for my AI agent, and I want to show you how to build one too. It's a $40 round touchscreen you press and ask "what's on my plate before standup?", answered from the work tools your agent already reaches, like GitHub, Jira, or Asana. This guide is for developers who want to build one with the Muse Gadget SDK, Meta's open-source toolkit for hardware that talks to Muse, its personal AI agent. First you'll set up a stock gadget and connect it to your work tools, with no firmware changes. Then, if you want to go further, you'll see how I customized mine with a new look and a self-hosted voice.

![The customized gadget speaking its reply, with the caption: Got it, I'll remind you to stretch in two minutes.](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-speaking-clip.webp)

> ### At a glance
>
> - **What it is:** a desk gadget built on the [Muse Gadget SDK](https://github.com/facebookincubator/muse-gadget-sdk), Meta's toolkit for building hardware that talks to the Muse personal agent. The code is mostly Apache 2.0, and [CNX Software reported its release](https://www.cnx-software.com/2026/10/12/facebook-releases-muse-gadgets-sdk-for-esp32-and-raspberry-pi-linux-based-devices/) on Oct. 12, 2026.
> - **Hardware:** any board the SDK supports with its full UI. I used a [Waveshare ESP32-S3-Touch-AMOLED-1.75C](https://www.amazon.com/dp/B0GGY19TF9), a round 466x466 touchscreen with two mics and a speaker, about $40 when I bought it.
> - **How it works:** the gadget is a thin client. Your Muse agent does the thinking in the cloud and uses whatever connectors your Muse account already has, including work data over the Model Context Protocol (MCP).
> - **What's required:** a supported board, a Muse account and the Muse app, an SDK token, and a browser. Custom firmware is optional.
> - **Tested:** November 9 to 16, 2026. The SDK is young and moves fast, so check the repo for newer changes.

## What is a Muse gadget?

A Muse gadget is a small device that gives your Muse agent a face, a microphone, and a speaker. [Muse](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) is Meta's personal AI agent, launched in September 2026. It runs in Meta's cloud and works across your apps on your behalf. The [Muse Gadget SDK](https://github.com/facebookincubator/muse-gadget-sdk) is the open-source firmware and tooling for building hardware that talks to it, on ESP32 boards (low-cost Wi-Fi microcontrollers) or on Linux devices like a Raspberry Pi.

The gadget doesn't run a model. It records what you say, sends it to your agent, and shows the answer. That makes it a different kind of ESP32-S3 AI agent: the chip handles the mic, screen, and speaker, and the agent loop runs in Muse. Because of that, the gadget gets every tool and connector your agent already has, from work tools over MCP to Meta's own apps like Instagram and Threads, and you set up nothing on the device.

![The Muse gadget sends a voice note or text to the Muse agent and shows the answer. The agent does the thinking: it reaches GitHub, Jira, Asana and Google Analytics through the Connect AI MCP server, and Instagram and Threads through its built-in Meta apps.](/images/blog/muse-gadget-sdk-personal-ai-agent/face-for-agent.svg)

### Why I built one

I wanted a cute, always-on way to explore and talk to my agent, built from open-source tools I could change. The Muse Gadget SDK is a great entry point: Meta provides working firmware for this exact board, so you start from something that runs and [customize from there](/blog/esp32-ai-desk-gadget/). Commercial AI gadgets are coming, but I wanted one now that I could change, fitted to my work and what I need to get done. It turned out to be one of the most fun things I've built in a while. Here's every step, so you can make your own.

## Set up a stock Muse gadget

This is the default path, and for most people it's the whole build.

**What you need:**

| **Item**                                  | **Notes**                                                                                                                                                                                                                                                                                              |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A board the SDK supports with its full UI | Any board in the SDK's [board list](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/README.md#boards) marked with UI and push-to-talk. I used the [Waveshare ESP32-S3-Touch-AMOLED-1.75C](https://www.amazon.com/dp/B0GGY19TF9), about $40, and these steps use it as the example |
| A USB-C data cable                        | A charge-only cable won't flash anything                                                                                                                                                                                                                                                               |
| Chrome or Edge on a computer              | For Meta's browser-based web flasher                                                                                                                                                                                                                                                                   |
| A Muse account and the Muse app           | Muse runs the agent, and the gadget only talks to it. Turn on Developer mode in the app (Settings → Devices)                                                                                                                                                                                           |
| A Muse Gadget SDK token                   | From the [Muse Gadgets settings page](https://gadgets.muse.ai/settings/sdk-tokens). Tokens are for personal, non-commercial use under the [SDK token terms](https://gadgets.muse.ai/sdk-terms)                                                                                                         |

**The steps:**

1. **Flash the stock firmware from your browser.** Plug in the board, open Meta's [Muse Gadget web flasher](https://facebookincubator.github.io/muse-gadget-sdk/) in Chrome or Edge, pick your board, and install. You don't need a toolchain. When it finishes, the board restarts and waits for setup.
2. **Give it your SDK token.** Every gadget needs one to pair with your Muse account. Create one on the [Muse Gadgets settings page](https://gadgets.muse.ai/settings/sdk-tokens) and copy it. The flasher asks for your token after installing and sends it to the board over USB, so it never ends up in a build or a repo.
3. **Pair it.** In the Muse app, turn on Settings → Devices → Developer mode, then go to Settings → Devices → Add Device, pick MuseGadget-XXXXXX, and follow the prompt on the gadget's screen. The app handles Wi-Fi.
4. **Ask it something.** Hold the talk button (the top button on the 1.75C), ask a question, and let go. The answer shows on the screen.

![The gadget listening to a question, thinking, then showing the reply: Hi, CData blog readers!](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-hello-clip.webp)

That's my customized build in the clip. The stock firmware works the same way with the default avatar.

Meta did a great job on the stock firmware: a polished UI, clear settings screens, and a default Muse avatar that's adorable. The one thing it doesn't do is talk, since replies are text on the screen. It's the kind of thing you want to carry around, and I do: it goes in my pocket next to my phone.

If a step fails, the SDK's [ESP32 README](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/README.md) covers flashing, pairing, status lights, and troubleshooting, and the SDK's [community Discord](https://discord.gg/3bhjCkZdd6) is the next stop.

![The stock Muse gadget in a hand at a desk, showing the default Muse avatar on its round screen](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-stock-desk.webp)

## Connect your Muse gadget to your work data

A stock gadget can already answer from your work tools. Muse reaches outside services through [connectors](/blog/best-mcp-servers-chatgpt-meta-muse/), and it accepts [custom connectors](https://www.meta.com/help/superintelligence/1687253048996149/), including servers that speak the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/docs/getting-started/intro), the open standard for giving AI agents tools and data. Add one to your Muse account and the app, the desktop, and the gadget can all use it.

Any MCP server you add to Muse works with the gadget, whether it's one you build, one your tools already offer, or a hosted one. For my work tools I used [CData Connect AI's MCP server](https://docs.cloud.cdata.com/en/API/MCP), which puts GitHub, Jira, Asana, and Google Analytics 4 (GA4) behind one connection. The steps for that are in [how to connect your business apps to Meta Muse](/blog/connect-business-apps-meta-muse/).

![One question makes one round trip. "What's on my plate before standup?" goes from the Muse gadget to the Muse agent, which makes an MCP tool call to Connect AI. Connect AI reads GitHub, Jira and Asana and returns rows, and the agent sends one short list back to the gadget's screen.](/images/blog/muse-gadget-sdk-personal-ai-agent/round-trip.svg)

To check that it worked, ask the gadget which work tools it can reach. It reads back every app behind your connectors, with nothing configured on the board. Mine listed Salesforce, Asana, Jira, Confluence, BigQuery, Google Analytics, and more. Yours lists whatever your connectors reach.

![The gadget answering which work tools it can reach, listing apps such as Salesforce, Asana, Jira, Confluence, and Google Analytics](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-work-tools-clip.webp)

Rules I'd follow for any work data on a desk device:

- **Keep the connections read-only.** [Least-privilege access for MCP agents](https://www.cdata.com/blog/mcp-access-control-agents-least-privilege-audit-trails) goes deeper on scoping.
- **Pre-approve the tools you'd run unattended.** The gadget can't show an approval prompt, so a tool that needs one waits for you to approve it in the Muse app on your phone. Enforce the hard limits in the connection rather than in the agent.
- **Remember who else can talk to it.** It's a microphone on your desk, so anyone standing next to it can ask about your Jira backlog.

## Optional: customize the Muse gadget firmware

![The same gadget before and after: the stock firmware with the default Muse avatar, and my customized firmware with a C avatar](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-stock-vs-custom.webp)

Everything in this section is optional. The stock gadget already does the job. I went a little extra because it was fun. If you've never worked at the firmware level, this is a good first project: it was mine, after years of playing with hardware through Python libraries, and the SDK's agent instructions and simulator did most of the heavy lifting.

**What you need for this part:** git, [ESP-IDF](https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/get-started/index.html) v6.0.3, Espressif's build toolchain for ESP32 chips (the only version the SDK supports), and optionally a coding agent that reads AGENTS.md.

### Let a coding agent do the work

Customizing means building the firmware yourself instead of using the web flasher, but you don't have to write C by hand. The SDK includes an [AGENTS.md](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/AGENTS.md) that tells a coding agent how to install ESP-IDF, then build for your board, flash it, and read the logs. Meta's own [Muse Code](https://dev.meta.ai/lp/muse-code) works with it, and so does any agent that reads AGENTS.md. I made most of my changes by describing what I wanted to an agent, then reviewing what it built in the SDK's desktop simulator, which runs the real UI code on your laptop, before flashing.

![Customizing the firmware with a coding agent: you describe the change, the agent builds the UI in the desktop simulator, and the simulator's screenshots come back to you. Once you OK it, the agent flashes the Muse gadget and reads the serial log to confirm it boots.](/images/blog/muse-gadget-sdk-personal-ai-agent/agent-loop.svg)

Start your agent with a primer that sets the goal and the rules this board taught me. Fill in the brackets with your own design:

```text
I'm customizing the Muse Gadget SDK firmware in this repo (esp32/ folder) for a
[your board, for example Waveshare ESP32-S3-Touch-AMOLED-1.75C]. Read esp32/AGENTS.md
first and follow it: ESP-IDF v6.0.3, [your board's profile; s3 for the 1.75C],
build with tools/muse/board.sh.

What I want:
1. Replace the default avatar with my own in components/muse/avatar/muse_pixel.c:
   [describe your character, its colors, and how it reacts while listening,
   thinking, and speaking].
2. Change the UI accent colors to [your colors].
3. Speak replies out loud: use the start_tts hook in muse_chat_session.cpp to send
   each reply's text to [your text-to-speech service: a cloud TTS API, or an
   open-source voice like Piper on your own machine], then play the audio it
   returns. Read the service's address and any key from settings I send over the
   serial console, never from the build.

Rules:
- Back up the board's factory flash before the first flash.
- Preview every UI change in the desktop simulator (esp32/simulator) and show me
  screenshots before flashing.
- After Wi-Fi connects, the 1.75C has only a few KB of internal RAM left (check
  yours). Put new buffers, task stacks, and queues in PSRAM (the slower external RAM), or create them on first use, or audio
  fails to start and the board boot-loops.
- Keep the Bluetooth name prefix MuseGadget-, or the Muse app won't list the board.
- Never put my SDK token or any other secret in code, a build, or a commit.
- Ask me before you flash, then read the serial log to confirm it boots.
```

Clone Meta's SDK and give a coding agent the primer above. You bring your own SDK token, and nothing in the repo contains one.

To build and flash it yourself, with the board plugged in:

```bash
git clone https://github.com/facebookincubator/muse-gadget-sdk.git
cd muse-gadget-sdk/esp32
. ~/esp/esp-idf/export.sh            # wherever you installed ESP-IDF (export.ps1 on Windows)
python -m esptool --chip esp32s3 -p <port> read-flash 0 0x2000000 factory-backup.bin   # a copy of the board as shipped (32 MB on the 1.75C)
tools/muse/board.sh build s3         # s3 is the 1.75C's profile
python -m esptool --chip esp32s3 -p <port> -b 921600 write-flash @build-muse-waveshare-s3-175c/flash_args
```

`<port>` is the board's USB serial port: `/dev/cu.usbmodem…` on a Mac, `/dev/ttyACM0` or similar on Linux, `COM3` or similar on Windows. When the flash ends with "Hash of data verified", the board restarts into your build. To watch it boot, open the board's serial console, the text connection to the board over USB: run `idf.py monitor` from the `esp32` folder, and close any other program reading the port first, since only one can read it at a time. If the board asks for setup again, there's no web flasher to send your token this time, so type `>sdk_token=<your token>` (including the leading `>`) and press Enter. The board answers `@sdk_token ok` and restarts. Then pair it in the Muse app like before. Or skip the commands and ask a coding agent in that folder: "Build this firmware for my Waveshare ESP32-S3-Touch-AMOLED-1.75C and flash it."

### Things you can change

Each of these is a request you can give your coding agent. Mine are the examples.

- **The avatar.** It lives in one C file on a 64x64 grid, and the SDK keeps it out of Git ("built when present, never committed"), so your character stays yours. Give it a look for listening, thinking, and speaking. Mine is a "C" whose cursor swells with your voice, turns into typing dots while thinking, and becomes level bars while it speaks.
- **A little life between questions.** Every few seconds a bit of data drifts into the C and it gulps it down, petting the screen makes it hop with sparkles, and when it dozes off on USB power, little z's float up.
- **Colors, fonts, and sounds.** Swap the palette and fonts, or add a startup chime. I also added a dim night light for when it's asleep on USB power.
- If your board has a motion sensor, react to taps and tilts. Tap mine and the C hops; tilt it and the C leans downhill.
- **Messages Muse sends on its own.** Upstream firmware [now announces a late reply](https://github.com/facebookincubator/muse-gadget-sdk/pull/268) to a question you asked from the gadget. You can also have it wake the screen for messages the gadget never asked for, like a recap from one of Muse's [scheduled tasks](https://www.meta.com/help/superintelligence/1484325780075655/), which mine shows as "NEW FROM MUSE."

![The custom C avatar in the desktop simulator: idling, hopping with sparkles when petted, then dozing off with z's floating up](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-avatar-life-clip.webp)

![The customized Muse gadget listening, with the CData C avatar on screen](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-c-listening.webp)

### Add a voice

The first time mine talked, I asked it "what's two plus two?" and heard the answer out loud from a $40 board on my desk. You can get there two ways.

The easy way is to let Muse do the talking. The SDK has experimental live voice calls: turn on "Live voice calls with Muse" in `idf.py menuconfig` (`CONFIG_MUSE_REALTIME_VOICE`), rebuild, and a tap on the talk button starts a call where Muse answers out loud in its own voice, with no text-to-speech service of your own ([README](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/README.md)). It's off by default and not in the web flasher's builds, it needs a board with PSRAM like the 1.75C, and holding the button still sends a voice note.

Voice notes, the default, come back as text on screen. The SDK's source says so ("Muse doesn't speak gadget replies") and leaves a `start_tts` hook where you can plug in any text-to-speech service ([source](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/components/muse/muse_chat_session.cpp)): a cloud text-to-speech API, or an open-source voice like [Piper](https://github.com/OHF-Voice/piper1-gpl) running on a machine you own. Item 3 in the primer above tells a coding agent to wire it up, so name the service you use. That's the way I went, because I wanted my own voice on every reply.

![Absolute Cinema meme: Martin Scorsese with both hands raised, captioned "When the $40 board on your desk says 'four' out loud"](/images/blog/muse-gadget-sdk-personal-ai-agent/meme-absolute-cinema.webp)

![Giving the gadget a voice: the Muse agent sends its reply to the gadget as text. The gadget sends that text to a text-to-speech service, a cloud API or Piper on your own machine, gets audio back, and its speaker plays the reply.](/images/blog/muse-gadget-sdk-personal-ai-agent/voice-pipeline.svg)

My voice code is written for [Home Assistant](https://www.home-assistant.io/), which I already run, so it sends replies to [Home Assistant's Piper voice](/blog/local-voice-ai-home-assistant-gpu/). For any other service, primer item 3 is all your coding agent needs. If you run Home Assistant with a Piper voice set up:

1. Flash your agent's build of primer item 3, which adds the voice code.
2. Create a [long-lived access token](https://www.home-assistant.io/docs/authentication/) only for the gadget, so you can revoke it without touching anything else.
3. Send these three lines over the serial console, the same way you sent your token (type each line, including the leading `>`). The board stores them, so they never end up in a build:

```text
>tts.url=<your Home Assistant URL>
>tts.token=<your long-lived access token>
>tts.engine=tts.piper
```

4. Type `>tts` to check. The board prints the settings and shows the token only as true or false.

![The customized gadget speaking its reply, with the caption: Got it, I'll remind you to stretch in two minutes.](/images/blog/muse-gadget-sdk-personal-ai-agent/muse-gadget-speaking-clip.webp)

From then on, the board sends each reply to Home Assistant's [`tts_get_url` API](https://www.home-assistant.io/integrations/tts/), downloads the MP3, and plays it. Whatever service you use, prefer `https://`: with `http://`, any key crosses your network unencrypted on every reply.

### One limit to know: the audio driver's memory

Turning on the SDK's experimental voice mode made my board crash on every boot. It printed a "Guru Meditation Error", rebooted, and did it again. Getting it back took a full unplug, then holding the power button until the screen went dark, then plugging it back in. A couple of my own features later did the same thing.

The cause was the same every time. After it connects to Wi-Fi, this board's ESP32-S3 has only a few KB left of the fast internal memory its audio driver needs, so anything new that takes some (a task, a buffer, a queue) can make audio fail to start and send the board into a reboot loop. The fix every time was to put new feature memory in the board's 8 MB of PSRAM (slower external RAM) or to set it up only when the feature first runs.

![Hide the Pain Harold meme: Harold smiling at his laptop over "Adding one more cute animation to the firmware", then "Guru Meditation Error. Rebooting."](/images/blog/muse-gadget-sdk-personal-ai-agent/meme-hide-the-pain-harold.webp)

## How I use my Muse gadget every day

I spend my days in business data: content performance, the editorial calendar, tickets, and pull requests. After a week with the gadget, these are the uses that stuck.

### Standup prep without opening three tabs

A few minutes before standup, I ask what's on my plate: open pull requests that need my review, Jira tickets assigned to me, and what's due this week in Asana. I get back one short list. Some prompts to adapt to your own tools:

```text
What pull requests are waiting on my review?
Which Jira tickets assigned to me changed since yesterday?
What's due this week in Asana?
```

### Quick one-off questions

Because it's always on me, it's become my place for one-off questions. When someone on a call wants to know how the developer pages did last week, I press the button and ask. The first time I tried that, it came back with last week's sessions and the change from the week before, and the numbers matched a query I ran directly afterward.

### Alerts I don't have to ask for

I also use it for alerts I schedule, so it speaks up without me asking. It flags content that's doing well, flags posts that need a revision, and tells me when something at work looks like a problem. Set them up with Muse's [scheduled tasks](https://www.meta.com/help/superintelligence/1484325780075655/). With my custom firmware, scheduled messages wake the gadget's screen, so they're waiting for me when I look over. On stock firmware, they land in the Muse app instead.

### My own social stats

Muse also has Meta's own data. If your Facebook, Instagram, and Threads accounts are in the same Accounts Center, [Muse connects to them](https://www.meta.com/help/superintelligence/1687253048996149/) as built-in connectors. I check those with the same button: which of my Instagram posts are getting comments, and which Threads posts have replies I haven't answered yet.

## Pros and cons of the Muse Gadget SDK

|                | **What I liked**                                                                               | **What to know**                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Setup          | Stock firmware flashes from a browser, and the app handles pairing and Wi-Fi                   | You need a Muse account and an SDK token, and tokens are for personal use                                                             |
| Out of the box | A polished UI, good settings, and a default avatar that's fun to carry around                  | Voice-note replies are text on screen; Muse speaks only in its experimental live calls, which you turn on in a custom build           |
| Data           | Every connector on your Muse account works on the gadget, with nothing to set up on the device | You don't pick the model, and the agent runs in [Meta's cloud](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/) |
| Customizing    | AGENTS.md, a coding agent, and the desktop simulator make firmware changes doable              | On this board, new features need their memory in PSRAM, or audio can fail to start                                                    |
| Daily use      | Great for standup prep and quick one-off questions                                             | Anyone near it can ask it questions                                                                                                   |

## How to build a personal AI agent for work

If you want your agent to answer from the tools your standup pulls from, start with the [Connect AI quick start](https://docs.cloud.cdata.com/en/Quick-Start-Guide?utm_source=cdata-blog&utm_medium=cta&utm_campaign=mcp&utm_content=muse-gadget-sdk-personal-ai-agent). Connect GitHub, Jira, Asana, or whatever you use, add the MCP server to your Muse account, and ask your gadget what you're supposed to be doing this week.

## Frequently asked questions

**What is the Muse Gadget SDK?**

The Muse Gadget SDK is Meta's open-source toolkit for building devices that talk to Muse, Meta's personal AI agent. It includes firmware for ESP32 boards, an SDK for Linux devices like the Raspberry Pi, a desktop simulator, and a web flasher. Most of the code is Apache 2.0, and [CNX Software covered its release](https://www.cnx-software.com/2026/10/12/facebook-releases-muse-gadgets-sdk-for-esp32-and-raspberry-pi-linux-based-devices/) in October 2026.

**How much does it cost to build a Muse gadget?**

About $40 for the Waveshare ESP32-S3-Touch-AMOLED-1.75C, plus a USB-C cable. The SDK is free and open source. You also need a Muse account, and any data connectors you add have their own pricing.

**Do I need to know C or embedded programming?**

No. The stock firmware flashes from a browser, and pairing happens in the Muse app. You need code only to customize the firmware, and a coding agent that reads the SDK's AGENTS.md can do most of that for you.

**Can I run an AI agent on an ESP32-S3?**

Yes, as a thin client. An ESP32-S3 can't run a large language model, but it can record your voice, send it to an agent like Muse, and show or speak the answer. In a Muse gadget, the agent and its tools run in the cloud, and the board is the interface.

**Which boards work with the Muse Gadget SDK?**

Many ESP32 boards and Linux devices like the Raspberry Pi. The supported boards and what each one can do are in the SDK's [ESP32 README](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/README.md#boards). I used the Waveshare 1.75C because it gets the full UI: an animated avatar, touch, push-to-talk, and a settings screen.

**Is it safe to connect work data to a desk gadget?**

Mostly, if you set it up carefully. The gadget doesn't hold logins for your work apps. Those live with the connectors on your Muse account. Set the controls there: keep connections read-only, pre-approve only the tools you're comfortable running unattended, and keep in mind that anyone near your desk can ask it questions.

**Can I sell or share a Muse gadget I build?**

Not with your token inside it, without Meta's permission. The [SDK token terms](https://gadgets.muse.ai/sdk-terms) limit tokens to personal, non-commercial use, rule out selling, advertising, or publicly listing devices that contain one, and require Meta's written permission for other distribution. The firmware source is a separate matter: it's mostly Apache 2.0, so you can share and fork the code.

**Where do I get help if my gadget won't flash or pair?**

Start with the SDK's [ESP32 README](https://github.com/facebookincubator/muse-gadget-sdk/blob/main/esp32/README.md), which covers flashing, pairing, status lights, and resetting a board. The SDK's [community Discord](https://discord.gg/3bhjCkZdd6) is the next stop.
