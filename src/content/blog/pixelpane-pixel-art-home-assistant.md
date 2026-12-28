---
title: 'I built a 32x32 pixel art frame that shows what my house is doing'
seoTitle: 'A 32x32 Pixel Art Frame for Home Assistant'
date: 2026-10-12T17:45:42Z
slug: 'pixelpane-pixel-art-home-assistant'
description: 'PixelPane is my open source 32x32 LED pixel art frame. Its art changes with the seasons, and Home Assistant turns it into an ON AIR sign and a doorbell alert.'
categories: ['Homelab']
tags: ['Home Assistant', 'Raspberry Pi', 'LED matrix', 'pixel art', 'open source']
heroImage: '/images/blog/pixelpane-pixel-art-home-assistant/hero-grid.webp'
heroAlt: 'Pixel art that shows my house: the PixelPane title next to four 32x32 LED scenes, a Halloween pumpkin under a crescent moon, a red ON AIR sign, rainy weather at 48 degrees, and a yellow doorbell alert'
heroCaption: 'Four of the scenes PixelPane shows on a 32x32 LED panel.'
tldr: 'PixelPane is a 32x32 LED panel on a Raspberry Pi 3B, behind a two-way mirror in a shadow box next to my desk. Most of the time it plays pixel art that changes with the seasons. Home Assistant pushes to it, so it also shows ON AIR when my camera turns on, flashes for the doorbell, packages and laundry, and draws the weather, what is playing and my next meeting as little animated scenes. I built it instead of buying one because I wanted something I could customize and wire into my self-hosted setup. Every scene is a plugin, one Python file each, and the whole thing is open source on GitHub.'
updatedDate: 2026-11-12
corrections:
  - date: 2026-11-12
    note: 'I said Home Assistant pushes data for every scene every 10 minutes, the clock included. It pushes the weather, music, meeting and homelab scenes.'
marginNotes:
  - type: 'exhibit'
    at: 'The board itself goes back to 2020'
    text: 'Where this panel started: audiences drew on their phones and it showed up on a 32x32 LED grid on stage.'
    image: '/images/blog/building-a-real-time-digital-graffiti-wall/hero.webp'
    alt: 'A 32 by 32 LED wall lighting up pixel by pixel as people draw a heart, a smiley face and the word HI'
  - type: 'quote'
    at: 'it paused manufacturing'
    text: "We're taking a break from manufacturing"
    by: 'Rohan Singh, Tidbyt, November 2024'
    url: 'https://tidbyt.com/blogs/tidbyt/tidbyt-is-joining-modal'
  - type: 'term'
    at: 'The parts come to about'
    text: "a board that plugs onto the Pi's GPIO pins. This one drives the LED panel so the Pi doesn't have to."
    term: 'HAT'
  - type: 'term'
    at: "From the front it's a dark mirror"
    text: 'acrylic with a thin reflective coating. With the lights off you see a mirror. When the LEDs behind it light up, they show through.'
    term: 'Two-way mirror'
  - type: 'see'
    at: 'it can live on my IoT VLAN'
    text: 'What the IoT VLAN is, and what it still lets through.'
    post: 'homelab-two-years-later'
  - type: 'see'
    at: "when my work MacBook's camera turns on"
    text: 'That covers calls. For recorded videos I say "I''m recording" and a separate mode powers up my rolling desk.'
    post: 'recording-setup-tour'
newsletterAsk: "If the Pomodoro scene and the Siri messages get built, you'll read about them in my newsletter, Works on My Machine. Leave your email to get it."
---

There's a black shadow box on the shelf next to my desk. Right now it's showing a pixel art pumpkin under a crescent moon, because it's October. When my camera turns on for a meeting it switches to a red ON AIR sign. When someone rings the doorbell it flashes yellow. Then it goes back to the pumpkin.

It's called **PixelPane**: a 32x32 RGB LED panel and a Raspberry Pi behind a two-way mirror. It's an art project first, born from the 8-bit and 16-bit games I've been playing on emulators. It's also the only home dashboard I actually look at, because it shows my house's status as pixel art instead of a wall of numbers. The software is [open source on GitHub](https://github.com/JoeKarlsson/pixelpane) and plugin-based, and you can see more of it on the [project page](/work/pixelpane/).

Here's a quick tour, me included.

<figure class="portrait-video">
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/pixelpane-pixel-art-home-assistant/tour-poster.webp" width="720" height="1280" src="/images/blog/pixelpane-pixel-art-home-assistant/tour.mp4" aria-label="A quick tour of PixelPane: me at my desk showing the web UI, the homelab stats, music and calendar scenes, the shadow box build, the GIF animator and live drawing">
  <track kind="captions" srclang="en" label="English" src="/images/blog/pixelpane-pixel-art-home-assistant/tour.vtt" />
</video>
<figcaption>A quick tour of PixelPane.</figcaption>
</figure>

## Why 32x32

As an adult I've fallen hard for retro gaming. The thing I love about 8-bit and 16-bit art is how much it does with almost nothing. A 32x32 grid is 1,024 pixels. That's enough for a pumpkin with a face, a snowman, a Christmas tree with blinking lights, or a little rain cloud, but not for anything that looks like a phone screen.

![The PixelPane control page: pressing Play now on moon, fire, clock and Halloween, and the live preview of the panel switching to each scene](/images/blog/pixelpane-pixel-art-home-assistant/pp-playnow.gif)

_Play now on the control page. The preview shows the panel's real frames._

The frame is what makes it look like art. From the front it's a dark mirror. Behind the mirror is a 3D-printed grid with one square cell per LED, then the panel, then the Pi with an Adafruit RGB Matrix HAT on its back. The grid turns each LED into a crisp square pixel instead of a fuzzy dot, and the mirror hides everything until it lights up. The full parts list and the printable grid are in [the build guide](https://github.com/JoeKarlsson/pixelpane/blob/main/docs/HARDWARE.md).

![PixelPane on my desk: a black shadow box with a two-way mirror front, cycling through a clock, a spinning planet and a Halloween pumpkin under a crescent moon](/images/blog/pixelpane-pixel-art-home-assistant/board-demo.gif)

_The real board, behind the two-way mirror._

![Side view of the inside of the PixelPane shadow box, from the front: a two-way mirror, an optional diffuser, the 3D-printed light grid with one square cell per LED, and the 32x32 LED panel facing forward. Behind them, a ribbon cable runs to the Raspberry Pi 3B with an Adafruit RGB Matrix HAT, powered by a 5 V 4 A supply that plugs into the wall.](/images/blog/pixelpane-pixel-art-home-assistant/build-layers.svg)

## Why not just buy a Pixoo

I've owned a [Divoom Pixoo 64](https://divoom.com/products/pixoo-64), and it was fine. It's thinner than my shadow box and has four times the pixels. But the integrations are limited, you can only customize it as far as Divoom's app lets you, and it's write-heavy enough that it killed at least two SD cards in two or three years. I wouldn't fully recommend it.

Over the last couple of years I've gone all in on my [homelab](/blog/homelab-two-years-later/) and self-hosting, and I wanted the thing on my shelf to be part of that: something I could change whenever I wanted and wire into anything in the house. Off-the-shelf frames don't work that way. An [Ulanzi TC001 running AWTRIX](https://blueforcer.github.io/awtrix3/) has great Home Assistant support for about $45 (as of October 2026), but it's a 32x8 ticker, not a canvas. Tidbyt was the closest thing to what I wanted, and it paused manufacturing when the company [joined Modal](https://tidbyt.com/blogs/tidbyt/tidbyt-is-joining-modal).

Building your own isn't cheaper. The parts come to about $180 as of October 2026 (a Pi 3B, an Adafruit RGB Matrix HAT, a 32x32 panel, a 5 V 4 A supply, an SD card, a shadow box and some two-way mirror acrylic), which is more than a Pixoo. You're paying for owning every pixel and every integration, and for a fun project.

## Rebuilding the 2020 board

The board itself goes back to 2020, a spin-off of a [Digital Graffiti Wall](/blog/building-a-real-time-digital-graffiti-wall/) I built for conference talks. For years it was an offline Pi looping GIFs off its SD card, and changing anything meant SSHing in. In 2026 I rebuilt it so it could keep up with the rest of my house. The Pi was old enough that I couldn't remember its username or password, so the rebuild started with wiping it and setting it up from scratch. Here's what changed:

- **Home Assistant pushes to the board, and the board never reads from Home Assistant.** That way it doesn't need a Home Assistant token, and it can live on my IoT VLAN, where it can reach the internet and Home Assistant and nothing else.
- I rewrote the player in Python so it could draw live, animated scenes from data alongside the GIFs.
- It has a built-in control page, so I can change the playlist, upload GIFs or put up ON AIR from my phone.
- Every scene is a plugin. A new one is one Python file, so I can try an idea in an evening.
- One installer sets up the whole Pi, and if the board is unplugged, nothing in my Home Assistant routines breaks.

It isn't done. The Pi 3B still runs hot, and I'm still working on that. Older Pis are slower and have some odd hardware quirks I still need to sort out.

![The PixelPane control page: moving moon up the playlist and saving it, then switching the generative and tiles plugins off and back on](/images/blog/pixelpane-pixel-art-home-assistant/pp-online.gif)

_Reordering the playlist, then switching two plugins off and on._

## Seasonal decorations

I'm a seasonal person. I want my room to look like October in October and like December in December, and I'm lazy about putting decorations up and taking them down. So the board does it for me.

![Is This A Pigeon meme: me, labeled Me, pointing at a butterfly labeled A pixel art pumpkin on a timer, with the caption Is this decorating for fall?](/images/blog/pixelpane-pixel-art-home-assistant/meme-is-this-a-pigeon.webp)

The seasonal plugin runs off the calendar. Autumn runs September through November, Halloween is all of October, and there are scenes for winter, spring, summer, Thanksgiving, Christmas, New Year, Valentine's Day, St. Patrick's Day and the Fourth of July. Each theme has a hand-animated scene plus its own GIF folder, so in October the playlist mixes falling leaves, the pumpkin and spooky GIFs into the usual rotation. On my birthday it puts up a cake. On the Settings page I can switch any holiday off or add my own with a date range.

![The PixelPane Settings page with built-in holidays switched off and on and an Add holiday form, then Play now on Christmas, winter and my birthday, with the live preview showing each scene](/images/blog/pixelpane-pixel-art-home-assistant/pp-seasons.gif)

_The holiday settings, then Play now on Christmas, winter and my birthday._

There's also a sky plugin that draws tonight's moon with its real phase and names the full moons (Harvest, Hunter's, Wolf and so on), including supermoons and blue moons. It's calculated on the board with no network call.

The rest of the rotation is about 350 GIFs I've collected since 2020, sorted into categories like retro, space, nature and animals. Most are from pixel artists on [OpenGameArt](https://opengameart.org/), [itch.io](https://itch.io/game-assets/free/tag-pixel-art) and [Kenney](https://kenney.nl/). I stick to native pixel art, because a downscaled video turns to mush at 32x32.

![The PixelPane GIFs page: filtering the GIF library to the space category, switching to large thumbnails, scrolling, and searching for pumpkin](/images/blog/pixelpane-pixel-art-home-assistant/pp-gifs.gif)

_The GIF library, filtered by category or searched by name._

## Notifications and ON AIR

A notification jumps the queue, shows for a few seconds, and the art comes back. I keep the list short on purpose, so a flash on the board still means something.

![Typing Doorbell into the PixelPane notification form, picking the bell icon and flash, and sending it so the preview flashes DOORBELL, then turning on ON AIR mode and clearing it](/images/blog/pixelpane-pixel-art-home-assistant/pp-interrupts.gif)

_The same notify and ON AIR calls Home Assistant makes, from the control page._

These are the only things that interrupt it:

- **ON AIR** when my work MacBook's camera turns on. It hangs off the same [Meeting Mode from my Mac camera](/blog/best-home-assistant-automations/) that turns on my office lights and pauses the speaker, and it stays pinned until the camera turns off. I've had that automation for a couple of years, and it has never fired wrong.
- **Doorbell** and **package at the door**. I'm usually wearing headphones at my desk, and a flashing yellow bell in the corner of my eye works better than a phone buzz.
- **Laundry done**, washer and dryer.
- **Front door opened**.
- **National Weather Service warnings** and **St. Paul snow emergencies**, because a car left on the wrong side of the street gets towed.
- **A critical homelab alert**, from the same alert pipeline that pings my phone.

![Sleeping Shaq meme: Shaq asleep next to My phone buzzing with a doorbell notification, then wide awake with glowing eyes next to A 32x32 yellow bell flashing in the corner of my eye](/images/blog/pixelpane-pixel-art-home-assistant/meme-sleeping-shaq.webp)

## Weather, music, meetings and the homelab

Between the GIFs, the playlist has live scenes: a clock, the weather, what's playing in my office, a countdown to my next meeting, and a six-page homelab dashboard that cycles through host CPU, NAS space, network and the UPS. Each one is animated: the weather cloud rains, the calendar icon rings when a meeting is close, and the homelab gauges fill up. Home Assistant pushes the data for the weather, music, meeting and homelab scenes every 10 minutes, and right away whenever something changes.

![Pressing Play now on weather, now playing, calendar and homelab in PixelPane, with the preview drawing rain at 48 degrees, MGMT playing, a meeting in 18 minutes and the homelab checks](/images/blog/pixelpane-pixel-art-home-assistant/pp-data.gif)

_Each scene draws whatever Home Assistant last pushed to it._

A scene with nothing to show skips itself. If no music is playing, there's no now-playing scene. If my next meeting is more than 12 hours away, the countdown skips too. So when nothing's going on in the house, it's mostly showing art.

## What's next

Since I first wrote this, I've added draw mode. The Draw page is a 32x32 canvas that paints the panel live as I draw, and the Animate page makes frame-by-frame loops that save to the GIF library. Next I'd like a Pomodoro scene, and a Siri sentence to show a message on the board.

If you build one, [the repo](https://github.com/JoeKarlsson/pixelpane) has the parts list, the printable grid, the installer and the [Home Assistant setup](https://github.com/JoeKarlsson/pixelpane/blob/main/docs/HOME_ASSISTANT.md). Write a plugin and send me a PR.
