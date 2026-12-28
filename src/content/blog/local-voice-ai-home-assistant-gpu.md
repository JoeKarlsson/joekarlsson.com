---
title: 'I Built a Fully Local Voice Assistant for Home Assistant (With GPU, No Cloud Required)'
seoTitle: 'Best Local LLM for Home Assistant Voice'
shareTitle: 'I Built a Fully Local Voice Assistant for Home Assistant (GPU, No Cloud)'
date: 2026-04-13T10:51:02Z
slug: 'local-voice-ai-home-assistant-gpu'
updatedDate: 2026-12-16
description: 'The local LLM that works for Home Assistant voice: qwen3:8b on Ollama, right on every request with 171 tools loaded. Plus faster-whisper and Kokoro on a GPU'
categories: ['Homelab']
heroImage: '/images/blog/local-voice-ai-home-assistant-gpu/thumb-fba7a247.webp'
heroAlt: 'A woman speaking into a WNYC radio microphone'
tldr: "I replaced the cloud AI in Home Assistant's voice assistant with a local stack: faster-whisper on a GPU to hear me, Ollama to think and Kokoro to talk. No audio leaves my house. The model I recommend is qwen3:8b with thinking off, the first local model that gets tool calls right for me. Let Home Assistant's built-in intents handle device control, keep the model loaded, and give it a hosted fallback."
corrections:
  - date: 2026-11-12
    note: 'I said zero audio leaves my network. None does unless the cloud fallback kicks in, which the post itself describes.'
  - date: 2026-11-12
    note: '"Lights on" is two words, not three. Voice and subtitle generation share both GPUs, not one.'
marginNotes:
  - type: 'exhibit'
    at: "You don't need two servers"
    text: 'On my 8GB card, Whisper, the voice and Frigate with four cameras fit together with about 3.5GB to spare.'
  - type: 'see'
    at: 'Expose only what you'
    text: 'I had exposed 644 entities. Cutting that to the 101 worth controlling by voice took one office-lights question from 121 seconds to 3.'
    post: 'proxmox-gpu-passthrough-multi-service'
  - type: 'exhibit'
    at: 'Four Voice Preview Edition speakers'
    text: 'The Home Assistant Voice Preview Edition, about $69.'
    image: '/images/blog/homelab-gift-ideas-2026/ha-voice-pe.webp'
    alt: 'The Home Assistant Voice Preview Edition, a small square gray speaker with a glowing LED ring on top'
heroVideo: '/images/blog/local-voice-ai-home-assistant-gpu/archival-d204d8ef.mp4'
mastheadImage: '/images/blog/local-voice-ai-home-assistant-gpu/archival-d204d8ef.webp'
---

**What's new (December 2026):**

- qwen3:8b replaced llama3.2:3b in July, and it finally gets tool calls right.
- Kokoro on the GPU replaced Piper, so replies start right away.
- A bigger Whisper model, plus a filter that stops it hearing words in silence.
- Two wake words: "Okay Nabu" stays local, "Hey Jarvis" goes to a hosted model.
- If you're starting from zero, read [How to Get Started with a Local Voice Assistant in Home Assistant](/blog/how-to-get-started-with-local-voice-home-assistant/) first.

---

I started this because of Amazon. In March 2025 Amazon [removed the "Do Not Send Voice Recordings" option](https://www.malwarebytes.com/blog/news/2025/03/amazon-disables-option-to-store-echo-voice-recordings-on-your-device 'cite: Arntz, Malwarebytes, March 2025'), so every command I gave Alexa went to their servers whether I liked it or not. That was the end of it for me.

![A black open-frame server rack under a sloped insulated attic roof, with network switches and a four-bay NAS at the top, two rack servers in the middle and two UPS units at the bottom.](/images/blog/local-voice-ai-home-assistant-gpu/the-attic-rack-with-both-r730s.webp 'margin: The attic rack with both R730s, March 2026.')

I already had [two GPU servers in my attic](/blog/homelab-two-years-later/) for Plex and local AI, so I built my own: a voice assistant for Home Assistant where the speech recognition, the language model and the voice all run at home. This is the follow-up to [that first experiment](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/), the one with the 50% wake word success rate.

![Bilbo "Why Shouldn't I Keep It" meme: top panel, Amazon, holding every voice command I've ever said. Bottom panel, Bilbo clutching it: after all, why shouldn't I keep it?](/images/blog/local-voice-ai-home-assistant-gpu/meme-bilbo-keep-voice-recordings.webp)

## What I cared about: speed, then accuracy

Two things decided every choice in this post. Speed comes first: I'll wait a couple of seconds for an answer, and anything longer is unacceptable to me. Accuracy is a close second, because a fast assistant that turns off the wrong light isn't much use.

Your tolerance will be different. Before you copy my model, run your own bake-off: the commands you actually say, on the hardware you actually have, timed and scored. The [beginner guide](/blog/how-to-get-started-with-local-voice-home-assistant/#test-on-the-hardware-you-have) shows how I do it. Models keep getting faster, lighter and more accurate, so I rerun mine about every three months.

## The model to run: qwen3:8b with thinking off

If you're here for the model: I run [qwen3:8b](https://ollama.com/library/qwen3) on [Ollama](https://ollama.com/) with thinking turned off. It's the first local model that gets Home Assistant's tool calls right for me, and it fits on a 16GB card next to Plex and everything else.

Tool calling is the hard part. When you say "turn off the lights," the model has to answer with a structured call that Home Assistant runs, not a sentence about turning off the lights. Small models are bad at this. They describe what they would do, or produce a call Home Assistant can't parse, and the same command works or fails depending on how you phrase it.

The models I tried:

| Model          | Tool calling   | Verdict                  |
| -------------- | -------------- | ------------------------ |
| qwen3:4b       | ~70%           | Read its thinking aloud. |
| llama3.2:3b    | ~80%, simple   | Ran it April to July.    |
| llama3.1:8b    | Better than 3b | Borderline slow.         |
| qwen3:8b       | Every test     | Runs now, thinking off.  |
| Claude (cloud) | Near 100%      | Best results, not local. |

The percentages are from my own use, not a benchmark. The qwen3:8b row is a July test against Home Assistant's real prompt with all 171 of my tool definitions loaded: it picked the right tool on every request, at about 1.3 seconds a call.

Turn thinking off. qwen3 can reason before it answers, which helps with code and wrecks a voice assistant. My first try with qwen3:4b had the voice reading the model's internal monologue out loud for five minutes after I asked it to turn off the living room lights.

![Panik Kalm Panik meme: Panik, give the voice assistant a reasoning model. Kalm, it thinks before it answers. Panik, five minutes later it's still reading its thoughts out loud](/images/blog/local-voice-ai-home-assistant-gpu/meme-panik-kalm-panik-think-mode.webp)

If your GPU can't fit an 8B model, let Home Assistant's built-in intents handle device control and send the rest to a hosted model.

## How my setup fits together

Three pieces do the work. [faster-whisper](https://github.com/SYSTRAN/faster-whisper) turns my voice into text, Ollama runs the model, and [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) speaks the answer. Each runs as its own service and talks to Home Assistant over the network: the [Wyoming protocol](https://www.home-assistant.io/integrations/wyoming/) for the voice pieces and Ollama's API for the model.

Here's the data path for anything Home Assistant's own intents can't handle:

![The voice pipeline: the Voice PE hears the wake word itself, the microphone audio goes to faster-whisper on an 8GB Quadro for speech to text, then, for anything Home Assistant's own intents can't handle, through a LiteLLM gateway to qwen3:8b on Ollama on the RTX A4000 server for intent and a response, then to Kokoro on the same Quadro host as Whisper for text to speech, and out of the speaker.](/images/blog/local-voice-ai-home-assistant-gpu/voice-pipeline.svg)

Whisper and Kokoro share an 8GB Quadro in one server. The model gets the 16GB RTX A4000 in the other, which it shares with Plex and Immich. Four Voice Preview Edition speakers around the house do the listening.

qwen3:8b takes about 7.6GB of the A4000 at a 32k context, with Ollama's KV cache set to `q8_0`. You don't need two servers: the [beginner guide](/blog/how-to-get-started-with-local-voice-home-assistant/) covers setups from a Raspberry Pi up to one used graphics card.

## Let Home Assistant answer first

The most important setting is "Prefer handling commands locally" (`prefer_local_intents` in the pipeline). With it on, Home Assistant tries its [built-in intents](https://www.home-assistant.io/voice_control/builtin_sentences/) first, and the LLM only gets what they can't handle. "Turn on the bedroom lights" never touches the model.

Use those intents for device control instead of writing an automation per phrase. I started with dozens of conversation-trigger automations, one per phrase and room, and they fought with the LLM over who answered. The built-in intents already understand "dim the bedroom lights to 40 percent" and "set bedroom brightness to 40" without anything from me. I keep automations for custom questions, like the weather forecast and my calendar.

How long each path takes, once the speech is text. Ollama caches the start of Home Assistant's prompt, so the LLM is quick until that prompt changes (a new entity, an edited system prompt), and the next answer pays to read it all again:

![A bar chart of seconds from transcript to answer on my setup, by path, not counting speech-to-text or the voice. A built-in Home Assistant intent answers in about 0.1 seconds. The LLM with its prompt cached takes under 2.5 seconds. The LLM's first answer after the prompt changes takes about 6 seconds.](/images/blog/local-voice-ai-home-assistant-gpu/answer-times.svg)

## A fallback for when the GPU is down

Without a fallback, a broken voice assistant just goes quiet. You say a command, nothing happens, you say it louder, and you have no idea whether the hardware is down or you weren't heard.

I use two wake words, one per pipeline. "Okay Nabu" goes to the local model. "Hey Jarvis" goes to a hosted model for harder questions. Home Assistant has supported [two wake words mapped to two pipelines](https://www.home-assistant.io/blog/2025/10/22/voice-chapter-11/) since late 2025.

The local model sits behind a [LiteLLM](https://docs.litellm.ai/docs/proxy/reliability) gateway. If my GPU server is down, the gateway sends the same request to a hosted model, and Home Assistant never knows. Speech-to-text and the voice still run at home either way, so audio never leaves the house. Only the text of a question does.

![Who answers a voice command. Okay Nabu goes to Home Assistant's built-in intents first. If one matches, Home Assistant does it. If not, the request goes through the LiteLLM gateway to qwen3:8b on my GPU, and if that's down, to a hosted model. Hey Jarvis goes straight to the hosted model. Audio stays at home on every path.](/images/blog/local-voice-ai-home-assistant-gpu/who-answers.svg)

## What to expose to Assist

Every entity you expose goes into the model's prompt, and the model can act on any of them. Home Assistant exposes new devices by default, so most setups end up with hundreds in there: a slower model with more ways to get a command wrong.

Start from what you want to do by voice, not from the list. Play music? Run the lights? Set the thermostat? Start a bedtime routine? Write those down, expose the entities they need, and prune everything else. Expose only what you'd want someone to control by voice. The list lives under Settings → Voice assistants → Expose, and a good test for each entry is whether you'd ever say it out loud.

![The Expose tab in Home Assistant: a list of devices such as AC, Bed Light and Carbon dioxide, each with a remove button](/images/blog/local-voice-ai-home-assistant-gpu/home-assistant-expose-tab.webp)

_The Expose tab, on a fresh test install full of demo devices. It had already exposed 48 of them before I touched anything._

For me that's lights, climate, music and a few routines. What I keep exposed:

- Lights, by room or fixture. Not every bulb inside a fixture that's already there.
- Thermostats, fans, blinds and the media players I actually talk to.
- The scenes and scripts I ask for by name, like "movie time" or "good night".

![A dark living room with a green lamp and blue and purple light behind the TV](/images/blog/local-voice-ai-home-assistant-gpu/living-room-lights-2021.webp)

_My living room lights in January 2021._

What I took out:

- Duplicates: a Home Assistant group and the Hue room it copies, a speaker that shows up twice through two integrations, helper entities I made for a dashboard.
- Settings nobody says out loud: speaker bass, sensor sensitivity, battery levels.
- Anything I'd hate to have switched off by a misheard word: the plug for my PC, the washer, a camera's privacy switch.

Then give each exposed entity an area and an alias for what you actually call it ("the big lamp"), so the built-in intents catch it before the LLM has to guess. Locks and other security devices aren't exposed automatically; think hard before adding them. And look at the Expose tab after you add a device, or turn off "Expose new entities" so nothing joins the list on its own.

A model asked to "turn off the office" once cut power to my server rack.

![Disaster Girl meme: a house burns behind a smiling girl. Top: "Turn off the office." Bottom: the LLM, after it also cut power to the server rack](/images/blog/local-voice-ai-home-assistant-gpu/meme-disaster-girl-server-rack.webp)

## The system prompt

My system prompt starts like this:

```
You are Joe's smart home voice assistant. Be brief - respond
in one sentence when possible. Confirm actions directly without
explaining how you did them. Be friendly and natural, like a
helpful housemate.
```

One sentence. Without that line, models pad every answer. Before I added it, qwen3 confirmed a light switch with "Sure! I've turned on the lights for you in the living room! Let me know if there's anything else I can help with today!" when "Lights on" was the correct answer. Two words, Qwen. Two words.

![A paper-collage animation on a cobalt field: a typed paper strip with the model's whole reply, Sure! I've turned on the lights for you in the living room! Let me know if there's anything else I can help with today!, gets snipped by tailor's shears and falls apart into scraps along the bottom, then a pink slip reading Lights on lands in the middle under the words Two words](/images/blog/local-voice-ai-home-assistant-gpu/two-words-qwen.svg)

## Gotchas

### Keep the model loaded

Ollama unloads a model after five idle minutes, and reloading took me 10 seconds to almost 2 minutes. Set `keep_alive: -1` on the voice model, and have every app that uses it send the same `keep_alive` and context size, or Ollama reloads it anyway.

### Context size

Empty answers, or raw JSON read out loud, mean the prompt didn't fit. Search the Ollama log for `truncating input prompt`, then raise the context size or expose less.

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/local-voice-ai-home-assistant-gpu/ollama-truncating-input-prompt-poster.webp" width="1280" height="440" src="/images/blog/local-voice-ai-home-assistant-gpu/ollama-truncating-input-prompt.mp4" aria-label="A terminal recording. With a 2,048-token context the model says the first of 400 devices is Device 291, and the Ollama log says truncating input prompt. With 16,384 it correctly says Room 1"></video>
<figcaption>The same question twice, on a test copy of Ollama. The small context cut off the start of the list, so the model got the first device wrong. The wait before the second answer is trimmed.</figcaption>
</figure>

### Whisper hears words in silence

Whisper turned a second of silence into "Good night." and ran my bedtime routine at 2:37 in the afternoon. Turn on faster-whisper's `--vad-filter`, and only let routines that shut the house down run at night.

### Scripts with a delay

The model waits for any script it runs to finish, so a script with a one-hour delay blocked my assistant for an hour. Start the slow part as a second script with `script.turn_on`, which returns right away.

## Is it worth it?

If you already have the hardware, yes. No audio leaves my house, and voice runs on GPUs that were already there for other things.

<figure>
<video controls playsinline muted loop data-autoplay-in-view preload="none" data-poster="/images/blog/local-voice-ai-home-assistant-gpu/okay-nabu-great-room-off-poster.webp" width="720" height="1280" src="/images/blog/local-voice-ai-home-assistant-gpu/okay-nabu-great-room-off.mp4" aria-label="I tell the Voice Preview Edition speaker on my shelf to turn off the great room. Its ring lights up, it says the great room is now off, and the ceiling light goes out">
  <track kind="captions" srclang="en" label="English" src="/images/blog/local-voice-ai-home-assistant-gpu/okay-nabu-great-room-off.vtt" />
</video>
<figcaption>Me turning off the great room, February 2026. Turn the sound on to hear it answer.</figcaption>
</figure>

Setup takes an afternoon. Writing a system prompt that makes the assistant useful takes weeks. Explaining why "turn off the office" is now a forbidden phrase takes approximately one incident.

I use it every day.

## What I'd do next

The latest upgrade is that the voice model now has its own space on the GPU and stays loaded all the time. It didn't start that way: for months Ollama unloaded it after five quiet minutes, and the first question of the day waited for it.

If money were no object, I'd add more GPUs with more memory and run bigger models that are faster, more accurate and can hold more context. I'm not a millionaire, so I run what I have, and that's fine. An 8B model on a 16GB card runs my house, and the next bake-off might turn up a smaller model that does it better.

## FAQ

**My Ollama model understands the command but nothing happens in HA - why?**

Almost always a tool calling failure. The model replied but didn't output a valid tool call, so HA had nothing to run. Check the logs under Settings → System → Logs and filter for `ollama` to see what the model returned. If it's a sentence instead of a tool call, try a model that handles tool calls better (qwen3:8b with thinking off) or send that kind of command to a hosted model.

**Which Ollama models support tool calling reliably for HA?**

In April, none of the small ones did for me. llama3.2:3b and llama3.1:8b support tool calling but fail inconsistently, especially on multi-step commands. Since July I've used qwen3:8b with thinking off, and it has picked the right tool every time in my tests. If you can't run an 8B model, Claude through HA's [Anthropic integration](https://www.home-assistant.io/integrations/anthropic/) is still the most reliable option.

**How much VRAM do I need?**

None, if you skip the LLM: Speech-to-Phrase and the built-in intents run on a Raspberry Pi. For an LLM, qwen3:8b takes about 7.6GB on my card at a 32k context, so plan around that plus room for Whisper if it shares the card. I haven't tested anything bigger.

**Why does my local voice assistant take 30 seconds or more to answer, but only sometimes?**

The model is loading from scratch. Ollama unloads a model after five minutes idle, and voice use is sparse, so most questions hit a cold model. Pin the voice model with `keep_alive: -1`, and make every app that uses it send the same `keep_alive` and `num_ctx`, or each mismatch reloads it.

**Why does Ollama answer with nothing, or read out raw JSON?**

Usually the prompt didn't fit. Home Assistant's prompt with all your entities and tools can pass 16,000 tokens, and Ollama truncates anything over its context size. Look for `truncating input prompt` in the Ollama log, then raise the context or expose fewer entities.

**Why does the second command in a conversation fail when the first works?**

The model is piling up conversation history and getting confused or running out of context. Drop `max_history` to 3-5 messages in the Ollama integration settings. Each voice command stands on its own.

**Can I use this without a Home Assistant Voice PE?**

Yes. Any microphone on a device running the HA Assist app works, including the phone app, a browser tab, or a satellite you [build with an ESP32](/blog/esp32-ai-desk-gadget/). The pipeline runs on the server whatever captured the audio.

**Do I still need an internet connection for any of this?**

With all three pieces running locally, no. Home Assistant can run fully offline. The exception is a hosted fallback, which needs the internet by definition. If you want no internet dependency at all, skip the second wake word and the gateway's hosted fallback.

---

_Starting from scratch? The [beginner guide to local voice](/blog/how-to-get-started-with-local-voice-home-assistant/) covers hardware and setup, and the [homelab getting started guide](/blog/how-to-get-started-building-a-homelab-server/) covers the server side._
