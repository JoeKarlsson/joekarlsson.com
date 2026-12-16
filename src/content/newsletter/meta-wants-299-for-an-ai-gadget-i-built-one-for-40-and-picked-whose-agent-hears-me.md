---
title: 'Meta Wants $299 for an AI Gadget. I Built One for $40 and Picked Whose Agent Hears Me'
date: 2026-12-16T10:05:38Z
slug: 'meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me'
description: "I mostly talk to it about my house, and it answers from my own server instead of Meta's, because I don't trust Meta with my data."
recapOf: 'esp32-ai-desk-gadget'
seoTitle: 'ESP32 AI Desk Gadget for $40: Muse or Hermes'
shareTitle: 'Meta wants $299 for an AI gadget. I built one for $40 and picked the agent'
cardPhoto: '/images/newsletter/meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me/card-photo.webp'
cardPhotoAlt: 'a hand holding the round ESP32 board, its screen a green Dragon Radar grid with glowing orange blips'
heroImage: '/images/newsletter/meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me/card-bb0e2a5a.webp'
heroAlt: 'Works on My Machine card for Meta Wants $299 for an AI Gadget. I Built One for $40 and Picked Whose Agent Hears Me, with a hand holding the round ESP32 board, its screen a green Dragon Radar grid with glowing orange blips framed in a pink crayon box'
---

Meta started selling the [Muse Charm](https://about.fb.com/news/2026/12/meet-muse-charm-the-on-the-go-device-made-just-for-your-muse/) this month for $299, a pocket-sized device you talk to Meta's AI through. Mine is a $40 board that looks like a Dragon Ball radar and answers from a server in my house, not Meta's.

[![Me holding the round board with its green radar face. In the video in the full post, I ask which lights are on in the house and it answers out loud.](/images/newsletter/meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me/demo.webp)](https://www.joekarlsson.com/blog/esp32-ai-desk-gadget/)

Mostly I talk to it about my house: I ask which lights are on, tell it to turn something off, set the thermostat. Asking out loud is faster than finding my phone, unlocking it and opening the app, and it's best when I'm working on an art project and don't want my phone around at all. When a movie on Plex acts up while I'm watching it, I tell the radar to go figure out what's going on, and my homelab agent digs through the server.

The radar look came from my friend Jake, who said the round board looked like the Dragon Radar from Dragon Ball. I couldn't get it out of my head, so I made it one. He was totally right.

![Two radar screens from the firmware's desktop preview: the idle screen saying "Hi, I'm Hermes" and a big 09:41 clock](/images/newsletter/meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me/radar-screens.webp)

Everyone's building one of these right now, and I don't think anybody knows what they're for yet, including the companies selling them. I love messing around with hardware, and I have to admit the Muse gadget is super cute, so I wanted to play with one instead of reading about it.

## I picked whose agent hears me

The board will run Meta's firmware and talk to Muse, the AI in Meta's apps, or run a community firmware and talk to [Hermes Agent](https://github.com/NousResearch/hermes-agent), which I run on my own homelab. Whichever one I flash is who's listening. For my house, I picked my own.

I still don't know how comfortable I am giving all of my personal data to one tech company, so I've been splitting it up. Muse gets my Meta stuff, like Marketplace listings and analytics on my Instagram and Threads posts. Nothing too crazy. Hermes gets my house, and Claude Code gets my work. It's the same reason I [rebuilt my smart home to stay private](https://www.joekarlsson.com/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/).

The downside is I don't trust Meta with my data, so I don't give Muse the stuff that would make it useful in my life, which sucks. And Hermes isn't free either. Muse just works and Meta pays for the model, but with Hermes I pay for every question, and it got expensive enough that I've cut back, though I still use it every day for the house and the homelab.

## It probably belongs on a watch

After a couple of weeks with it, I'm not convinced dedicated AI gadgets are a lasting thing, mine included. I'd rather talk to my phone or my Apple Watch and have it do everything this board does. Siri can't do this, and I don't see that changing soon. A man can dream.

On a watch, Apple picks the agent for me. Until then, I like picking it myself.

## Build your own

![One board, two brains: the same ESP32 board runs either Muse firmware, which sends my voice to Meta's Muse agent in Meta's cloud, or Hermes Gadget firmware, which sends it to the Hermes Agent on my homelab. Hermes turns speech into text and back with Whisper and Kokoro on my GPU through Home Assistant, and answers with my MCP servers. I flash one or the other over USB.](/images/newsletter/meta-wants-299-for-an-ai-gadget-i-built-one-for-40-and-picked-whose-agent-hears-me/two-brains.webp)

If you want one, [the full post](https://www.joekarlsson.com/blog/esp32-ai-desk-gadget/) is a step-by-step how-to. It walks you through flashing the board, hooking it up to your own Hermes server, running the voice on your own GPU, and prompts close to the ones I used to draw the radar, so you can hand them to your own coding agent. You don't have to spend $300. You can build one for $40 and make it work exactly how you want.

<a class="button" href="https://www.joekarlsson.com/blog/esp32-ai-desk-gadget/">Build your own for $40</a>
