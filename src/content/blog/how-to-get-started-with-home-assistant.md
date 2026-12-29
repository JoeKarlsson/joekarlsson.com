---
title: 'How to get started with Home Assistant in 2027'
seoTitle: 'Getting Started with Home Assistant (2027)'
date: 2026-03-22
updatedDate: 2026-11-09
updateNote: 'Refreshed for 2027: HACS is now the Marketplace, add-ons are now Apps, the sentence-style triggers left Labs, and there is a new section on what to install it on.'
slug: 'how-to-get-started-with-home-assistant'
description: 'How I got started with Home Assistant, what changed for 2027 (the Marketplace, Apps, new triggers), what to install it on, and the first automations to try.'
categories: ['Homelab']
tags: ['Home Assistant', 'Smart Home']
heroImage: '/images/blog/how-to-get-started-with-home-assistant/thumb-037ea26c.webp'
heroAlt: 'Pots and kettles on a modern kitchen stove'
contentNotice: false
tldr: 'I started with Alexa and Google Home but eventually landed on Home Assistant for the customization and local control. Here is how I got started and a bunch of automation ideas to try, from simple motion-triggered lights to full security setups. Updated for 2027: the Marketplace replaced HACS, add-ons are now called Apps, and the sentence-style triggers are the default.'
marginNotes:
  - type: 'term'
    at: 'a cheap ESPHome IR blaster can run old TVs'
    text: 'firmware for cheap ESP32 boards that you set up in YAML. The board then shows up in Home Assistant on its own.'
    term: 'ESPHome'
  - type: 'term'
    at: 'The USB radio for Zigbee or Thread'
    text: 'low-power mesh radio protocols for sensors, plugs and bulbs. Thread is the network under most Matter devices.'
    term: 'Zigbee and Thread'
  - type: 'quote'
    at: 'Yellow went out of production in October 2025'
    text: 'Rest assured, it will continue to receive software support far into the future.'
    by: 'Carl Albertsson, Nabu Casa, October 15, 2025'
    url: 'https://www.home-assistant.io/blog/2025/10/15/yellow-end-of-life/'
  - type: 'see'
    at: "Add Assist, Home Assistant's own voice assistant"
    text: 'I run Assist on a GPU in my rack, with faster-whisper, Piper and Ollama.'
    post: 'local-voice-ai-home-assistant-gpu'
heroVideo: '/images/blog/how-to-get-started-with-home-assistant/archival-6999d664.mp4'
mastheadImage: '/images/blog/how-to-get-started-with-home-assistant/archival-6999d664.webp'
---

I started on Alexa and ended up on [Home Assistant](https://www.home-assistant.io/). This is what I'd tell someone starting now.

## What is Home Assistant?

Home Assistant is an open-source home automation platform that allows you to control and automate various devices in your home. It supports a wide range of devices and integrates with many popular smart home brands, such as Philips Hue, Nest, and Sonos.

Here's why I think Home Assistant stands out from the alternatives:

- **Open-source:** Home Assistant is open-source software, which means that anyone can contribute to its development and improvement.

- **Customizable:** Home Assistant is highly customizable, which allows you to tailor it to your specific needs and preferences. You can create custom automations, integrate with a wide range of devices, and install community integrations and apps (what Home Assistant used to call add-ons).

- **Local control:** Unlike many other home automation platforms, Home Assistant allows for local control of your devices. This means that you can control your devices even if you don’t have an internet connection or if the cloud-based servers are down. If privacy is a big deal to you (it is for me), I eventually [replaced my Alexa setup entirely with Home Assistant voice control](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/).

![A paper-collage animation on a navy field: my Dell server lands, a table lamp stands on top of it, and a paper cloud lands with a cord down to the lamp. The lamp's shade turns yellow, then the cloud tips over and falls out of the frame, snapping the cord, and the lamp stays lit under the words Still on](/images/blog/how-to-get-started-with-home-assistant/cloud-goes-down.svg)

I’ve learned a lot from the community and given a few ideas back.

![A Home Assistant dashboard on a phone, with tiles for lights, weather, energy and each room](/images/blog/how-to-get-started-with-home-assistant/home-assistant-phone-dashboard.webp)

_My Home Assistant dashboard on my phone, March 2025._

## What's new in Home Assistant for 2027

Most of what changed in 2026 makes the first week easier. These are the changes I'd want to know about if I were starting today, as of Home Assistant 2026.11 (November 2026):

- **The Marketplace replaced HACS.** Community integrations, cards, and themes now install from **Settings > Marketplace**, and you don't need a GitHub account. The HACS installer stops at 2026.11, and existing HACS installs move over on their own ([2026.11 release notes](https://www.home-assistant.io/blog/2026/11/04/release-202611/)).

![The Marketplace in Home Assistant, open on its Discover tab, listing popular community add-ins like Xiaomi Home, Mushroom and Bubble Card](/images/blog/how-to-get-started-with-home-assistant/home-assistant-marketplace.webp)

_The Marketplace on a clean test install of Home Assistant 2026.12._

- **Add-ons are now called Apps.** Nothing else about them changed. Older guides, including older posts on this site, still say add-ons ([2026.6 release notes](https://www.home-assistant.io/blog/2026/06/03/release-20266/)).

- **Triggers that read like sentences are the default.** In 2026.7 the purpose-specific triggers and conditions left Labs. You start from something like "Battery became low" or "Temperature crossed threshold" and point it at a whole area instead of one sensor, and the trigger deals with sensors that drop offline. Some trigger names changed along the way, so YAML copied from an old forum post may not match ([2026.7 release notes](https://www.home-assistant.io/blog/2026/07/01/release-20267/)).

![The Add trigger window in Home Assistant with Battery picked, listing triggers such as Battery became low and Battery level crossed threshold](/images/blog/how-to-get-started-with-home-assistant/home-assistant-sentence-triggers.webp)

_Pick Battery and the triggers read like sentences. This is a test install with sample devices._

- **"Someone arrived home" works differently.** Home Assistant removed the Person "entered home" and "left home" triggers in 2026.5, and zone triggers came back as a Labs feature in 2026.6. If a tutorial tells you to use the old ones, that's why you can't find them ([2026.5](https://www.home-assistant.io/blog/2026/05/06/release-20265/), [2026.6](https://www.home-assistant.io/blog/2026/06/03/release-20266/)).

- **Infrared and RF come built in.** Since 2026.4, a cheap ESPHome IR blaster can run old TVs, air conditioners, and soundbars, and 2026.5 added support for a roughly $10 RF module for 315/433/868/915 MHz gear. Your TV doesn't have to be smart for Home Assistant to run it ([2026.4](https://www.home-assistant.io/blog/2026/04/01/release-20264/), [2026.5](https://www.home-assistant.io/blog/2026/05/06/release-20265/)).

- **Matter pairing asks the right questions.** Since 2026.6 you name a Matter device and put it in an area while you pair it. 2026.9 added a Matter network map and a Connectivity page in Settings that puts Zigbee, Z-Wave, Matter, Thread, and Bluetooth in one place ([2026.9 release notes](https://www.home-assistant.io/blog/2026/09/02/release-20269/)).

- **Home Assistant Cloud is becoming Home Assistant Link.** It's the same paid service for remote access and cloud voice, with a new name planned for the December 2026 release ([2026.10 release notes](https://www.home-assistant.io/blog/2026/10/07/release-202610/)).

A few things from earlier in 2026 are still worth knowing. Robot vacuums can clean by area, and you can ask Assist to clean the kitchen. The Android Companion app has an experimental wake word ("Okay Nabu", "Hey Jarvis", or "Hey Mycroft"). And "Continue on error" is in the visual editor, so you don't have to hand-edit YAML to keep one failed step from stopping a whole automation ([2026.3](https://www.home-assistant.io/blog/2026/03/04/release-20263/), [2026.4](https://www.home-assistant.io/blog/2026/04/01/release-20264/)).

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/how-to-get-started-with-home-assistant/bunny-and-robot-vacuum-poster.webp" width="720" height="1280" src="/images/blog/how-to-get-started-with-home-assistant/bunny-and-robot-vacuum.mp4" aria-label="A small white and gray rabbit sits on a striped rug as a robot vacuum drives past"></video>
<figcaption>The robot vacuum making its rounds, February 2023.</figcaption>
</figure>

## What to install it on

Install Home Assistant OS, either on dedicated hardware or in a virtual machine, or run the Container version if you already live in Docker. As of 2026.11, Home Assistant has deprecated the Core install (Home Assistant in a Python virtual environment) for production use, and the Supervised install along with it. Skip any guide that starts there.

Hardware prices went up in 2026 because memory got expensive. As of November 2026:

- **[Home Assistant Green](https://www.home-assistant.io/green/), $199.** The plug-in-and-go box. Nabu Casa raised the price twice this year and says rising RAM prices [nearly doubled what the parts cost](https://www.nabucasa.com/news/2026-01-08-green-pricing-change/).
- **[Connect ZBT-2](https://www.home-assistant.io/connect/zbt-2/), $49.** The USB radio for Zigbee or Thread. It does one or the other, not both at once.
- **[Voice Preview Edition](https://www.home-assistant.io/voice-pe/), $69.** The local voice speaker. It ships without a USB-C charger or cable.

![A hand holding a clear acrylic case with a gold circuit board inside, labeled Home Assistant Yellow.](/images/blog/how-to-get-started-with-home-assistant/my-home-assistant-yellow-october-2022.webp 'margin: My Home Assistant Yellow, October 2022.')

The Home Assistant Yellow went out of production in October 2025, so skip it unless you find one used. If you already have a server, a VM costs you nothing. Mine runs as a VM on my Proxmox cluster, and I wrote up [how I'd build a homelab server](/blog/how-to-get-started-building-a-homelab-server/) if you want to go that way.

## How I got started

When I first got into home automation, I jumped in with Amazon Alexa. It was a great starting point because it was easy to set up and use, and there were a ton of compatible devices available. I was able to control my lights, thermostat, and even my TV with just my voice, which was cool.

![A round black Amazon Echo Dot on a marble counter](/images/blog/how-to-get-started-with-home-assistant/echo-dot.webp)

_One of my old Echos, May 2025._

However, I quickly ran into limitations on how deeply I could customize my home automations. I found that I was limited to the pre-built routines and commands provided by Amazon, which didn’t always fit my needs. I wanted more control over my house, so I started looking at other options.

I tried out HomeKit and Google Home, both of which worked great for controlling my devices, but I still felt like I was missing something. That’s when I discovered Home Assistant. It was a bit more challenging to set up than the other options, but it offered so much more in terms of customization and control.

With Home Assistant, I was able to create custom automations that fit my specific needs and preferences. I could integrate with a wide range of devices, and I could even develop my own add-ons and plugins.

So if you’re just getting started with home automation, I'd recommend starting with a platform like Amazon Alexa, HomeKit, or Google Home. They are all great options that are approachable and easy to use. But if you’re ready to go further with your home automation, I highly recommend checking out Home Assistant. It may take a bit more effort to set up, but the payoff in terms of customization and control is well worth it.

## Getting started with simple automations

![A black square ecobee thermostat showing 65 degrees, on a white round plate on a green wall.](/images/blog/how-to-get-started-with-home-assistant/my-ecobee-thermostat-set-to-65.webp 'margin: My ecobee thermostat, set to 65, 2022.')

When I first started with Home Assistant, I focused on automating simple tasks like turning on/off lights and adjusting the thermostat. Here are a few specific automation ideas that I found useful:

- Turn on the lights when you enter a room: You can set up a motion sensor to trigger the lights when you enter a room. This is a great way to save energy, and it’s especially useful if you have kids who forget to turn off the lights.

- Adjust the thermostat based on the time of day: You can set up your thermostat to automatically adjust the temperature based on the time of day. For example, you can have it set to a cooler temperature during the day when you’re not home and a warmer temperature in the evening when you’re relaxing at home.

- Turn off all lights when you leave the house: You can set up an automation to turn off all lights when you leave the house.

![A living room lit bright purple, with framed art on the wall and a TV](/images/blog/how-to-get-started-with-home-assistant/purple-lights.webp)

_My living room lights, January 2021._

## Progressing to more advanced integrations

Once I got comfortable with the basics, I started to explore more advanced integrations. Here are a few ideas to help you get started:

- Control your TV with your voice: Home Assistant can talk to a lot of TVs directly, and an ESPHome IR blaster covers the old ones that only understand a remote. Add Assist, Home Assistant's own voice assistant, and you can turn the TV on, change inputs, and set the volume without hunting for the remote.

- Create a smart security system: You can use Home Assistant to create a smart security system that includes motion sensors, door sensors, and cameras. You can set up automations to receive notifications when someone enters your home or if there’s any unusual activity.

- Monitor your energy usage: You can use Home Assistant to monitor your energy usage and identify areas where you can save energy. You can set up automations to turn off devices when they’re not in use or to adjust the temperature based on the weather outside.

![A hand holding a black TV remote over a wood floor](/images/blog/how-to-get-started-with-home-assistant/tv-remote.webp)

_The thing I’m trying not to hunt for._

## More home automation ideas

- Control lights with voice commands

- Set up a morning routine to turn on lights, adjust the thermostat, and play music

- Get notified when a door or window is left open

- Create a bedtime routine to turn off lights, lock doors, and arm the security system

- Get notified when someone arrives home

- Use a smart plug to turn on/off appliances remotely

- Build a [pixel art notification display](/blog/pixelpane-pixel-art-home-assistant/) that flashes when someone rings the doorbell

- Set up a vacation mode to mimic your usual routine and deter burglars

- Automatically adjust the thermostat based on the weather forecast

- Create a smart irrigation system for your garden

- Monitor your home’s air quality and adjust the ventilation system accordingly

![A black and white cat sitting beside a door with a smart lock](/images/blog/how-to-get-started-with-home-assistant/cat-by-smart-lock.webp)

_Two kinds of home security._

These are generic ideas to get you going. For the ones I actually still run after a decade, with the details that make them work, I wrote up [the best Home Assistant automations I've built in 10 years](/blog/best-home-assistant-automations/).
