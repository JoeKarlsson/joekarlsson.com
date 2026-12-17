---
title: 'How to get started with a local voice assistant in Home Assistant in 2027'
seoTitle: 'Home Assistant Local Voice: Getting Started'
date: 2026-12-16T17:52:09Z
slug: 'how-to-get-started-with-local-voice-home-assistant'
description: 'Replace Alexa with a voice assistant that runs at home: how local voice in Home Assistant works, what hardware you need, from Pi to GPU, and how to set it up.'
categories: ['Homelab']
tags: ['Home Assistant', 'Smart Home', 'Voice']
tldr: 'A local voice assistant in Home Assistant is four pieces: a speaker that hears the wake word, speech-to-text, something that understands the command, and text-to-speech. You can start on a Raspberry Pi or a Home Assistant Green with Speech-to-Phrase and Piper, which handles device control in under a second with no GPU. Add Whisper for open-ended speech and a local LLM once you have a GPU. My pick for reliability: built-in intents first, an LLM only when you have the hardware for it, and a hosted fallback on a second wake word.'
heroImage: '/images/blog/how-to-get-started-with-local-voice-home-assistant/thumb-22d57ef9.webp'
heroAlt: 'A teenage Boy Scout in headphones tunes a radio set on a plywood table on sawhorses, under a tent at camp'
---

I got rid of Alexa when Amazon [removed the option to keep voice recordings off its servers](https://www.malwarebytes.com/blog/news/2025/03/amazon-disables-option-to-store-echo-voice-recordings-on-your-device 'cite: Arntz, Malwarebytes, March 2025') in March 2025. Every command I gave it, every light, every timer, went to Amazon whether I wanted it to or not.

Home Assistant can do the same job with nothing leaving your house. I've run a local voice assistant every day since, on four speakers around my place. This guide covers how the pieces fit together, what hardware you need (probably less than you think), what I'd build for reliability, and how to set it up.

If you're new to Home Assistant itself, start with [how to get started with Home Assistant](/blog/how-to-get-started-with-home-assistant/). If you already know this stuff and want the model I run and what I learned running it, that's in [my local voice setup](/blog/local-voice-ai-home-assistant-gpu/).

## How local voice works

A voice assistant is four jobs, and in Home Assistant each one is a separate piece you pick:

1. **A speaker** waits for the wake word ("Okay Nabu") and sends what you say next to Home Assistant.
2. **Speech-to-text** turns your voice into text. [Speech-to-Phrase](https://github.com/OHF-Voice/speech-to-phrase) is fast and only knows phrases about your own devices. [Whisper](https://github.com/OHF-Voice/wyoming-faster-whisper) understands anything you say but needs more horsepower.
3. **Home Assistant's [built-in intents](https://www.home-assistant.io/voice_control/builtin_sentences/)** already know "turn on the kitchen lights" and "what's the temperature in the bedroom." An LLM through [Ollama](https://ollama.com/) can handle questions they can't.
4. **Text-to-speech** reads the answer out loud. [Piper](https://github.com/OHF-Voice/piper1-gpl) is the default and runs fine on a Pi.

![How a local voice command flows through Home Assistant: a speaker hears the wake word and your command, speech-to-text turns it into text, Home Assistant's built-in intents (or an optional local LLM) work out what you meant and do it, and text-to-speech reads the answer back through the speaker. Everything runs on your own network.](/images/blog/how-to-get-started-with-local-voice-home-assistant/how-it-works.svg)

The pieces talk to each other over the [Wyoming protocol](https://www.home-assistant.io/integrations/wyoming/), so each can run on whichever machine suits it. You can start with all of them on one box and move the heavy ones to a GPU later.

## What hardware you need

You don't need a GPU, as long as you mostly want voice for controlling your house.

![Four ways to run local voice in Home Assistant, from smallest to largest, starting where I'd start. A Raspberry Pi or Home Assistant Green runs Speech-to-Phrase, built-in intents and Piper: fixed phrases about your devices, no LLM. A mini PC runs Whisper's smaller models on its processor: open-ended speech, about a second per command. One used GPU with room for qwen3:8b (about 8GB) runs faster-whisper and an 8B model like qwen3:8b: open-ended speech plus questions and multi-step commands. My setup: two old servers in the attic.](/images/blog/how-to-get-started-with-local-voice-home-assistant/hardware-tiers.svg)

**Start with what you have.** If Home Assistant runs on a [Raspberry Pi](https://www.raspberrypi.com/) or a [Home Assistant Green](https://www.home-assistant.io/green/), install Speech-to-Phrase and Piper and use the built-in intents. Home Assistant's own guide says Speech-to-Phrase transcribes a command [in under a second on a Green or a Pi 4](https://www.home-assistant.io/voice_control/voice_remote_local_assistant/ 'cite: Home Assistant docs, local voice pipeline').

Speech-to-Phrase only recognizes phrases built from your devices, rooms and the commands Home Assistant knows. "Turn off the living room lights" works. "What should I make for dinner" doesn't.

**A mini PC gets you open-ended speech.** Whisper on a Pi 4 takes about 8 seconds per command, which is too slow to live with. On a small Intel PC its smaller models get that down to under a second. Accuracy goes up with model size, and so does the wait.

**One GPU gets you an LLM.** A used graphics card with room for qwen3:8b, which takes about 7.6GB on my 16GB card, runs Whisper's bigger models in well under a second (about 0.4 seconds on mine), plus a model like qwen3:8b that can answer questions and handle "turn off the lights and lock the front door" in one go. This is where it starts to feel like Alexa, minus Amazon. A used 12GB RTX 3060 goes for about $300.

![Monkey Puppet meme: the puppet glances away awkwardly under the caption When someone asks what the $300 graphics card is for and the answer is turning on the kitchen lights](/images/blog/how-to-get-started-with-local-voice-home-assistant/meme-monkey-puppet-gpu-kitchen-lights.webp)

The chart is why I'd start with Speech-to-Phrase if Home Assistant runs on a Pi or a Green:

![A bar chart of seconds to turn one spoken command into text. Speech-to-Phrase on a Raspberry Pi 4 or Home Assistant Green: under 1 second. Whisper on a Raspberry Pi 4: about 8 seconds. Whisper on an Intel NUC: under 1 second. Whisper large-v3-turbo on a GPU in my setup: about 0.4 seconds. Pi and NUC numbers from Home Assistant's docs, where under 1 second is drawn at 1 second; the GPU number is my own measurement.](/images/blog/how-to-get-started-with-local-voice-home-assistant/transcribe-times.svg)

I run two old servers in my attic, but that's because they were already there for Plex.

## Pick a speaker

The [Home Assistant Voice Preview Edition](https://www.home-assistant.io/voice-pe/) is what I use, about $69. It has good microphones, a speaker, and a dial for volume, and you set it up from the Home Assistant phone app. I have four.

![The Home Assistant Voice Preview Edition, a small square gray speaker with a glowing LED ring on top](/images/blog/homelab-gift-ideas-2026/ha-voice-pe.webp)

If you want to try voice before buying anything, the Home Assistant phone app works as a voice assistant out of the box. And if you like building things, an [ESP32 board can be a speaker too](/blog/esp32-ai-desk-gadget/).

## What I'd build for reliability

- Let Home Assistant answer first. Turn on "Prefer handling commands locally" so the built-in intents handle device control. They decide in about a tenth of a second.
- Add an LLM only when you have a GPU for it. On a GPU, I'd pick qwen3:8b with thinking turned off. Without one, skip the LLM. A slow LLM is worse than none.
- Give it a fallback. Home Assistant can map [two wake words to two assistants](https://www.home-assistant.io/blog/2025/10/22/voice-chapter-11/). I use "Okay Nabu" for the local one and "Hey Jarvis" for a hosted model when I need it. Your audio still stays home; only the text of that question goes out.
- Only expose what you'd want controlled by voice: lights, climate, media and the scenes you'd ask for by name. Skip duplicates, settings nobody says out loud, and anything risky to switch off, like the plug for your computer. Everything you expose is something a misheard command can turn off. I go through how I pick in [what to expose to Assist](/blog/local-voice-ai-home-assistant-gpu/#what-to-expose-to-assist).
- Keep Home Assistant updated. As of December 2026, [update to 2026.12.2 or later](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/) for a security fix.

I go deeper on all of these, with the mistakes that taught me, in [my local voice setup](/blog/local-voice-ai-home-assistant-gpu/).

## Set it up, step by step

Each step has a prompt you can paste into Claude (or any assistant) to walk you through it on your own hardware.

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

```
Walk me through creating a voice assistant in Home Assistant under
Settings > Voice assistants, using [Speech-to-Phrase or Whisper] for
speech-to-text, Piper for text-to-speech and Home Assistant as the
conversation agent. Then help me test it from the Assist button in the
app with "turn on the [room] lights".
```

### 3. Add a speaker

Plug in the Voice Preview Edition and follow the setup in the Home Assistant app, or use the app itself as your first speaker. Pick the assistant you just made.

```
I have a [Voice Preview Edition / ESP32-S3-BOX-3 / just my phone]. Walk me
through adding it to Home Assistant as a voice satellite, picking my local
voice assistant for it, and choosing a wake word.
```

### 4. (Optional) Add a local LLM

If you have a GPU, install [Ollama](https://ollama.com/download), run `ollama pull qwen3:8b`, and add the [Ollama integration](https://www.home-assistant.io/integrations/ollama/) in Home Assistant. Pick the model (qwen3:8b, with thinking turned off), let it control your exposed devices, and set it as the conversation agent in your voice assistant with "Prefer handling commands locally" still on.

```
I have a [GPU model] with [X]GB of VRAM on [machine]. Help me install
Ollama, pick a model that fits and handles Home Assistant tool calls
(I'm thinking qwen3:8b with thinking off), add the Ollama integration
in Home Assistant, and set it as the conversation agent while keeping
"Prefer handling commands locally" on. Check which entities I've exposed
to Assist and help me trim the ones I wouldn't want controlled by voice.
```

## Where to go next

Once it works, the fun part is tuning it. My [local voice setup](/blog/local-voice-ai-home-assistant-gpu/) covers the models I tried, the fallback I run, and the gotchas that cost me the most time.

## FAQ

**Can I run a local voice assistant on a Raspberry Pi?**

Yes. Speech-to-Phrase and Piper both run on a Pi 4 or Pi 5 and handle device control in under a second. What a Pi can't do well is Whisper's open-ended speech recognition or a local LLM.

**Do I need a GPU for local voice in Home Assistant?**

Not for controlling your devices. You need one for a local LLM that answers questions, and it makes Whisper much faster.

**Does a local voice assistant need the internet?**

No. Speech-to-text, text-to-speech and Home Assistant's built-in intents all run on your network. Only a hosted fallback model needs the internet.

**Is local voice as good as Alexa?**

For controlling the house, it does the job for me. In a noisy room, recognition is worse than Alexa's, and without an LLM it won't answer general questions.
