---
title: 'Meta wants $299 for an AI gadget. I built one for $40 and picked whose agent hears me'
seoTitle: 'ESP32 AI Desk Gadget for $40: Muse or Hermes'
shareTitle: 'Meta wants $299 for an AI gadget. I built one for $40 and picked the agent'
date: 2026-12-15T15:42:03Z
slug: 'esp32-ai-desk-gadget'
description: "Build a $40 ESP32 AI desk gadget that runs Meta's Muse or your own self-hosted Hermes agent, one at a time. Why I pick the agent, and how to build one."
categories: ['Homelab', 'AI']
tags:
  ['ESP32', 'Hermes Agent', 'Meta Muse', 'self-hosted', 'Home Assistant', 'AI agents', 'hardware']
heroImage: "/images/blog/esp32-ai-desk-gadget/thumb-94857fa3.webp"
heroAlt: "A woman in a fur stole speaks through an ear trumpet into the ear of someone in a donkey mask, 1920"
tldr: "AI gadgets are the next wave of devices, and the box is the least interesting part: what matters is whose agent is on the other end of the microphone. A $40 Waveshare ESP32 board runs either Meta's Muse or my own Hermes agent, depending on the firmware I flash. I split my agents by trust: Muse gets my Meta data, Hermes on my homelab gets my house, Claude Code gets my work. Self-hosting costs more and is less polished, and I'm still not sure these gadgets beat a watch app. The post covers the build, the reskin prompts and running the voice on your own GPU."
faq:
  - question: 'Do I need Meta Muse to build an ESP32 AI desk gadget?'
    answer: "No. The Waveshare board runs Meta's Muse Gadget SDK firmware or the community Hermes Gadget firmware, which talks to a Hermes Agent server you run yourself. You flash whichever one you want over USB."
  - question: 'Is the Hermes Gadget plugin made by Nous Research?'
    answer: "No. Hermes Agent is Nous Research's open-source agent. Hermes Gadget is a separate community project under the MIT license that adds ESP32 voice devices to it."
  - question: 'Which board does the Hermes Gadget firmware run on?'
    answer: 'I used the Waveshare ESP32-S3-Touch-AMOLED-1.75C, a round 1.75 inch AMOLED board with two microphones and, on most kits, a speaker. Waveshare lists it at about $40; I paid about $50 for a kit with the case. Hermes Gadget marks that board as experimental, so check its hardware-validation notes for the current list.'
  - question: 'Can one board run both Muse and Hermes?'
    answer: 'Not at the same time. The board runs one firmware at a time: Muse firmware talks only to Meta, and Hermes Gadget firmware talks only to your Hermes server. To change agents, plug it into your computer and flash the other firmware over USB, which takes a few minutes.'
  - question: 'Does my voice leave the house with Hermes?'
    answer: 'Not if you point Hermes at your own speech-to-text and text-to-speech. Mine uses Whisper and Kokoro on a GPU at home. The text of the question still goes to whichever model Hermes calls, so use a local model too if you want everything at home.'
  - question: 'Is this a Meta Muse Charm alternative?'
    answer: "Partly. The Muse Charm is a $299 pocket-sized device with its own 5G that only talks to Meta's agent. This is a $40 desk gadget on Wi-Fi, and you pick the agent. If you want something to carry around, it isn't a replacement."
  - question: 'What is Hermes Agent?'
    answer: "Hermes Agent is Nous Research's open-source AI agent that you run on your own server. In this build it handles the voice, calls the models you pick and your MCP servers, and answers through the board."
  - question: 'How much does it cost to run?'
    answer: 'The board is a one-time $40. With Muse, Meta pays for the model. With Hermes you pay for whatever models your server calls, and that bill is why I cut back how often I use it.'
mastheadImage: "/images/blog/esp32-ai-desk-gadget/masthead-c9d675bd.webp"
---

Meta started selling the [Muse Charm](https://about.fb.com/news/2026/12/meet-muse-charm-the-on-the-go-device-made-just-for-your-muse/ 'cite: Meta, December 2026') in December 2026 for $299: a pocket-sized device you talk to Meta's AI through. Mine is a $40 board that looks like a Dragon Ball radar and answers from a server in my house, not Meta's.

<figure>
<video controls playsinline preload="none" data-poster="/images/blog/esp32-ai-desk-gadget/demo-poster.webp" width="720" height="1280" src="/images/blog/esp32-ai-desk-gadget/demo.mp4" aria-label="Me holding the round board with its green radar face, asking what lights are on in the house, and it answering that the office and upstairs lights are on">
  <track kind="captions" srclang="en" label="English" src="/images/blog/esp32-ai-desk-gadget/demo.vtt" />
</video>
<figcaption>The demo I posted on Instagram. Sound on.</figcaption>
</figure>

My ESP32 AI desk gadget is a [Waveshare ESP32-S3-Touch-AMOLED-1.75C](https://www.waveshare.com/esp32-s3-touch-amoled-1.75c.htm), a round ESP32 board with a touch screen and two microphones. Flash Meta's open-source [Muse Gadget SDK](https://github.com/facebookincubator/muse-gadget-sdk) onto it (Muse is the AI agent in Meta's apps) and it's a Muse gadget. Flash the community [Hermes Gadget](https://github.com/Adolanium/hermes-gadget-sdk) firmware and it talks to [Hermes Agent](https://github.com/NousResearch/hermes-agent), the open-source agent from Nous Research, running on my homelab with models I pick, my MCP servers and [Home Assistant](/blog/how-to-get-started-with-home-assistant/).

I think the box is the least interesting part of an AI gadget. What matters is whose agent is on the other end of the microphone, and with open firmware, you get to pick. I picked my own for my house.

## Everyone is building an AI gadget

Meta has the Charm, a pocket-sized device with a screen and its own 5G. OpenAI bought Jony Ive's hardware company and has been [promising a device of its own](https://www.axios.com/2026/01/19/openai-device-2026-lehane-jony-ive 'cite: Axios, January 2026'), reportedly a screenless thing that goes everywhere with you.

I think this is the next wave of devices, and I also think nobody knows what they're for yet, including the companies selling them. It's still early, and that's why I wanted to play with one instead of reading about them.

I love messing around with hardware projects, and I have to admit the Muse gadget is super cute. I wanted to work AI agents into my life a little better without spending hundreds of dollars, and since the Muse Gadget SDK is open source, I wanted to see how far I could push it. I already wrote up [the stock Muse build](/blog/muse-gadget-sdk-personal-ai-agent/).

## A $40 board, and you pick the agent

Waveshare lists the [1.75C](https://www.waveshare.com/esp32-s3-touch-amoled-1.75c.htm) at about $40. I paid about $50 for a kit with the case, and you could 3D print one instead. Check that yours comes with a speaker; some listings only have the pads for one. It's not the same product as the Charm, which comes with [a year of 5G](https://www.mobileworldlive.com/devices/meta-prices-muse-charm-at-299-with-a-year-of-5g 'cite: Mobile World Live, December 2026'), while mine sits on my Wi-Fi. For something that lives on my desk, I don't miss it.

The firmware decides who you're talking to. Muse firmware sends your voice to Meta's cloud, and Meta's agent answers. Hermes Gadget firmware sends it to the Hermes server on my homelab, which turns the speech into text on my own GPU, answers with the model I pick and my MCP servers, and sends the reply back as audio.

![One board, two brains: the same ESP32 board runs either Muse firmware, which sends my voice to Meta's Muse agent in Meta's cloud, or Hermes Gadget firmware, which sends it to the Hermes Agent on my homelab. Hermes turns speech into text and back with Whisper and Kokoro on my GPU through Home Assistant, and answers with my MCP servers. I flash one or the other over USB.](/images/blog/esp32-ai-desk-gadget/two-brains.svg)

Same board, two brains, but only one at a time: whichever firmware is on it is the agent you get. I've flashed it back and forth a couple of times since I built it, and it's a USB cable and a few minutes each way. Mine runs Hermes day to day, and I use Muse through the Meta AI app on my phone. The Charm only talks to Meta's agent.

## I don't give one company my whole life

Here's how I use agents right now. Each one gets a scope, and they stay in their lanes:

- **Meta Muse**, in the Meta AI app on my phone, gets my Meta data and not much else: Facebook Marketplace listings, some light email, and analytics on my Instagram and Threads posts. I've been posting more on both, so the analytics have been useful. Nothing too crazy.
- **Hermes**, on my homelab, gets my home: the smart home and server health, with permissions I set myself.
- **Claude Code** gets my day-to-day work. It understands my work context and has access to my work connections and data.

It's been nice having different agents that specialize in different things, with different scopes at different levels. What keeps it split is trust. I still don't know how comfortable I am giving all of my personal data to one tech company. So I've been splitting it up, and keeping my most personal data with the agents I host myself. It's the same reason I [rebuilt my smart home to stay private](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/).

![We Are Not the Same meme: Meta's agent gets my Marketplace listings on the gravestone, my homelab agent gets my house on the dirt, and a smirking guy saying we are not the same](/images/blog/esp32-ai-desk-gadget/meme-we-are-not-the-same.webp)

That's also the downside of the split. I don't trust Meta with my data, so I don't give Muse the information that would make it useful in my life, which sucks.

## How I pick the agent

I didn't plan this split. It grouped itself. Each agent ended up doing what its parent company is best at: Meta knows Meta's apps, Claude knows my work because that's where I do my work, and my own server knows my house. What I did on purpose was notice which agent I was reaching for to do which kind of work, and then decide how much I trust each agent and each service behind it.

So when something new comes up, I ask two things. Which agent already has the context for it? And how much would I mind if that company had this data? The answers to the first question are usually obvious. The second one is personal.

I know where I stand on it, but everyone's comfort is different, and people have strong opinions about this. Pick your own level of trust for each agent and adjust from there.

## What I use it for

Mostly my smart home. I ask it to turn lights off, set the thermostat, or tell me what lights are on. "What lights are on in the house right now?" is faster than finding my phone, unlocking it and opening the app, and I get status alerts about things in the house without looking at a screen. It's best when I'm working on an art project and don't want my phone around at all.

The other job is my homelab. I ask it whether anything is down, and when something is wrong, I hand it the job. If a movie on Plex acts up while I'm watching it, I ask the radar to go figure out what's going on, and Hermes digs through the server.

## What self-hosting costs

Muse is better at being a product. The firmware experience was much better on Meta's side, it works out of the box, and Meta pays for the model. Hermes is a lot less polished, and I pay for every call.

That second part adds up. I've cut back on Hermes lately because it got expensive to run: every question is model calls on my bill. I still use it every day for the smart home and homelab health.

![Mother Ignoring Kid Drowning meme: me playing with the happy kid labeled a new radar face while my model bill sinks in the pool](/images/blog/esp32-ai-desk-gadget/meme-mother-ignoring-kid.webp)

Both are fine, though. If you trust Meta, Muse on this board is the easy path. If you don't, Hermes gets you the same little device with your own models behind it, and you pay for that in money and setup.

## Custom faces

The part I enjoy most is that I can make it look like mine. A friend said the round board looked like the Dragon Radar from Dragon Ball, and I couldn't get it out of my head, so I made it one. (Shout out to Jake. You were totally right.)

<figure>
<video playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/esp32-ai-desk-gadget/radar-thinking-poster.webp" width="720" height="720" src="/images/blog/esp32-ai-desk-gadget/radar-thinking.mp4" aria-label="The radar face on the board in my hand while Hermes thinks: orange blips glow and drift over a green grid with the word Thinking"></video>
<figcaption>The radar while Hermes thinks.</figcaption>
</figure>

The radar changes with what the agent is doing. Blips drift while it waits, ripples follow your voice, a ping ring sweeps while it thinks, and a flare fires when the answer lands. My first try was a scouter, the HUD Vegeta wears over one eye, which is the wrong gadget.

![Two radar screens from the firmware's desktop preview: the idle screen saying "Hi, I'm Hermes" and a big 09:41 clock](/images/blog/esp32-ai-desk-gadget/radar-screens.webp)

The other face I kept is a white pixel cat on black, from the [Pet Cats Pack](https://luizmelo.itch.io/pet-cat-pack) by LuizMelo, released as CC0. It walks around while it waits and sits up when it's listening.

<figure>
<video playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/esp32-ai-desk-gadget/cat-listening-poster.webp" width="720" height="720" src="/images/blog/esp32-ai-desk-gadget/cat-listening.mp4" aria-label="The white pixel cat face on the board in my hand, listening, with a green ring and the words Lift your finger to send"></video>
<figcaption>The cat, listening.</figcaption>
</figure>

Before I landed on the cat, I had an agent draw a bunch of mascots: two mice, Tux the penguin, a black cat called Inky, a halftone cat and a cat made of shapes, each with a talking version.

![A grid of mascot faces I tried and dropped: Reel Mouse, 3-D Glasses Mouse, Tux, Inky, Halftone Cat and Shapes Cat, each idle and talking](/images/blog/esp32-ai-desk-gadget/mascot-concepts.webp)

Each one started as a prompt. The agent writes the drawing code, so a new face is cheap. Some ideas: a homelab health gauge that turns red when something's down, a focus timer, a pet that gets upset when an alert fires, or a ring with the day's weather and calendar. I'd treat it like a new box of Legos or a small art project. Give it cute little animations that fit your personality and see what sticks.

## How to build an ESP32 AI desk gadget

You need the board, a USB-C cable, and a [Hermes Agent](https://github.com/NousResearch/hermes-agent) server. The gadget side is the community [Hermes Gadget](https://github.com/Adolanium/hermes-gadget-sdk) plugin. It's MIT licensed, made by a different developer than Hermes, and it lists this board as experimental, so check its README for the current commands.

1. **Install the plugin** on your Hermes server and enable its gadget platform. The [plugin README](https://github.com/Adolanium/hermes-gadget-sdk/blob/main/plugin/README.md) has the steps.
2. **Flash the board** from the project's [browser installer](https://adolanium.github.io/hermes-gadget-sdk/installer.html) over USB. If it ran Muse before, clear the "Keep the board's settings" box so it starts clean.
3. **Connect it.** The first time it boots, the board opens its own setup Wi-Fi network. Join it and enter your Wi-Fi and your Hermes server's address.
4. **Pair it.** The screen shows a code. Run this on the server, check the code matches, and approve:

   ```bash
   hermes gadget pair
   ```

5. **Ask it something.** Hold the screen, talk, let go.

If you'd rather not do it by hand, a coding agent can do all of it except pairing. This is close to what I gave mine:

```text
I run Hermes Agent on my home server. Set up the Hermes Gadget plugin
(github.com/Adolanium/hermes-gadget-sdk) for a Waveshare
ESP32-S3-Touch-AMOLED-1.75C on my desk: install and enable the plugin,
flash the board, connect it to my Wi-Fi and my server, and stop when the
board shows a pairing code. Check each step works before the next one,
and tell me what you changed.
```

## Self-host the voice

Muse does speech in Meta's cloud. Hermes uses whatever speech-to-text and text-to-speech you give it, so the voice can run in your house too. Mine runs on the same GPU box as [my local voice assistant](/blog/local-voice-ai-home-assistant-gpu/): Whisper turns my voice into text and Kokoro reads the answer back, both through Home Assistant.

![How one spoken question travels: the board sends my voice to Hermes Agent on my homelab. Hermes sends the audio to Whisper on my GPU through Home Assistant and gets text back, asks the LLM what to do, runs the tool calls it picks against my MCP servers (Home Assistant for the house, Grafana for monitoring), then sends the answer to Kokoro on the GPU and plays the audio back on the board.](/images/blog/esp32-ai-desk-gadget/how-it-connects.svg)

1. **Run speech-to-text and text-to-speech at home.** I use Whisper and Kokoro on a GPU, added to Home Assistant. A CPU works too, just slower. The [voice post](/blog/local-voice-ai-home-assistant-gpu/) has my setup.
2. **Give Hermes a command for each.** Hermes can [call any program for speech](https://hermesagent.com/docs/user-guide/features/tts). Mine are two small Python scripts: one posts the recording to Home Assistant's speech-to-text API and prints the text, the other sends the reply to Home Assistant's text-to-speech and saves the audio file.
3. **Point Hermes at them** in its `config.yaml`:

   ```yaml
   stt:
     provider: ha
     providers:
       ha:
         type: command
         command: python3 /opt/voice/ha_stt.py {input_path} {language}
   tts:
     provider: ha
     providers:
       ha:
         type: command
         command: python3 /opt/voice/ha_tts.py {text_path} {output_path}
   ```

4. **Ask the gadget a question out loud.** Spoken questions get spoken answers. If you type to Hermes, it answers in text.

Or hand it to an agent:

```text
My Hermes Agent server should use my own speech services for voice. Home
Assistant runs Whisper for speech-to-text and Kokoro for text-to-speech.
Write two small command providers for Hermes (stt.providers and
tts.providers, type: command) that call Home Assistant's APIs, add them to
config.yaml, and test a voice round trip from the gadget.
```

Now the recording of my voice goes from the board to my server to my GPU and back, and never leaves the house. The text of my question still goes to whichever model Hermes uses, so pick a local model too if you want the whole thing at home.

## Reskin it with a prompt

The [Muse post](/blog/muse-gadget-sdk-personal-ai-agent/#let-a-coding-agent-do-the-work) has the primer I give an agent about this board. The Hermes Gadget firmware also builds on your laptop with a desktop preview, so the agent can show you every screen before anything touches the board. This is close to the prompt I used for the radar:

```text
Add a new face called "radar" to the Hermes Gadget firmware, selectable from
the settings menu. Make the whole round panel look like the Dragon Radar from
Dragon Ball: green glass, a white grid, a silver bezel, orange glowing blips.

Each state should look different:
- Ready: blips drift slowly and wrap at the edge
- Listening: ripples leave the center with the mic level; blips dim
- Thinking: a ping ring sweeps around
- Answer: a short "found it" flare, then the reply text

Keep the existing layout and text positions. Text goes on dark plates so it
stays readable on the green. Render every state in the desktop preview and
show me the PNGs before you build for the board. Keep the animation smooth
on the ESP32; measure the frame rate and tell me.
```

Swap in whatever you want. The same prompt shape works for any face.

My fork with the radar and the cat is on GitHub: [JoeKarlsson/hermes-gadget-faces](https://github.com/JoeKarlsson/hermes-gadget-faces). Copy the faces, or hand the repo to your own agent as an example.

## It probably belongs on a watch

After a couple of weeks with it, I'm not convinced dedicated AI gadgets are a lasting thing, mine included. I'd rather talk to my phone or my Apple Watch and do everything I do on this board. I wish this worked with my wearables. Siri can't do this, and I don't see that changing soon. A man can dream.

On a watch, Apple picks the agent for me. Until then, I like picking it myself. You don't have to spend $300. You can build one for $40 and make it work exactly how you want.
