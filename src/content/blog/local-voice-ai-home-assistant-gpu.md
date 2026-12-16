---
title: 'I Built a Fully Local Voice Assistant for Home Assistant (With GPU, No Cloud Required)'
seoTitle: 'Best Local LLM for Home Assistant Voice'
shareTitle: 'I Built a Fully Local Voice Assistant for Home Assistant (GPU, No Cloud)'
date: 2026-04-13T10:51:02Z
slug: 'local-voice-ai-home-assistant-gpu'
updatedDate: 2026-12-16
description: 'The local LLM that works for Home Assistant voice: qwen3:8b on Ollama, right on every request with 171 tools loaded. Plus faster-whisper, Piper and VRAM per GPU'
categories: ['Homelab']
heroImage: '/images/blog/local-voice-ai-home-assistant-gpu/thumb-fba7a247.webp'
heroAlt: 'A woman speaking into a WNYC radio microphone'
tldr: 'I replaced all cloud AI in Home Assistant''s voice pipeline with a local stack: GPU faster-whisper for speech-to-text, Ollama as the conversation agent (llama3.2:3b at first, qwen3:8b since summer 2026) and Piper, now Kokoro, for the voice. No audio leaves my network. The path there included a qwen3 experiment that narrated its own thought process for five minutes, a system prompt forbidding voice commands from killing my server rack, and, since April, a Whisper that heard "good night" in silence and shut my house down at 2:37 in the afternoon.'
corrections:
  - date: 2026-11-12
    note: 'I said zero audio leaves my network. None does unless the cloud fallback kicks in, which the post itself describes.'
  - date: 2026-11-12
    note: '"Lights on" is two words, not three. Voice and subtitle generation share both GPUs, not one.'
marginNotes:
  - type: 'term'
    at: 'in int8'
    text: "the model's weights stored as 8-bit integers instead of 16-bit numbers. About half the memory for a small accuracy cost. Mine holds about 1.2GB of VRAM."
    term: 'int8'
  - type: 'exhibit'
    at: "Here's a rough VRAM floor guide"
    text: 'Measured on my 8GB Quadro in December: Whisper large-v3-turbo takes 1.2GB, Kokoro and Piper 1.5GB together, and Frigate with four cameras 1.8GB, leaving about 3.5GB free.'
  - type: 'update'
    at: 'Eventually I switched to llama3.2:3b'
    text: "It's qwen3:8b with thinking off now: about 1.3 seconds per call, and it got every request right with all 171 tool definitions loaded."
    date: 'Jul 2026'
  - type: 'see'
    at: 'All of them, by default'
    text: 'I had exposed 644. Cutting that to the 101 worth controlling by voice took one office-lights question from 121 seconds to 3.'
    post: 'proxmox-gpu-passthrough-multi-service'
  - type: 'exhibit'
    at: 'just a convenient pre-built satellite'
    text: 'There are four of these in my house now, at about $69 each.'
    image: '/images/blog/homelab-gift-ideas-2026/ha-voice-pe.webp'
    alt: 'The Home Assistant Voice Preview Edition, a small square gray speaker with a glowing LED ring on top'
heroVideo: '/images/blog/local-voice-ai-home-assistant-gpu/archival-d204d8ef.mp4'
mastheadImage: '/images/blog/local-voice-ai-home-assistant-gpu/archival-d204d8ef.webp'
---

**Updated December 2026:** Most of this post is the original April story. What runs today: the conversation agent is qwen3:8b with thinking turned off in the request, which avoids the think-mode disaster below. In a July test with Home Assistant's real prompt and all 171 tool definitions, it took about 1.3 seconds per call and got every request right. Whisper is large-v3-turbo in int8 now, which still transcribes a command in under half a second. The voice comes from Kokoro on the GPU now. And I finally wired up the two wake words I said I hadn't gotten to. The new lessons, including the afternoon Whisper heard "good night" in room noise and shut my house down, are in [What Eight Months of Daily Use Taught Me](#what-eight-months-of-daily-use-taught-me).

---

I started this because of Amazon. Specifically, the moment I actually read what Amazon's voice data policies let them do - and realized I had no real way to opt out. Every command to Alexa - lights, calendar, weather, whatever - was going to their servers, processed there, retained under terms I couldn't meaningfully negotiate. I'd been fine with that tradeoff for years without thinking hard about it. Then Amazon [removed the "Do Not Send Voice Recordings" option entirely](https://www.malwarebytes.com/blog/news/2025/03/amazon-disables-option-to-store-echo-voice-recordings-on-your-device 'cite: Arntz, Malwarebytes, March 2025'), effective March 28, 2025. That was the end of it for me.

![A black open-frame server rack under a sloped insulated attic roof, with network switches and a four-bay NAS at the top, two rack servers in the middle and two UPS units at the bottom.](/images/blog/local-voice-ai-home-assistant-gpu/the-attic-rack-with-both-r730s.webp 'margin: The attic rack with both R730s, March 2026.')

The timing was good. I already had a GPU server sitting in my attic. Two of them, actually - [dual R730s with NVIDIA cards](/blog/homelab-two-years-later/) I'd built out for Plex transcoding and local AI workloads. It felt absurd to have that compute available and still be shipping my living room conversations to Amazon. So I went all-in on local AI for voice and decided to see what was actually possible in 2025.

This is the technical follow-up to [that initial experiment](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/) - the early chaos, the 50% wake word success rate, my partner learning to say "Okay Nabu" with diminishing patience. This post is the year-later accounting: what the pipeline looks like, what failed spectacularly, and what I run today. It's still a work in progress with plenty of room to improve, but it's been one of the more fun projects I've taken on in the homelab.

![Bilbo "Why Shouldn't I Keep It" meme: top panel, Amazon, holding every voice command I've ever said. Bottom panel, Bilbo clutching it: after all, why shouldn't I keep it?](/images/blog/local-voice-ai-home-assistant-gpu/meme-bilbo-keep-voice-recordings.webp)

If you're brand new to Home Assistant, [start here first](/blog/how-to-get-started-with-home-assistant/).

## What I Was Actually Optimizing For

Before getting into the setup, my goals - because yours are probably different, and this whole thing is about trade-offs.

My priorities, in order: **speed first, good enough reasoning second, accuracy third.** I wanted a voice assistant that responds fast enough to not feel broken. Sub-3 seconds from wake word to spoken reply. Everything else is secondary to that. I was willing to accept worse recognition accuracy and a less capable LLM if it meant the round-trip stayed snappy.

The other constraint: I'm not going to add dedicated hardware just for voice. I already have GPU servers running Plex, Frigate, Immich, and subtitle generation. Voice AI had to share those resources or it wasn't happening. That pushed me toward smaller, faster models over larger, more capable ones.

The gap left by a small fast model: I filled it with [HA's native voice intents](https://www.home-assistant.io/voice_control/builtin_sentences/) for device control, and kept the LLM for the cases where I need reasoning. That combination fits my use case well. If you want richer natural language for complex queries and you have hardware to spare, you'd make different choices - run a 13B model, accept the latency, and get better results.

## The Three-Component Stack

There is no single "local voice assistant" you install. You wire together three separate pieces, each doing one job.

**Speech-to-Text**: [faster-whisper](https://github.com/SYSTRAN/faster-whisper) - a CTranslate2 reimplementation of OpenAI's Whisper that runs substantially faster on the same hardware, especially with CUDA. This listens to your voice and produces text. Worth knowing: HA also has [Speech-to-Phrase](https://www.home-assistant.io/integrations/stt/), a newer close-ended STT model that runs on a Raspberry Pi 4 and responds nearly instantly. If you don't have a GPU and want low latency, it's worth considering - the tradeoff is that it only recognizes a predefined set of phrases rather than open-ended speech.

**Text-to-Speech**: [Piper](https://github.com/rhasspy/piper) - completely offline, runs on a potato if needed, and sounds like an actual person if you pick the right voice model. The `en_US-libritts-high` voice sounds good enough that my guests have asked if I got a new Alexa. I also pointed [a $40 ESP32 gadget at this same Piper voice](/blog/muse-gadget-sdk-personal-ai-agent/). Since November my house speaks with [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), an 82M-parameter TTS model I run on the GPU behind the same Wyoming protocol, because it starts talking much faster.

**Conversation Agent**: [Ollama](https://ollama.com/) - local LLM inference. This is the actual intelligence layer. It takes the transcribed text, figures out what you wanted, and returns a response or triggers HA actions.

Everything connects to Home Assistant through the [Wyoming protocol](https://www.home-assistant.io/integrations/wyoming/) - HA's open standard for wiring voice components together over TCP. Each component can run on a different machine. Mine do.

Here's the actual data path:

![The voice pipeline: the Voice PE hears the wake word itself, the microphone audio goes to faster-whisper on a GPU (a Wyoming speech-to-text service on its own host) for speech to text, then through a LiteLLM gateway to qwen3:8b on Ollama on the GPU server for intent and a response, then to Kokoro on the GPU for text to speech, and out of the speaker.](/images/blog/local-voice-ai-home-assistant-gpu/voice-pipeline.svg)

## How It's Deployed (The Proxmox Side)

Each component runs as a separate service, and that's the decision everything else follows from. Speech-to-text and text-to-speech live in one container on the GPU host, Ollama lives in another on the other server, and HA talks to them over the local network: Wyoming for the voice pieces, Ollama's API for the model.

Here's how mine are set up on Proxmox:

**Wyoming Whisper** runs in a Proxmox container on one of my nodes, with GPU passthrough enabled. I run [wyoming-faster-whisper](https://github.com/rhasspy/wyoming-faster-whisper) directly rather than the HA add-on, because the add-on doesn't support GPU acceleration - and GPU is the whole point. The container exposes a Wyoming-compatible TCP port that HA discovers as an STT entity.

**Piper TTS** is exposed via Wyoming too, using [Wyoming Piper](https://github.com/rhasspy/wyoming-piper). In April I ran it on CPU, on whatever node had spare compute. Today Piper and Kokoro both sit next to Whisper on the GPU host, because the CPU version took 4 to 12 seconds per sentence.

**Ollama** runs directly on the GPU node with GPU passthrough, serving its standard API. The [HA Ollama integration](https://www.home-assistant.io/integrations/ollama/) connects to it over the local network. Since October, Home Assistant reaches the model through a [LiteLLM](https://docs.litellm.ai/) gateway, so if the GPU box is down the same request falls back to a hosted model without me touching anything.

**Home Assistant** itself runs as a VM in Proxmox (HAOS). It discovers the Wyoming services automatically once you add them under Settings → Devices & Services → Add Integration → Wyoming Protocol.

If you don't have Proxmox or want the simpler path: HA has official add-ons for both Whisper and Piper that run inside the Home Assistant OS environment. The add-ons are easier to set up and fine for CPU inference. The tradeoff is that GPU passthrough to HA add-ons is awkward - if GPU acceleration matters to you, running these as standalone services on a dedicated node is cleaner.

## The Hardware

My [homelab](/blog/homelab-two-years-later/) runs two Dell R730 servers with NVIDIA GPUs - the bigger one has an RTX A4000 with 16GB of VRAM, which is where Ollama lives. Whisper, Piper and Kokoro run on the other one, on an 8GB Quadro RTX 4000. Each component runs on whatever machine makes sense for that workload.

The 16GB VRAM sounds like a lot, but it's shared. That GPU also handles Plex transcoding, Immich video transcoding, and Tdarr video encoding. VRAM gets contested, and I wrote up [how the VRAM gets divided between services](/blog/proxmox-gpu-passthrough-multi-service/). You need enough headroom that a Plex transcode doesn't leave too little VRAM for the voice model to load. If your GPU is dedicated or less loaded, you could run a larger model and get better results.

You don't need 16GB for this to work. Here's a rough VRAM floor guide:

| VRAM  | What's realistic                                                                |
| ----- | ------------------------------------------------------------------------------- |
| 4GB   | Whisper small model only. No LLM. Use Speech-to-Phrase + HA intents instead.    |
| 8GB   | llama3.2:3b + Whisper base/small. Works, limited headroom for other services.   |
| 16GB  | qwen3:8b at 32k context (about 7.6GB), with room left for Plex/Immich/etc.      |
| 24GB+ | Run a 13B model, get meaningfully better tool calling. Worth it if you have it. |

CPU-only is also an option - Whisper runs fine without a GPU - but transcription alone takes 3-5 seconds, which kills the latency budget I care about. GPU cuts that to under a second. If fast response time isn't your top priority, you can run this on more modest hardware and just accept the wait.

## The Pipeline Configuration

In Home Assistant, voice pipelines live at Settings → Voice Assistants. In April I had three: Home Assistant Cloud as the last resort, an "Ollama Local" pipeline on CPU Whisper, and the GPU pipeline as preferred. In December I run these:

1. **Gateway Voice** (preferred, "Okay Nabu") - GPU Whisper, qwen3:8b through the LiteLLM gateway, Kokoro.
2. **Cloud Voice** ("Hey Jarvis") - same Whisper and Kokoro, but the conversation goes to a hosted model.
3. **Local Voice** - straight to Ollama, no gateway. A spare for when I'm debugging the gateway.

The preferred pipeline looks like this:

```yaml
name: Gateway Voice
stt_engine: stt.faster_whisper_gpu
stt_language: en
tts_engine: tts.kokoro_gpu
tts_voice: af_heart
conversation_engine: conversation.local_fast # LiteLLM -> Ollama qwen3:8b
prefer_local_intents: true
```

`prefer_local_intents: true` is the most important setting most guides skip over. With it enabled, Home Assistant tries to handle commands with its built-in intent recognition first - before touching the LLM. "Turn on the lights" gets handled by HA directly, fast and reliably. The LLM only engages for things HA can't handle natively: questions, complex multi-step requests, anything that needs actual reasoning.

The LLM is slower and more expensive (computationally). You don't want it processing "turn off the bedroom lights" when HA can do that in 200ms on its own.

## Use Voice Intents, Not Automations

This is the thing I wish someone had told me upfront.

When I started, I built voice control the obvious way: conversation-trigger automations. HA lets you create automations that fire when the voice assistant hears specific phrases. I built dozens of them - one per command variation, one per room, one per device type. It works. Sort of.

The problem is that automations don't compose well with the LLM pipeline. They're pattern-matched strings, not intent-aware. "Turn off the living room lights" and "lights off in the living room" are different automations unless you list every variant explicitly. And they interact weirdly with `prefer_local_intents` - sometimes the LLM intercepts what should have been a local trigger, sometimes the automation fires when the LLM should have handled it.

The better approach: **Home Assistant's built-in voice intents**. These are native command patterns baked into HA itself - covering lights, switches, covers, climate, scenes, scripts, and more. They understand natural language variation natively. "Dim the bedroom lights to 40 percent" and "set bedroom brightness to 40" both work without any automation at all. They're fast, they don't involve the LLM, and they scale across every device without you writing anything.

Where I still use automations: custom things that HA's intent system doesn't cover, like my weather forecast command, calendar queries, and anything that needs to pull live HA sensor data and format a spoken response. For that, conversation-trigger automations are the right tool. But for device control? Use intents. The [HA voice intent docs](https://www.home-assistant.io/voice_control/builtin_sentences/) are worth reading before you build anything. (For the non-voice side of my setup, here are [my other Home Assistant automation ideas](/blog/best-home-assistant-automations/).)

> **The short version:** Intents for device control. Automations only for custom queries that need live sensor data. LLM as a last resort for everything else.

## The qwen3 Disaster

Before landing on llama3.2:3b, I spent a month trying to make [qwen3:4b](https://huggingface.co/Qwen/Qwen3-4B) work. Alibaba's model, 4 billion parameters, supports a "think mode" where the model reasons internally before responding.

Think mode is useful for coding and complex reasoning. For a voice assistant, it is a catastrophe.

You say "turn off the living room lights." The model starts thinking. Five minutes later - I am not exaggerating - Piper is still reading out the LLM's internal monologue. Something like: "Let me consider the implications of this request. The user wants to control lighting in the living room area. There are multiple light entities registered in the great_room area. I should consider..." My partner came in from the kitchen to see what was happening.

I disabled think mode. Still verbose. "Sure! I've turned on the lights for you in the living room! Let me know if there's anything else I can help with today!" when "Lights on" is the correct answer. Two words, Qwen. Two words.

![A paper-collage animation on a cobalt field: a typed paper strip with the model's whole reply, Sure! I've turned on the lights for you in the living room! Let me know if there's anything else I can help with today!, gets snipped by tailor's shears and falls apart into scraps along the bottom, then a pink slip reading Lights on lands in the middle under the words Two words](/images/blog/local-voice-ai-home-assistant-gpu/two-words-qwen.svg)

I rebuilt the system prompt. Dropped context from 8192 tokens to 2048. Cut max history from 20 messages to 5. Rewrote the prompt to enforce "under 10 words." It got better, but it wasn't fixed.

Eventually I switched to llama3.2:3b. It has no think mode to accidentally enable, it's faster, and it's naturally terse. The full round-trip from wake word to audio response is 2-3 seconds on GPU. That's the threshold where voice control actually feels like voice control.

The qwen3 optimization docs I wrote are still sitting in my notes as a cautionary artifact.

![Panik Kalm Panik meme: Panik, give the voice assistant a reasoning model. Kalm, it thinks before it answers. Panik, five minutes later it's still reading its thoughts out loud](/images/blog/local-voice-ai-home-assistant-gpu/meme-panik-kalm-panik-think-mode.webp)

## The Model Hunt (Tool Calling Is the Hard Part)

After the qwen3 experience I kept testing models, because the bigger problem was **tool calling**.

HA's LLM integration works by exposing your entities as callable tools. Turn off the lights? The model needs to output a structured function call - `light.turn_off` with the right entity ID - not a sentence describing what it would do. Local models are inconsistent at this. They'll sometimes produce the right call, sometimes output a markdown description of what they'd do instead of actually doing it, sometimes produce a call in subtly wrong format that HA can't parse. Same model, same command, different result depending on phrasing.

I went through the models that fit in 16GB of VRAM:

| Model          | Speed    | Tool Calling         | Verdict                                 |
| -------------- | -------- | -------------------- | --------------------------------------- |
| qwen3:4b       | Fast     | ~70% reliable        | Think-mode disaster. Dropped.           |
| llama3.2:3b    | Fast     | ~80% simple commands | What I ran until July. Fine for basics. |
| llama3.1:8b    | Moderate | Better than 3b       | Borderline voice latency. More capable. |
| mistral:7b     | Moderate | Similar to llama3.1  | Too verbose. Didn't stick.              |
| Claude (cloud) | Fast     | Near 100%            | Best results. Not local.                |
| qwen3:8b (Jul) | ~1.3s    | Every request right  | What I run now, with thinking off.      |

None of the local options I tried in April were great at tool calling. The best I'd seen was "reliable on simple single-device commands, inconsistent on anything more complex." Ask it to turn off one light: fine. Ask it to activate a scene while checking the calendar: you're rolling dice.

My working theory was that sub-13B models just don't have the instruction-following consistency this requires. And 13B+ models are too slow for real-time voice on my hardware - you'd be waiting 5-6 seconds for a response, which kills the whole point. If anyone has found a local model that handles HA tool calling reliably, I want to know.

That was April. In July, qwen3:8b with thinking turned off got every request right in my test with all 171 of my tool definitions loaded, at about 1.3 seconds a call. It fits in 16GB beside everything else, so the "sub-13B can't do this" theory didn't hold up. It's been the default ever since.

![Stop Trying to Make Fetch Happen meme: Regina George saying stop trying to make local tool calling happen](/images/blog/local-voice-ai-home-assistant-gpu/meme-stop-trying-fetch-tool-calling.webp)

## Claude as the Backup (Because Tool Calling Actually Works There)

So I added Claude.

Home Assistant has an [Anthropic integration](https://www.home-assistant.io/integrations/anthropic/) that lets you configure Claude as a conversation agent. I set it up, and when I needed reliable tool calling or anything complex, I switched to it from the HA voice assistant UI. The difference is not subtle. Claude follows HA's tool calling format correctly every time, handles multi-step commands without losing track, and doesn't hallucinate entity names. "Turn on the office lights, set the thermostat to 68, and tell me what's on my calendar tomorrow" - Claude does all three, correctly, in one shot.

The STT and TTS still ran locally. Faster-whisper processed the audio on my GPU and Piper spoke the response. The only part hitting an external server is the conversation layer. So my voice isn't going to Amazon, just the text of my command going to Anthropic. That's a tradeoff I'm okay with for the cases where I actually need it to work.

The Ollama system prompt I ran in April even had this in it:

```
If you cannot perform an action (like controlling a device), say so briefly
and suggest the user try asking again with "Hey Claude" or switch to the
Claude pipeline.
```

So the local model will tell you when it's out of its depth. Whether that's clever fallback design or just honesty about limitations depends on your mood when you hear it.

The backup has changed since then. HA supports [two wake words mapped to two separate pipelines](https://www.home-assistant.io/blog/2025/10/22/voice-chapter-11/), and all four of my Voice PEs use it: "Okay Nabu" goes to the local qwen3:8b pipeline, and "Hey Jarvis" goes to Cloud Voice, which sends the text to a hosted open-weight model through the same LiteLLM gateway. I don't switch pipelines in the UI anymore. Whisper and Kokoro still run at home either way, so audio never leaves the house.

## Voice Prompt Priming (A Partial Workaround)

Before leaning on Claude as the backup, I spent a while trying to make local models better at tool calling through the system prompt. The technique is **voice prompt priming** - explicitly telling the model what tools exist, when to use them, and what format to use.

The idea: instead of letting the model figure out it should call `light.turn_on`, you put it in the prompt:

```
When the user asks to control devices, ALWAYS use the provided tools.
Never describe what you would do - just call the tool directly.

If a tool call fails, say "I couldn't reach [device]" -
do NOT explain why or offer alternatives.
```

It helps at the margins. Commands that failed 30% of the time now fail maybe 10-15% of the time. The floor went up. But the ceiling is still low - the model still breaks on edge cases, still occasionally outputs a description of a tool call instead of making it. For lights and switches it's good enough. For anything you care about getting right every time, it isn't.

Where I'd landed by April: voice prompt priming bought me reliability on simple commands, Claude handled the complex ones, and local-only was fine if you stuck to basic device control and use HA's native intent recognition for everything it covers. That combination works. In April, a fully capable local LLM for voice tool calling didn't exist at the model sizes that fit my hardware. qwen3:8b changed that in July.

## The System Prompt That Protects My Server

You have to tell an LLM in your smart home what not to do.

The system prompt got this block after an incident:

```
CRITICAL SAFETY RULES - NEVER VIOLATE THESE:
- NEVER turn off, control, or interact with these entities:
  - switch.office_server_rack (server power - would cause data loss)
  - switch.office_computer_energy_switch
  - switch.basement_water_heater
  - switch.adguard_home_protection (network security)
- When asked to "turn off the office", ONLY control light.* entities, never switch.*
- If unsure whether a device is safe to control, DO NOT control it
```

What happened: "turn off the office." I meant the lights. The LLM, helpfully trying to fulfill the request completely, cut power to the server rack.

Home Assistant's LLM integrations expose your entities to the model. All of them, by default. A model trying to "turn off the office" sees light entities, switch entities, media player entities - and makes a choice. Without explicit rules, it makes whatever choice seems most complete.

Now: the server rack is protected by hard rules in the prompt. The model is told that "the office" means lights only. And if it's not sure, it should not act.

It happened again in November, and this time the LLM wasn't involved. I said "turn off the office lights." That phrase hit one of my own room automations, didn't find "office lights" in its list, and fell through to a catch-all that switched off everything in the office area, rack included. I turned it back on 13 seconds later and nothing rebooted. The prompt rules didn't help because the prompt never ran. The fix was making that catch-all lights-only, plus a check that warns me if any voice-triggered automation ever turns off a whole area again. If you write voice automations, read what the fallback branch does, not just which phrase it matches.

![Disaster Girl meme: a house burns behind a smiling girl. Top: "Turn off the office." Bottom: the LLM, after it also cut power to the server rack](/images/blog/local-voice-ai-home-assistant-gpu/meme-disaster-girl-server-rack.webp)

The rest of the system prompt:

```
You are Joe's smart home voice assistant. Be brief - respond
in one sentence when possible. Confirm actions directly without
explaining how you did them. Be friendly and natural, like a
helpful housemate.
```

One sentence. That constraint alone improved the day-to-day experience more than any model swap or hardware upgrade.

## What Works Well, What Doesn't

**Works reliably:**

Lights, switches, scenes - anything HA's built-in intent recognition handles natively. These never touch the LLM and are fast. "Turn on the bedroom lights" resolves in under a second.

Weather queries. I have a voice automation that pulls from HA's weather entity and responds with the forecast. The LLM isn't involved. Neither is any external API. Works every time.

Calendar queries. Same pattern. "What's on my schedule tomorrow?" gets pulled from HA's calendar integration, formatted, and read back.

The voice. I expected text-to-speech to be the weakest link, and it isn't, first with Piper and now with Kokoro.

**Works, but with caveats:**

Multi-step requests. "Turn off all the lights and lock the front door" works, but the LLM round-trip adds latency. This is where the 2-3 second response time becomes noticeable.

Questions where the model can answer from training data. General knowledge, quick calculations. But the model doesn't have real-time information - it doesn't know what the outdoor temperature is unless HA tells it. Anything that needs current context either needs a custom voice automation, or it fails gracefully.

**Doesn't work well:**

Noisy environments. Recognition accuracy is worse than Alexa was, full stop. GPU acceleration makes it less bad by reducing transcription time, but the underlying recognition quality is still below commercial cloud services. If you have loud fans, TV noise, or kids - expect more misses than you're used to.

Ambiguous commands with lots of entity candidates. "Dim the lights" in the great room, which has 11 separate Hue bulbs across three groups, is a gamble. The model will do something. It might not be the right something.

## The Fallback Chain

In April the chain was pipelines: if the GPU Whisper host went down, an "Ollama Local" pipeline on CPU Whisper took over, and if Ollama went down, Home Assistant Cloud did.

Today the fallback lives in the LiteLLM gateway. Home Assistant asks the gateway for its fast model. The gateway sends that to qwen3:8b on my GPU, and if Ollama doesn't answer, it sends the same request to a hosted model. Home Assistant never knows the difference. I deleted the unused CPU pipelines in December, so speech-to-text and the voice now depend on one GPU host.

This matters because the alternative is a voice assistant that fails without telling you. You say a command, nothing happens, you say it louder, still nothing, and you have no idea if the hardware is broken or you just weren't heard.

So I run a check that sends real speech through Whisper and has Piper and Kokoro speak a test sentence that Whisper transcribes back. If any of them stops answering, I get a notification before I find out the hard way by yelling at a speaker.

## What Eight Months of Daily Use Taught Me

The sections above got the assistant working. Most of what made it fast, and stopped it from doing dumb things, came from living with it after April. If you run a setup like this, these are what I'd check first.

### Keep the model loaded

Ollama unloads a model after five minutes of quiet by default. Voice use is sparse, so almost every question I asked was loading qwen3:8b from scratch: anywhere from 10 seconds to almost two minutes, long enough for a Voice PE to give up mid-answer.

The fix is `keep_alive: -1` on the voice model, so it stays in VRAM. Don't set `OLLAMA_KEEP_ALIVE=-1` for the whole server, though, or every model you ever load stays pinned and fills the card. Pin just the voice model per request. And make every client of that model send the same `keep_alive` and context size, because a request with a different `num_ctx` makes Ollama reload the model.

### Give it enough context for the whole prompt

Home Assistant's Assist prompt is big: every exposed entity plus every tool definition. Mine was about 20,000 tokens. With Ollama's context set to 16k, it cut the prompt down to about 8,000 tokens without an error anywhere I'd see it, and the answers came back empty or as raw tool-call JSON read aloud.

If your local model starts giving empty answers, search the Ollama log for `truncating input prompt`. I run 32k context now.

### Show the LLM less

Most of my prompt was custom intent scripts, including dozens of room-specific copies ("turn on the office lights," "turn on the kitchen lights") that local sentence matching already handles. Setting `platforms: [local_sentences_only]` on those hides them from the LLM while the phrases keep working. That and unexposing duplicate entities took the prompt from about 19,800 tokens to 12,800, and the first answer from about 10 seconds to about 6. Follow-ups that hit the prompt cache come back in under 2.5 seconds, and local intents skip the LLM entirely at about a tenth of a second.

### Whisper hears things in silence

On a November afternoon at 2:37, Whisper turned 1.8 seconds of sound in my office into " Good night." That matched my good-night routine, which shut the house down, office computer included.

Testing it later, I fed Whisper one second of pure silence and got back " Good night." again. Without a voice activity filter, Whisper fills silence with whatever sounds likely, and my initial prompt made "good night" likely. Turning on faster-whisper's `--vad-filter` fixed it: silence, room noise and brown noise all come back empty now, and real commands still transcribe.

I kept a second guard anyway, because real speech still gets misheard. The routines that shut the house down only run at night now. Ask for good night at 2 PM and it answers "It's daytime, so I didn't shut the house down."

### Let people finish talking

The Voice PE decides when you've stopped talking. Once it cut me off 0.86 seconds into "turn off the office lights" while music was playing. Whisper turned the fragment into "Sound of car horn," the LLM asked a follow-up question, the follow-up heard "Time to go outside," and the LLM ran my whole coming-home routine.

Each Voice PE has a "finished speaking detection" setting. I set all four to relaxed, and hid the big routines like coming home and leaving from the LLM so a misheard sentence can't start them.

### Scripts the LLM calls have to finish fast

When the LLM calls a script as a tool, it waits for the script to finish. My good-morning script had a one-hour delay in it, so "good morning" blocked the assistant for an hour. When the call finally returned, qwen3:8b called my good-night script nine times in a row and never replied, until Home Assistant hit its limit of 10 tool calls per turn. Motion lighting was off all day.

If a script has a long `delay` or `wait_for_trigger`, split the slow part into a second script and start it with `script.turn_on`, which returns right away.

### Upgrade Whisper and the voice if you have a GPU

The medium Whisper model heard "what lights" as "wood lights." large-v3-turbo in int8 fixed that and still transcribes in about 0.4 seconds, in 1.2GB of VRAM.

For the voice, the CPU Piper add-on inside Home Assistant took 4 to 12 seconds per sentence. Piper and Kokoro on the GPU start speaking in about 0.6 seconds. I picked Kokoro's `af_heart` voice, and every announcement in the house uses it now.

I also tried NVIDIA's Parakeet for speech-to-text. On my 8GB card it took twice as long as Whisper in the same test (1.2 seconds against 0.6), and the full-precision version ran out of memory, so it's gone.

### Try the new wake word check

Home Assistant 2026.12 added a Labs feature, Voice Support, that re-checks each wake word with a bigger model and decides on its own when you've stopped talking. It only works on Voice PEs running beta firmware, and only for the Okay Nabu, Hey Jarvis and Hey Mycroft wake words. I turned it on for all four of mine in early December.

## Is It Worth It?

If you have the homelab infrastructure already: yes. The privacy case is real - no audio leaves my network. When a request goes to a hosted model, only the text does. Voice AI is almost free on hardware you're already running. The same two GPUs also handle my [subtitle generation](/blog/building-a-gpu-accelerated-subtitle-generator/).

If you're building from scratch for voice specifically: run the numbers. You need a machine capable of running Ollama at reasonable speeds (realistically: something with a decent GPU). The RTX A4000 I use is overkill for voice - it's there for other reasons. An 8GB GPU can run llama3.2:3b while still handling other workloads, though VRAM management becomes trickier.

The part the tutorials don't cover: tuning. The initial setup - installing faster-whisper, Piper, Ollama, wiring them together in HA - takes an afternoon. Writing a system prompt that makes the assistant actually useful takes weeks. Teaching your family new wake words takes months. Explaining why "turn off the office" is now a forbidden phrase takes approximately one incident.

That's the gap between "it runs" and "we use it." For what it's worth, we use it every day.

Recognition accuracy has plenty of room to improve. In April I guessed I'd swap llama3.2:3b for something newer within six months; it took three. HA's voice intent coverage keeps expanding with every release. The whole space is moving fast enough that anything I write here will be partially out of date by the time you read it.

## FAQ

**My Ollama model understands the command but nothing happens in HA - why?**

Almost always a tool calling failure. The model produced a response but didn't output a valid function call, so HA had nothing to execute. Check the HA logs under Settings → System → Logs and filter for `ollama`. You'll see what the model returned. If it's a sentence instead of a tool call, the model needs more aggressive prompt priming or you need to switch to Claude for that command type.

**Which Ollama models actually support tool calling reliably for HA?**

In April, none of the small ones did. llama3.2:3b and llama3.1:8b support the tool calling spec but fail inconsistently in practice - especially on sequential or multi-entity commands. Since July I've used qwen3:8b with thinking off, and it has picked the right tool every time in my tests, including with all 171 of my Home Assistant tool definitions in the prompt. If you can't run an 8B model, Claude via HA's Anthropic integration is still the most reliable option.

**How much VRAM do I actually need?**

See the table in the Hardware section above. Rough answer: 8GB for a working but constrained setup, 16GB for comfortable multi-service sharing, 24GB+ if you want a 13B model with real tool calling capability.

**Whisper or Speech-to-Phrase - which should I use?**

If you have a GPU: faster-whisper with a medium or large model. Better recognition, handles open-ended speech. If you're on CPU or a Pi: Speech-to-Phrase. It only recognizes predefined phrases but responds nearly instantly and doesn't need GPU inference. For most home control use cases, the predefined phrases cover what you actually say.

**Why does the second command in a conversation fail when the first works?**

Context window issue. The model is accumulating conversation history and getting confused or hitting its context limit. Drop `max_history` to 3-5 messages in the Ollama integration settings. Voice assistants don't need long memory - each command is effectively a fresh interaction.

**Why does my local voice assistant take 30 seconds or more to answer, but only sometimes?**

The model is loading from scratch. Ollama unloads a model after five minutes idle, and voice use is sparse, so most questions hit a cold model. Pin the voice model with `keep_alive: -1`, and make every client of that model send the same `keep_alive` and `num_ctx`, or each mismatch reloads it.

**Why does Ollama answer with nothing, or read out raw JSON?**

Usually the prompt didn't fit. Home Assistant's Assist prompt with all your entities and tools can pass 16,000 tokens, and Ollama truncates anything over its context size. Look for `truncating input prompt` in the Ollama log, then raise the context or expose fewer entities to the LLM.

**Can I use this without a Home Assistant Voice PE hardware device?**

Yes. Any microphone connected to a device running the HA Assist app works - including the iOS/Android app, a browser tab, or a dedicated satellite device you [build with an ESP32](/blog/esp32-ai-desk-gadget/). The Voice PE is just a convenient pre-built satellite. The pipeline runs server-side regardless of what device captured the audio.

**How do I run faster-whisper on GPU instead of CPU in Docker?**

You need NVIDIA Container Toolkit installed on the host, and pass `--gpus all` (or `--gpus device=0` for a specific card) to the Docker run command. The faster-whisper container also needs the correct CUDA version to match your driver. Check `nvidia-smi` on the host to confirm your driver version, then match the CUDA tag in the container image accordingly.

**Do I still need an internet connection for any of this?**

With all three components running locally, no. HA itself can run fully offline. The exception is any hosted fallback, like HA Cloud or a hosted model behind a gateway, which needs the internet by definition. If you want zero internet dependency, drop the hosted pipeline and run local-only across all three.

---

_If you're setting up the hardware foundation, the [homelab getting started guide](/blog/how-to-get-started-building-a-homelab-server/) covers what you need before any of this makes sense._
