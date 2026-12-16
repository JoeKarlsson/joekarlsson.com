---
title: 'I wrote a Roku app that turns my cheap projector into a mood light'
seoTitle: 'Roku ambient projector: my mood light app'
date: 2026-12-16T13:36:49Z
slug: 'roku-ambient-projector'
description: 'I built a Roku ambient projector app: video loops that float on black, set from the remote or Home Assistant, all on the projector. No Raspberry Pi.'
categories: ['Homelab']
tldr: "I wrote Art Projector, a small Roku app that turns a cheap Roku projector into an ambient mood light: video loops like moon jellies and embers that float on black across a ceiling or wall. It runs on the projector itself, so there's no Raspberry Pi to carry around, and the remote is all you need. Home Assistant is an optional extra; mine turns it on at sunset when I'm still in my office. The trick that makes it look good is footage on pure black, because a projector shows black by not lighting that spot. The code is open source, and the post has prompts to build your own."
faq:
  - question: 'Can a Roku projector work as an ambient mood light?'
    answer: 'Yes. A Roku projector is already a small computer with Wi-Fi, a remote and a local control API. With developer mode on, you can install your own app that plays video loops on black, and the projector becomes a mood light you can move to any room. I use a TCL C2R with an app I wrote called Art Projector.'
  - question: 'Do I need Home Assistant to run Art Projector?'
    answer: "No. You list your loops in a text file before you install the app, and the remote does the rest. Home Assistant is an add-on: it can turn the projector on, pick loops and match the room's lights over Roku's External Control Protocol."
  - question: 'Can you sideload apps on a Roku?'
    answer: "Yes, one at a time. Turn on developer mode with a key sequence on the remote, set a password, and upload a zipped app from your browser or a script. A new upload replaces the last one, and it doesn't go through the Roku Channel Store."
  - question: 'Why do videos with black backgrounds look best on a projector?'
    answer: "A projector can't project black. It shows black by sending as little light as it can to that spot, so anything on a black background looks like it's sitting on your wall or ceiling, with no glowing rectangle around it. Footage that fills the frame looks like a TV screen instead."
  - question: "Can I replace Roku's Aquatic Life screensaver?"
    answer: "Yes. Art Projector can be set as the Roku screensaver and plays whatever loops you give it, fish included. Roku's free Aquatic Life screensaver went away on December 1, 2026, and some of the replacements in the Channel Store are paid."
  - question: 'How do I control a Roku projector from Home Assistant?'
    answer: "Use Roku's External Control Protocol (ECP), plain HTTP on port 8060 on your local network. A rest_command in Home Assistant POSTs one request per command, like launching the app or picking a loop, and an automation can run it at sunset."
heroImage: '/images/blog/roku-ambient-projector/ceiling-jellies-poster.webp'
heroAlt: 'My office at night: pink moon jellies drifting across the ceiling above my desk and monitors, projected by Art Projector'
heroVideo: '/images/blog/roku-ambient-projector/ceiling-jellies.mp4'
---

Light is a precious commodity in Minnesota in mid-December, so I've been trying to figure out ways to bring more of it into my life. I wanted a standalone projector I could customize with my own app, to bring light, vibes and a mood to any room I'm in or any party I'm throwing. I also wanted Home Assistant to control it, so it just turns on by itself in my office after the sun sets. So I wrote **Art Projector**, a Roku app that runs on the projector itself.

<figure class="portrait-video">
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/roku-ambient-projector/ceiling-jellies-poster.webp" width="720" height="1280" src="/images/blog/roku-ambient-projector/ceiling-jellies.mp4" aria-label="My office at night: pink moon jellies drifting across the ceiling above my desk and monitors, projected by Art Projector"></video>
<figcaption>Moon jellies on my office ceiling, in pink to match the lights.</figcaption>
</figure>

## Why a projector

I think lighting is an underrated design tool in a home. It sets the mood of a room, and it matters most in the winter, when it's dark here for most of the day. Every winter I find myself reassessing my lighting. Every bulb in my house is already a [Philips Hue color bulb](https://www.amazon.com/dp/B07QV9XB87), which I love and highly recommend. This year that turned into a projector app.

With a projector I can change the mood of a room instantly: jellyfish on the ceiling while I work, slow embers while I read at night, or something on the wall at a party, the way you'd put a chill movie on in the background. Right now it's backlighting the wall behind my desk and filling the office ceiling.

Projectors also got cheap. I went with the [TCL C2R](https://www.amazon.com/dp/B0H9LW6G86), which has Roku built in. I paid a bit more than the bargain ones because the picture is better, and I like that I can point it at a wall or straight up at the ceiling and carry it to another room. If you just want to play around, you can find cheaper ones.

<!-- V2: photo of the C2R tilted up on its stand (Joe shoots) -->

![Distracted Girlfriend meme: the woman labeled Me turns to look at a man labeled A projector while her boyfriend, labeled The lamp I bought last winter, stares at her](/images/blog/roku-ambient-projector/meme-distracted.webp)

I still wanted a normal projector, so I can AirPlay a movie to it or watch something on Plex. And I wanted everything self-contained on the projector, with no Pi or extra computer hooked up to it to run the vibes. I looked at mounting a Raspberry Pi on it, and I might still for generative art someday. But carrying a projector and a Pi around and powering both separately is a pain in the butt.

Nothing I could buy did this either. Samsung's Freestyle has an [ambient mode](https://www.samsung.com/ca/support/tv-audio-video/the-freestyle-use-ambient-mode/), but it plays Samsung's presets and your photos, not your own videos. Roku's free Aquatic Life fish tank screensaver [went away on December 1](https://www.bgr.com/2320677/roku-aquatic-life-screensaver-alternatives/ 'cite: BGR, November 2026'), and some of the replacements in the Channel Store are paid. I couldn't find anything that ran on the projector and answered to Home Assistant, so I wrote it.

![Nothing To Do Here meme: a stick figure flies away on a jetpack under the caption Searching the app store for an ambient app that talks to Home Assistant](/images/blog/roku-ambient-projector/meme-jetpack.webp)

## How it works

A lot of projectors are small computers now, with Wi-Fi and Bluetooth built in. Plenty of them run Android TV or Google TV; mine runs Roku. Either way, you can put your own app on it.

Roku has a [developer mode](https://developer.roku.com/docs/developer-program/getting-started/developer-setup.md) for this. You turn it on with a key sequence on the remote, then upload your app from a laptop. Roku apps are written in BrightScript, Roku's own language, and a coding agent writes it without much trouble.

Art Projector plays video loops full screen and slowly drifts through color. I flip through the loops with the remote, and a menu has the rest.

![The Art Projector options panel on the projector: Loop set to Lightning, Color Red, Start with Random loop, Brightness 100%, Size 100%, Auto-rotate Off, Sound Off](/images/blog/roku-ambient-projector/options-panel.webp)

_The menu, from the projector's own screenshot tool. Roku leaves the video out of screenshots, so the loop doesn't show here._

The loops are plain MP4 files. A Roku app is a small zip, so the loops stream from somewhere on your network. I stream mine from [Immich](https://immich.app) in my homelab, but a NAS share or a folder on a laptop works too.

Home Assistant talks to the app over [ECP](https://developer.roku.com/docs/developer-program/dev-tools/external-control-api.md), the control API a Roku has on your local network (as long as External Control is on in its settings).

![How Art Projector connects: the app runs on the Roku projector itself. The remote changes loops with its buttons, Home Assistant (optional) sends it commands over ECP on the local network, and the loops stream to it as MP4 files from somewhere on your network: a NAS, Immich or a laptop.](/images/blog/roku-ambient-projector/how-it-connects.svg)

## Roku's limits

Roku's developer apps have some limits, and I ran into a couple. You can only have one sideloaded app per device, so this is your one. Other people can't install it unless it goes through Roku's Channel Store review, which I haven't done, so for now you build it yourself from the [README](https://github.com/JoeKarlsson/art-projector). If you'd want it in the store, reach out and tell me, and I'll give it a shot.

If your projector runs Android TV or Google TV, this is all easier. You can install any app you build, as many as you want.

## Footage that floats on black

What I found works best for ambient video is footage on a black background. Most of mine are koi, goldfish and a betta fish swimming against black, moon jellies, embers, and lightning in a jet black sky. A projector [shows black by sending as little light as it can](https://wtamu.edu/~cbaird/sq/2015/06/16/how-do-projectors-project-the-color-black/ 'cite: Christopher S. Baird, West Texas A&M University') to that spot, so a black background almost disappears and you barely see the edges of the picture. The fish just float on the wall. It feels like the whole wall becomes the scene, instead of something stuck in a box. I tried a NASA clip of the sun that filled the frame, and on the wall it was a glowing rectangle.

![Two stills from my loops side by side: on the left, a paint swirl that fills the whole frame with color; on the right, moon jellies on pure black](/images/blog/roku-ambient-projector/fills-frame-vs-floats-on-black.webp)

_On a ceiling, the paint swirl (left) shows up as a bright rectangle. The moon jellies (right) just float._

None of it is AI-generated video. I hate AI video and I don't want it on my walls.

A few of the other scenes on mine. The last two are rendered from code, not filmed:

<figure class="clip-grid">
<span class="clip-grid-cell"><video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/roku-ambient-projector/scene-embers-poster.webp" width="640" height="360" src="/images/blog/roku-ambient-projector/scene-embers.mp4" aria-label="Embers: orange embers drifting up through a black frame"></video><span class="frame-label">Embers</span></span>
<span class="clip-grid-cell"><video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/roku-ambient-projector/scene-confetti-poster.webp" width="640" height="360" src="/images/blog/roku-ambient-projector/scene-confetti.mp4" aria-label="Confetti: soft white specks of confetti falling slowly through black"></video><span class="frame-label">Confetti</span></span>
<span class="clip-grid-cell"><video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/roku-ambient-projector/scene-digital-rain-poster.webp" width="640" height="360" src="/images/blog/roku-ambient-projector/scene-digital-rain.mp4" aria-label="Digital rain: columns of white glyphs raining down a black screen"></video><span class="frame-label">Digital rain, rendered from code</span></span>
<span class="clip-grid-cell"><video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/roku-ambient-projector/scene-attractor-poster.webp" width="640" height="360" src="/images/blog/roku-ambient-projector/scene-attractor.mp4" aria-label="A strange attractor: thin white lines looping around each other in a shape that slowly turns on black"></video><span class="frame-label">A strange attractor, rendered from code</span></span>
</figure>

What I learned getting footage ready:

- **Crush the blacks.** A lot of "black" backgrounds are dark gray, and dark gray shows up on the wall as a dim box. I pushed the darks to true black in post so only the subject lights up.
- **Make loops long.** Mine are 10 minutes each, so you don't catch the repeat.
- **Try it with sound.** Some loops have sound, like rain and thunder with the lightning or crackling with the embers. Turn sound on in the menu and it plays through the projector's speakers, which are pretty decent on this one. It's nice for setting a mood.

For footage you can use, start with the free stock libraries. [Pexels](https://www.pexels.com/license/) and [Pixabay](https://pixabay.com/service/license-summary/) are free to use with no credit needed, [Coverr](https://coverr.co/license) is free for personal and commercial use, NASA's footage is [generally not copyrighted](https://www.nasa.gov/nasa-brand-center/images-and-media/), and the [Internet Archive](https://archive.org/details/movies) has public domain film (check each item's license). Search for "black background" plus whatever you want floating on your ceiling: jellyfish, smoke, ink in water, fireflies.

YouTube has the best ambient footage on the internet, by a mile. If you get creative, you'll find ways to get it onto your projector.

![What Gives People Feelings of Power meme: small bars for Money and Status, and a long bar for Changing the whole room's mood with one remote button](/images/blog/roku-ambient-projector/meme-power.webp)

## Home Assistant (optional)

Skip this if you don't run [Home Assistant](/blog/how-to-get-started-with-home-assistant/). Everything above works without it.

I wanted the vibes without having to think about it, which is how I think about all my [home automations](/blog/best-home-assistant-automations/). I don't want to press a button or open a dashboard. Smart home stuff should just run on its own. So at sunset, if I'm in the office, the projector turns on with the jellies and dims the office lights so the projection shows up. Once I've been gone for 15 minutes, it turns off. In winter the sun sets before I'm done working, so this happens almost every day.

<!-- V6: clip of the sunset turn-on (Joe films) -->

Under the hood, Home Assistant sends the projector one HTTP request per command, so the whole thing starts with a `rest_command`:

```yaml
rest_command:
  art_projector_ecp:
    url: 'http://<projector ip>:8060/{{ path }}'
    method: POST
```

I added it to my Home Assistant dashboard too, for the times I do want to change something. The color can follow my Hue lights, so if the office lights go pink, the jellies go pink too.

![The Art Projector section of my Home Assistant office dashboard: previous, pause and next buttons, Shuffle, Drift and Black scene buttons, a Color dropdown set to Follow lights, and picture tiles for 15 loops](/images/blog/roku-ambient-projector/home-assistant-projector-dashboard.webp)

_The projector controls on my office dashboard._

## More ways to use it

- **A party:** the lightning loop on a big wall with the sound on, or fireworks on a black sky.
- **Reading at night:** embers, turned down low.
- **A basement:** flip the black rule and use a bright window scene on purpose, for a view out of a window that isn't there.
- **Any Roku TV:** the app also works as a TV screensaver, so it can stand in for Aquatic Life.

![They Don't Know meme: a guy in a party hat stands alone by the wall thinking They don't know the projector art is an app I wrote, while both dancing couples are labeled We know](/images/blog/roku-ambient-projector/meme-theydontknow.webp)

## Build your own

You need a projector or TV you can install your own app on, some loops on your network, and a coding agent. I built mine with [Claude Code](https://claude.com/product/claude-code). The [Art Projector repo](https://github.com/JoeKarlsson/art-projector) has the setup steps if you'd rather do it by hand.

Install it with your own loops:

```text
Clone https://github.com/JoeKarlsson/art-projector and read its README.
Help me install it on my Roku [projector / TV] at [Roku IP]. Developer
mode is on and the password is in my .env.local. My loops are MP4s in
[folder or NAS share]; serve them over HTTP somewhere the Roku can reach,
write loops.txt, make two simple channel icons, and run deploy.sh.
```

Turn a video into a loop that floats on black:

```text
Turn [video file] into a 10-minute loop for a projector. Crush the blacks
so only the subject lights up (an ffmpeg curves filter), crop or pad so
the subject never touches the frame edge, crossfade the end into the start
so the loop point doesn't show, and encode H.264 at 3-4 Mbps. Drop the
audio unless I ask for it.
```

Wire it into Home Assistant:

```text
Add my Art Projector Roku app to Home Assistant. Add a rest_command that
POSTs to http://[Roku IP]:8060/{{ path }}, a script that starts a scene
by loop name, and an automation that turns the projector on at sunset
when [presence sensor] is on and off after the room is empty for 15 minutes.
Read the app's README for the ECP parameters; never put a raw : or / in
the query.
```

Build the same idea for Android TV or Google TV (I haven't built this one):

```text
I have a [projector] running [Android TV / Google TV]. Build an Android TV
app that plays a list of MP4 loops full screen on black, steps through
them with the remote's left and right buttons, and accepts the same
scene commands as https://github.com/JoeKarlsson/art-projector over a
small local HTTP server, so Home Assistant can drive it.
```

Next up is probably some generative art, which might bring that Raspberry Pi back after all. If you build one, send me a picture of what's on your ceiling.
