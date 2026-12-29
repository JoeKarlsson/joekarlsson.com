---
title: 'How to get started with a local voice assistant in Home Assistant in 2027'
seoTitle: 'Home Assistant Local Voice: Getting Started'
date: 2026-12-16T17:52:09Z
slug: 'how-to-get-started-with-local-voice-home-assistant'
description: 'Replace Alexa with a voice assistant that runs at home: how local voice in Home Assistant works, what hardware you need, from Pi to GPU, and how to set it up.'
categories: ['Homelab']
tags: ['Home Assistant', 'Smart Home', 'Voice']
tldr: 'A local voice assistant in Home Assistant is four pieces: a speaker that hears the wake word, speech-to-text, something that works out what you meant, and text-to-speech. You can start on a Raspberry Pi or a Home Assistant Green with Speech-to-Phrase and Piper, which handles device control in under a second with no GPU. A mini PC adds Whisper for open-ended speech, and a graphics card makes a local LLM practical. Before buying anything, test models on the hardware you have, and rerun that test every few months.'
heroImage: '/images/blog/how-to-get-started-with-local-voice-home-assistant/thumb-c186403a.webp'
heroAlt: 'A teenage Boy Scout in headphones tunes a radio set on a plywood table on sawhorses, under a tent at camp'
---

I got rid of Alexa when Amazon [removed the option to keep voice recordings off its servers](https://www.malwarebytes.com/blog/news/2025/03/amazon-disables-option-to-store-echo-voice-recordings-on-your-device 'cite: Arntz, Malwarebytes, March 2025') in March 2025. Every command I gave it, every light, every timer, went to Amazon whether I wanted it to or not.

Home Assistant can do the same job with nothing leaving your house. I've run a local voice assistant every day since, on four speakers around my place. This guide assumes you've never set one up. It explains each piece, what hardware runs what, how to test it on what you already own, and how to set it up.

![Seven round Amazon Echo speakers and an Echo Show lined up on a marble counter with their power cords](/images/blog/how-to-get-started-with-local-voice-home-assistant/echo-lineup.webp)

_Everything I unplugged, May 2025._

If you're new to Home Assistant itself, start with [how to get started with Home Assistant](/blog/how-to-get-started-with-home-assistant/). If you already know this stuff and want the model I run and what I learned running it, that's in [my local voice setup](/blog/local-voice-ai-home-assistant-gpu/).

## How local voice works

When you talk to a voice assistant, four separate jobs happen in a row. In Home Assistant, each one is a piece you choose.

1. **A speaker listens for the wake word.** A wake word is the phrase that tells the speaker you're talking to it, like "Okay Nabu" or "Hey Jarvis". Good speakers listen for it on the device itself, so nothing is sent anywhere until they hear it. Then they record what you say next and send it to Home Assistant.
2. **Speech-to-text turns your voice into written text.** Home Assistant has two local options. [Speech-to-Phrase](https://github.com/OHF-Voice/speech-to-phrase) is fast but only knows phrases built from your own devices and rooms. [Whisper](https://github.com/OHF-Voice/wyoming-faster-whisper), an open speech-recognition model from OpenAI, writes down anything you say but needs a faster computer.
3. **Something works out what you meant and does it.** Home Assistant calls this the conversation agent. The built-in one matches your words against [intents](https://www.home-assistant.io/voice_control/builtin_sentences/): commands Home Assistant already knows how to carry out, like "turn on the kitchen lights" or "what's the temperature in the bedroom", each with many ways of saying it. For anything outside that list, you can add a large language model (LLM), the same kind of AI behind ChatGPT, running on your own machine through [Ollama](https://ollama.com/), a free app for running AI models at home.
4. **Text-to-speech reads the answer out loud.** [Piper](https://github.com/OHF-Voice/piper1-gpl) is Home Assistant's free local voice, and it runs fine on a Raspberry Pi.

![How a local voice command flows through Home Assistant: a speaker hears the wake word and your command, speech-to-text turns it into text, Home Assistant's built-in intents (or an optional local LLM) work out what you meant and do it, and text-to-speech reads the answer back through the speaker. Everything runs on your own network.](/images/blog/how-to-get-started-with-local-voice-home-assistant/how-it-works.svg)

Speech-to-text and text-to-speech are separate programs, so Home Assistant needs a way to hand them audio and get text back. That's the [Wyoming protocol](https://www.home-assistant.io/integrations/wyoming/), a small standard Home Assistant made for voice services. You never deal with it directly: you install Whisper or Piper, and Home Assistant finds it. Because it works over your network, the heavy pieces can run on a different computer later, like one with a graphics card.

## What hardware you need

You don't need a graphics card (GPU) if you mostly want to control your house by voice. You need more computer for two things: understanding anything you say (Whisper), and answering questions (an LLM).

![Four ways to run local voice in Home Assistant, from smallest to largest, starting where I'd start. A Raspberry Pi or Home Assistant Green runs Speech-to-Phrase, built-in intents and Piper: fixed phrases about your devices, no LLM. A mini PC runs Whisper's smaller models on its processor: open-ended speech, about a second per command. One used GPU with room for qwen3:8b (about 8GB) runs faster-whisper and an 8B model like qwen3:8b: open-ended speech plus questions and multi-step commands. My setup: two old servers in the attic.](/images/blog/how-to-get-started-with-local-voice-home-assistant/hardware-tiers.svg)

### A Raspberry Pi or Home Assistant Green

This is where most people already run Home Assistant, and it's enough to start. Install Speech-to-Phrase and Piper and use the built-in intents. Home Assistant's own guide says Speech-to-Phrase handles a command [in under a second on a Green or a Pi 4](https://www.home-assistant.io/voice_control/voice_remote_local_assistant/ 'cite: Home Assistant docs, local voice pipeline'), and Piper speaks faster than real time on a Pi.

![A hand holding a Raspberry Pi 3 box while a black cat stares at it](/images/blog/how-to-get-started-with-local-voice-home-assistant/pi-3-and-cat.webp)

_An older Pi than you want, and a tough reviewer. November 2019._

The trade-off: Speech-to-Phrase only recognizes phrases about your devices, rooms and the commands Home Assistant knows. "Turn off the living room lights" works. "What should I make for dinner" doesn't, and Speech-to-Phrase [can't hand those off to an LLM](https://www.home-assistant.io/blog/2025/06/25/voice-chapter-10 'cite: Home Assistant, Voice chapter 10, June 2025'). Whisper on a Pi 4 takes about 8 seconds per command, which is too slow to live with.

### A mini PC

A small Intel PC, like an old NUC or an N100-class mini PC, gets you Whisper: say anything and it writes it down. Home Assistant's guide puts Whisper on an Intel NUC at under a second per command. Stick to Whisper's smaller models on a mini PC; Home Assistant says the largest one is unusable without a GPU.

A mini PC can run a small LLM on its processor too. Home Assistant's Ollama integration defaults to qwen3:4b-instruct, a 2.5GB download. Expect it to be slow, and test it before you rely on it (more on testing below).

### One graphics card

A GPU is what makes a local LLM practical. What matters is its memory (VRAM), because the whole model has to fit in it, plus room for the conversation. qwen3:8b is a 5.2GB download and takes about 7.6GB on my 16GB card once Home Assistant's prompt is loaded. The same card can run Whisper's bigger models in well under a second (about 0.4 seconds on mine).

This is where it starts to feel like Alexa, minus Amazon. A used 12GB RTX 3060 goes for about $300.

![Monkey Puppet meme: the puppet glances away awkwardly under the caption When someone asks what the $300 graphics card is for and the answer is turning on the kitchen lights](/images/blog/how-to-get-started-with-local-voice-home-assistant/meme-monkey-puppet-gpu-kitchen-lights.webp)

The speech-to-text times side by side, which is why I'd start with Speech-to-Phrase if Home Assistant runs on a Pi or a Green:

![A bar chart of seconds to turn one spoken command into text. Speech-to-Phrase on a Raspberry Pi 4 or Home Assistant Green: under 1 second. Whisper on a Raspberry Pi 4: about 8 seconds. Whisper on an Intel NUC: under 1 second. Whisper large-v3-turbo on a GPU in my setup: about 0.4 seconds. Pi and NUC numbers from Home Assistant's docs, where under 1 second is drawn at 1 second; the GPU number is my own measurement.](/images/blog/how-to-get-started-with-local-voice-home-assistant/transcribe-times.svg)

I run two old servers in my attic, but that's because they were already there for Plex.

## Test on the hardware you have

Before you buy anything, try what you already own. Install the pieces on your Pi, mini PC or gaming PC, run a few models, and see what you can get away with.

Decide what matters to you first. For me it's speed and accuracy, with speed first: I'll wait a couple of seconds for an answer, and anything longer is unacceptable. Your tolerance will be different, and that's the point of testing it yourself.

How I run a bake-off:

1. **Write down the commands you actually say**, the way you say them: "turn off the kitchen lights", "is the garage open", "play something in the office". Add a few questions if you want an LLM.
2. **Run every command through every option** you're comparing, with the same exposed devices each time. Home Assistant's [debug view](https://www.home-assistant.io/voice_control/troubleshooting/#viewing-debug-information) (Settings → Voice assistants, then the three dots next to an assistant, then Debug) shows how long each step took.
3. **Score each one right or wrong**, and note the time. For speech-to-text, record yourself talking normally, quietly, and with music or a fan on, since that's where it goes wrong.
4. **Pick the fastest option that gets nearly all of them right.** For an LLM, `ollama run <model> --verbose` also prints how fast it writes, in tokens (roughly words) per second, as its "eval rate".

![Home Assistant's debug view for the command turn on the kitchen lights: speech-to-text took 2.61 seconds, natural language processing 0 seconds and text-to-speech 0 seconds.](/images/blog/how-to-get-started-with-local-voice-home-assistant/assist-debug-step-times.webp)

_The debug view for one command, on a test copy running on my laptop. Nearly all the time went to speech-to-text, which includes the second it spent listening._

Models keep getting faster, lighter and more accurate, so this isn't a one-time job. I rerun my bake-off about every three months. In April no small model got Home Assistant's commands right for me; by July qwen3:8b did.

```
Help me benchmark local voice options for Home Assistant on my
[hardware]. I want to compare [Speech-to-Phrase vs Whisper models /
these Ollama models: ...]. Help me write a list of 20 commands I'd
actually say, then walk me through running each one through each
option, timing it with Home Assistant's pipeline debug view, and
scoring it right or wrong in a simple table.
```

## Pick a speaker

The [Home Assistant Voice Preview Edition](https://www.home-assistant.io/voice-pe/) is what I use, about $69. It has two microphones with a chip that cleans up the audio, a speaker, a mute switch and a dial for volume, and it hears the wake word on the device. I have four.

![The Home Assistant Voice Preview Edition, a small square gray speaker with a glowing LED ring on top](/images/blog/homelab-gift-ideas-2026/ha-voice-pe.webp)

Other options, from cheapest up:

- **Your phone.** The Home Assistant app works as a voice assistant on [Android](https://www.home-assistant.io/voice_control/android/) and [iPhone](https://www.home-assistant.io/voice_control/apple/). Try voice this way before you buy anything.
- **M5Stack ATOM Echo.** Home Assistant's [$13 voice assistant](https://www.home-assistant.io/voice_control/thirteen-usd-voice-remote/) tutorial uses it. It's tiny and cheap, and Home Assistant calls it extremely resource-constrained, so expect it to miss more.
- **ESP32-S3-BOX-3B.** A small board with a screen and [an official Home Assistant guide](https://www.home-assistant.io/voice_control/s3_box_voice_assistant/). It also hears the wake word on the device.
- **FutureProofHomes Satellite1.** A board with [four microphones](https://community.home-assistant.io/t/voice-satellite-comparison-ha-voice-pe-vs-futureproofhomes-satellite1-vs-seeed-respeaker-xvf3800/1026509), where the Voice PE has two.
- **A spare Raspberry Pi with a USB mic.** [linux-voice-assistant](https://github.com/OHF-Voice/linux-voice-assistant) turns it into a speaker. It's still marked experimental.

If you like building things, I made one out of [a $40 ESP32 board](/blog/esp32-ai-desk-gadget/).

## Set it up, step by step

Each step has a prompt you can paste into Claude (or any assistant) to walk you through it on your own hardware. Before you start, make sure Home Assistant is up to date: as of December 2026, [update to 2026.12.2 or later](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/) for a security fix.

### 1. Install speech-to-text and text-to-speech

In Home Assistant, go to Settings → Apps and install Speech-to-Phrase (or Whisper, if you have a mini PC or a GPU) and Piper. Home Assistant finds them through the Wyoming integration on its own.

```
I run Home Assistant OS on [your hardware]. Help me set up local voice.
Tell me whether to use Speech-to-Phrase
or Whisper for speech-to-text, walk me through installing it and Piper
from the Apps store, and show me how to check that both show up under
the Wyoming Protocol integration.
```

### 2. Create a voice assistant

Go to Settings → Voice assistants → Add assistant. Pick your speech-to-text, Piper for the voice, and "Home Assistant" as the conversation agent. Then make it the preferred assistant.

![The Assist card on Home Assistant's Voice assistants page, listing my three assistants (Local Voice, Gateway Voice marked as preferred with a star, and Cloud Voice), an Add assistant button, the Expose new entities switch, and links to 138 exposed entities and 4 Assist devices.](/images/blog/how-to-get-started-with-local-voice-home-assistant/voice-assistants-settings.webp)

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/how-to-get-started-with-local-voice-home-assistant/typed-kitchen-lights-poster.webp" width="1080" height="840" src="/images/blog/how-to-get-started-with-local-voice-home-assistant/typed-kitchen-lights.mp4" aria-label="Screen recording: the kitchen lights start off, turn on the kitchen lights is typed into Assist, it answers Turned on the light, and the lights card shows them on"></video>
<figcaption>Try it by typing first, with no microphone in the way. This is a test copy with a pretend kitchen.</figcaption>
</figure>

```
Walk me through creating a voice assistant in Home Assistant under
Settings > Voice assistants, using [Speech-to-Phrase or Whisper] for
speech-to-text, Piper for text-to-speech and Home Assistant as the
conversation agent. Then help me test it from the Assist button in the
app with "turn on the [room] lights".
```

### 3. Choose what it can control

Home Assistant only lets voice control the devices you expose to it, and it exposes most new devices on its own. Think about what you actually want to do by voice (lights, music, the thermostat, a bedtime routine), keep those, and turn the rest off on the Expose tab. [Home Assistant's best practices](https://www.home-assistant.io/voice_control/best_practices) say the same: expose the minimum, turn off "Expose new entities", and give things short names and aliases. Locks and alarms are never exposed automatically. I go through what I keep and cut in [what to expose to Assist](/blog/local-voice-ai-home-assistant-gpu/#what-to-expose-to-assist).

```
Look at the entities I've exposed to Assist in Home Assistant. I mostly
want voice for [lights / music / climate / routines]. Help me list what
to keep, what to unexpose, and short aliases for the ones I'd say out
loud, then walk me through changing them on the Expose tab.
```

### 4. Add a speaker

Plug in the Voice Preview Edition and follow the setup in the Home Assistant app, or use the app itself as your first speaker. Pick the assistant you just made.

![A gray lop-eared rabbit sniffing a square white voice speaker on a striped rug](/images/blog/how-to-get-started-with-local-voice-home-assistant/rabbit-voice.webp)

_Quality control, February 2025._

```
I have a [Voice Preview Edition / ATOM Echo / ESP32-S3-BOX-3B / just my
phone]. Walk me through adding it to Home Assistant as a voice satellite,
picking my local voice assistant for it, and choosing a wake word.
```

### 5. (Optional) Add a local LLM

If you have a GPU, install [Ollama](https://ollama.com/download), run `ollama pull qwen3:8b`, and add the [Ollama integration](https://www.home-assistant.io/integrations/ollama/) in Home Assistant. Pick the model (qwen3:8b, with thinking turned off), let it control your exposed devices, and set it as the conversation agent in your voice assistant. Leave "Prefer handling commands locally" on, so the built-in intents still handle "turn on the lights" in about a tenth of a second and the LLM only gets what they can't.

![A voice assistant's settings in Home Assistant, with Local LLM (Ollama) as the conversation agent and the Prefer handling commands locally switch turned on.](/images/blog/how-to-get-started-with-local-voice-home-assistant/prefer-handling-commands-locally.webp)

_The switch sits right under the conversation agent._

```
I have a [GPU model] with [X]GB of VRAM on [machine]. Help me install
Ollama, pick a model that fits and handles Home Assistant tool calls
(I'm thinking qwen3:8b with thinking off), add the Ollama integration
in Home Assistant, and set it as the conversation agent while keeping
"Prefer handling commands locally" on.
```

## Where to go next

Once it works, the fun part is tuning it. My [local voice setup](/blog/local-voice-ai-home-assistant-gpu/) covers the models I tried, the hosted fallback I run on a second wake word, and the gotchas that cost me the most time.

## FAQ

**Can I run a local voice assistant on a Raspberry Pi?**

Yes. Speech-to-Phrase and Piper both run on a Pi 4 or Pi 5 and handle device control in under a second. What a Pi can't do well is Whisper's open-ended speech recognition or a local LLM.

**Do I need a GPU for local voice in Home Assistant?**

Not for controlling your devices. You need one for a local LLM that answers questions quickly, and it makes Whisper much faster.

**Does a local voice assistant need the internet?**

No. Speech-to-text, text-to-speech and Home Assistant's built-in intents all run on your network. Only a hosted fallback model needs the internet.

**Is local voice as good as Alexa?**

For controlling the house, it does the job for me. In a noisy room, recognition is worse than Alexa's, and without an LLM it won't answer general questions.
