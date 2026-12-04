---
title: 'A tour of my recording setup in 2026, all on one standing desk that rolls'
seoTitle: 'My Recording Setup Tour for 2026'
date: 2026-11-09T10:24:19Z
slug: 'recording-setup-tour'
description: 'A tour of my home recording setup: Sony ZV-E10, teleprompter and mic on one rolling desk, a Home Assistant recording mode, and lighting I got wrong twice.'
categories: ['Life', 'Homelab']
tags:
  [
    'video production',
    'recording setup',
    'teleprompter',
    'Home Assistant',
    'lighting',
    'Sony ZV-E10',
  ]
tldr: 'My whole recording setup lives on one FlexiSpot standing desk on casters: a Sony ZV-E10 behind an Elgato Prompter on one Elgato arm, a Wave:3 mic on another, a softbox on a stand and a NEEWER spotlight on a tripod. One Thunderbolt 5 cable connects my laptop to the camera, mic and prompter, one smart switch powers it, and telling Home Assistant "I''m recording" sets up the room. It cost about $2,700 at November 2026 prices. Lighting was the hard part: a ring light blew me out, and going dark and moody made the image fall apart. What worked was lighting my face first and adding the mood around it.'
faq:
  - question: 'Should I light my face or the room first for video?'
    answer: 'Your face first. A ring light blew my face out, and a dark, moody room made the footage noisy and soft. What worked was a softbox on my face until the camera got a clean image, then colored lights and a gelled spotlight behind me for the mood.'
  - question: 'Can a mic arm hold a camera and a teleprompter?'
    answer: "On paper, yes. The Elgato Wave Low Profile arm is rated for 2 kg, and my Elgato Prompter (0.69 kg) plus a Sony ZV-E10 with its kit lens (about 0.45 kg) fit under that. It still sags and needs readjusting now and then, so I'd use an arm built to hold a camera next time."
  - question: 'How does Home Assistant set up the room for recording?'
    answer: 'I say "I''m recording" to my Home Assistant voice assistant. An Assist automation runs a script that turns on the recording desk''s smart plug, sets a Hue scene, pauses every media player, turns off the TVs, mutes the office voice assistant and turns on my 3D printer for its LEDs.'
heroImage: '/images/blog/recording-setup-tour/thumb-c56a7b2b.webp'
heroAlt: 'A cameraman filming with a hand-held movie camera'
updatedDate: 2026-11-12
corrections:
  - date: 2026-11-12
    note: 'The TL;DR said one Thunderbolt 5 cable connects everything. It connects the camera, mic and prompter, not the lights.'
marginNotes:
  - type: 'term'
    at: 'clean HDMI out'
    text: "the camera's feed without its menus, focus boxes and battery icon, so the Mac gets just the picture."
    term: 'Clean HDMI'
  - type: 'aside'
    at: 'read a script while looking straight into the lens'
    text: 'Keep the prompter text to three or four words a line, centered over the lens. With a wide column my eyes sweep on every line, and viewers notice.'
  - type: 'term'
    at: 'calls it an expander'
    text: "it turns the mic down whenever my voice drops below a set level, so the room's hum fades out instead of cutting off hard."
    term: 'Expander'
  - type: 'term'
    at: 'a soft film LUT'
    text: 'a file that maps every color in the footage to a new one, so a whole grade goes on in one step.'
    term: 'LUT (lookup table)'
  - type: 'update'
    at: 'I plug in one Thunderbolt 5 cable'
    text: 'Corrected: the summary first said this cable runs everything. It carries the camera, mic and prompter. The lights run on the smart plug.'
    date: 'Nov 12'
  - type: 'see'
    at: 'My Prusa has great LEDs'
    text: "It hasn't always been a prop. I printed the pots for my postcard-rack planter tower on it."
    post: 'from-digital-design-to-real-world-object-creating-a-3d-printed-postcard-planter-rack'
  - type: 'exhibit'
    at: 'the two costs most people could skip'
    text: 'Together the dock and desk cost $865, the same as the camera, and about a third of the $2,707 total.'
heroVideo: '/images/blog/recording-setup-tour/archival-a7030441.mp4'
mastheadImage: '/images/blog/recording-setup-tour/archival-a7030441.webp'
---

My whole recording setup lives on one standing desk that rolls. When I'm done, I push it into the corner. Most of the gear went together without much trouble, but lighting took weeks of experimenting, and I'm still working on it.

Here's a quick tour:

<video data-autoplay-in-view data-phone-still loop muted playsinline controls preload="none" data-poster="/images/blog/recording-setup-tour/tour-poster-wide.webp" width="1920" height="1080" src="/images/blog/recording-setup-tour/tour.mp4" aria-label="A one-minute tour of my recording desk, with burned-in captions: I show the single cable into my laptop, the camera behind the teleprompter, the mic, the lights I reposition, and how the whole desk moves around my small recording nook">
</video>

For years my videos were selfies on my iPhone or a webcam in the living room. I'd talk, trim the ends on my phone, and post it the same day. That's fine for a quick take. Then I started recording a lot more video for work at CData, and those needed to look and sound professional. One of the first I made at this desk was a walkthrough of [ChatGPT dots](/blog/how-to-use-chatgpt-dots/) in October.

## One desk on wheels

I had four goals for this setup:

- **Make recording as easy as possible:** walk over, plug in, start.
- **Move the whole rig to find a better shot** without unclamping anything.
- **Keep it a usable desk** when I'm not recording.
- **Get it out of the way** when I'm done.

<video data-autoplay-in-view data-phone-still loop muted playsinline controls preload="none" data-poster="/images/blog/recording-setup-tour/working-at-desk.webp" width="1280" height="720" src="/images/blog/recording-setup-tour/working-at-desk.mp4" aria-label="Me working on my laptop at the recording desk, shot from a tripod in the corner, with the spotlight in the foreground and the LED panel lit behind the desk"></video>

_When I'm not recording, it's a normal desk._

The space is a small nook off my office, so the whole thing had to be compact. I didn't want a studio that took over the room, or a camera on a tripod that I'd have to reframe every time it got bumped.

So the camera, teleprompter and mic clamp to one desk: a [FlexiSpot E6 MAX](https://www.amazon.com/dp/B0HCNVWH1D), 48 by 24 inches, on FlexiSpot's W1 casters. The camera and teleprompter sit on one arm and the mic sits on the other, so when I roll the desk two feet to the left, the shot comes with it. The lights don't clamp. The softbox is on a light stand and the spotlight is on a lightweight tripod, so they're easy to drag along after the desk.

![My recording desk from the front: an acacia standing desk under kitchen cabinets with a green cutting mat, a gridded softbox on a stand at the left, a mic on a low-profile arm, and a camera behind a teleprompter on a second arm at the right](/images/uses/recording-studio-front.webp)
_Pushed back into its corner of the nook, with a painting drying on the mat._

## Camera, prompter and mic

The camera is a **Sony ZV-E10** with the 16-50mm kit lens. It sits behind an [Elgato Prompter](https://www.elgato.com/us/en/p/prompter), so I can read a script while looking straight into the lens. I run the script in [FollowSpot](/work/followspot/), the teleprompter app I wrote that [follows my voice](/blog/followspot-local-whisper-teleprompter/), with a live camera feed on the Prompter so I can see myself while I read.

![The Sony ZV-E10 seen from behind, mounted behind the Elgato Prompter's hood on the arm, over the green cutting mat](/images/blog/recording-setup-tour/camera-behind-prompter.webp)

_The ZV-E10 from behind, tucked into the Prompter's hood._

Two cheap accessories made the camera usable for this:

- **An [Elgato Cam Link 4K](https://www.elgato.com/us/en/p/cam-link-4k)** takes the camera's clean HDMI out and hands it to my Mac as a video source.
- **A [Kimaru dummy battery](https://www.amazon.com/dp/B08BCRSV4H)** runs the camera off wall power. A real NP-FW50 doesn't last long, and I don't want to find that out halfway through a take.

The camera and Prompter ride on an [Elgato Wave Low Profile arm](https://www.elgato.com/us/en/p/wave-mic-arm-lp), which is asking a lot of a mic arm. Elgato rates it for 2 kg. The Prompter is 0.69 kg and the camera with its kit lens is about 0.45 kg, so it's inside the rating on paper, but the arm sags a little. I have to readjust it now and then, and it has held for a couple of months.

The second Low Profile arm holds an [Elgato Wave:3](https://www.elgato.com/us/en/p/wave-3) (the MK.2) in Elgato's shock mount. I went with Elgato because I already had a Wave:3 at my main desk, and both mics show up in the same Wave Link software, so the audio chain is the same at either desk.

I'm not an audio guy, so this part has been a learning curve. What I wanted was a voice that sounds rich, deep and full. Here's where the MK.2 is set right now, after a lot of fiddling:

- **Gain at 8 out of 40**, locked, with Clipguard on so a loud laugh doesn't clip.
- **The 120 Hz low cut on**, to drop desk thumps and room rumble.
- **A noise gate** (Wave Link calls it an expander) at -44 dB, so the room goes quiet between sentences.
- **EQ:** +3.25 dB around 227 Hz for warmth, -3 dB around 860 Hz to take out the boxy sound, and +1.75 dB around 10 kHz for a little clarity.
- **Bettermaker all the way up, and Voice Focus on.** The compressor is set up but switched off.

I set both clips below to the same loudness. The first is a TikTok from my phone days, recorded on my iPhone with a small clip-on mic:

<audio controls preload="none" src="/images/blog/recording-setup-tour/audio-before-phone.m4a" aria-label="Audio from a phone-era TikTok, recorded on an iPhone with a clip-on mic"></audio>

<!-- vale JoeKarlsson.FillerWords = NO -->

_"Yes, I totally agree. Your stack can really affect the programming languages you use. No language is better than another. It depends on the project and what you're trying to solve and what your needs are."_

<!-- vale JoeKarlsson.FillerWords = YES -->

The second is the Wave:3 MK.2 on the recording desk, from the ChatGPT dots video, before any editing:

<audio controls preload="none" src="/images/blog/recording-setup-tour/audio-after-wave3.m4a" aria-label="Audio from the ChatGPT dots video, recorded on the Wave:3 MK.2 at the recording desk"></audio>

_"The apps your job runs on, and right now, it can't see any of them. Let's fix that now. Today, I'm going to connect a dot to hundreds of apps with a single plugin."_

## Light your face first

I figured lighting would be easy: buy a light, point it at my face, done.

![A glowing ring light with a small teleprompter screen in its center stands behind a desk, with an open laptop in front showing a camera preview.](/images/blog/recording-setup-tour/the-ring-light-setup-i-gave.webp 'margin: The ring light setup I gave up on, September 2026.')

I started with a ring light, and it blew my face out, with everything flat and evenly bright.

I wanted the opposite: a dark, moody room full of colored LEDs, with my face sharp in the middle of it. So I turned everything down, and the image went to hell. When I recorded too dark, the camera had less light to work with, the picture got noisy and soft, and the compression turned my face to mush.

Ungraded clips from August to October:

<video data-autoplay-in-view data-phone-still loop muted playsinline controls preload="none" data-poster="/images/blog/recording-setup-tour/lighting-1-webcam-aug.webp" width="1280" height="720" src="/images/blog/recording-setup-tour/lighting-1-webcam-aug.mp4" aria-label="Late August, the webcam era: me in a hat and headphones in my bright living room, lit flat by daylight from a window"></video>

_August: a webcam in the living room, with lots of light and no mood._

<video data-autoplay-in-view data-phone-still loop muted playsinline controls preload="none" data-poster="/images/blog/recording-setup-tour/lighting-2-first-studio-oct.webp" width="1280" height="720" src="/images/blog/recording-setup-tour/lighting-2-first-studio-oct.mp4" aria-label="Mid-October, my first take on the new desk: the room is deep blue, an orange spotlight hits the wall, and my face is dark and soft"></video>

_October 15: plenty of mood, and my face is the darkest thing in the frame._

<video data-autoplay-in-view data-phone-still loop muted playsinline controls preload="none" data-poster="/images/blog/recording-setup-tour/lighting-3-dots-oct.webp" width="1280" height="720" src="/images/blog/recording-setup-tour/lighting-3-dots-oct.mp4" aria-label="Late October, the ChatGPT dots video: a softbox lights my face warm and even, with the dark blue room and an orange spotlight on the wall behind me"></video>

_October 30: the softbox on my face, and the mood behind me._

The fix was to stop treating the face and the mood as one problem. The ring light is gone. A [NEEWER softbox](https://www.amazon.com/dp/B0CJM6G7JR) is my key light now, and it's there to light my face well enough that the camera is happy. The mood comes from everything behind me: colored LEDs, the 3D printer's lights, and a [NEEWER FL20 spotlight](https://www.amazon.com/dp/B0H38M1N96) with a colored gel that I move around to throw a hard pool of orange on the wall.

![Khaby Lame Shrug meme: Khaby Lame straight-faced next to 'Weeks of colored LEDs, gels and film LUTs to fix my muddy footage', then shrugging with open palms next to 'Turn on the softbox'](/images/blog/recording-setup-tour/meme-khaby-lame-shrug.webp)

![Wide shot of the recording nook from the corner: the spotlight on its tripod in the foreground, the orange chair, the desk with the LED panel and the Prompter, plants and a striped rug](/images/blog/recording-setup-tour/nook-wide.webp)

_The nook from the corner, with the spotlight on its tripod in front._

On the camera, I'm still experimenting, but right now it's in aperture priority, recording XAVC S 4K at 25p and 60 Mbps, with SteadyShot on. Aperture priority lets the camera pick the shutter speed and ISO, which is part of why underexposing went so badly: when there wasn't enough light, the camera made up the difference with gain.

My footage also looks a little stuttery, and I think 25p is why. 25 frames a second doesn't divide evenly into the 30 and 60 fps that everything downstream of the camera runs at, so frames get repeated unevenly. At 25p the camera also tends to pick a 1/50 shutter, which can flicker under 60Hz LED lighting here in the US. Next I'm switching the camera to NTSC and shooting 30p at 1/60, which I haven't tested yet.

In editing, I grade the camera track with a soft film LUT in [Screencast Director, the screen recorder I built that drafts the edit for me](/blog/screencast-director-screen-recorder/).

![Buff Doge vs. Cheems meme: a muscular Buff Doge labeled 'Me shooting a video on my iPhone in 5 minutes' next to a small crying Cheems labeled 'Me with a teleprompter, a softbox and a 4K camera, still adjusting the lights'](/images/blog/recording-setup-tour/meme-buff-doge-cheems.webp)

## One cable and one switch

The laptop side is one cable. An [Anker Prime TB5 dock](https://www.amazon.com/dp/B0DSVVJXK5) lives on the recording desk, and the Cam Link, the Wave:3 and the Prompter all plug into it. When I walk over with my laptop, I plug in one Thunderbolt 5 cable, and I get the camera, the mic, the prompter screen and up to 140W of charging.

The power side is one switch. Everything on the desk plugs into a single [Sengled smart plug](https://www.amazon.com/dp/B092DBFFBY), an energy-monitoring plug that Home Assistant controls. With everything on, the plug has never read more than about 112W, well under its 1800W rating.

![How the recording desk is wired. My laptop connects to an Anker Prime TB5 dock with one Thunderbolt 5 cable, both ways. The Cam Link 4K and the Wave:3 MK.2 send video and audio into the dock, and the dock drives the Elgato Prompter screen. The Sony ZV-E10 feeds the Cam Link over HDMI. The dock, the camera on its dummy battery, the softbox and the spotlight all sit on one Sengled smart plug that Home Assistant switches, and it has never read more than about 112W.](/images/blog/recording-setup-tour/one-cable-one-plug.svg)

## Recording mode in Home Assistant

I start recording mode by voice. I say "I'm recording" to the [Home Assistant voice assistant](/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/) in my office, and an Assist automation catches it:

```yaml
triggers:
  - trigger: conversation
    command:
      - '(start|begin|activate|turn on) recording [mode]'
      - "(i'm|im|i am) recording"
      - 'set up [for] recording'
actions:
  - action: script.turn_on
    target:
      entity_id: script.office_recording_mode_on
  - set_conversation_response: 'Recording mode activated. Lights are set, media is paused, and distractions are off. Good luck!'
```

The script it runs does the rest:

- **Turns on the desk's smart switch**, so the camera, dock and lights power up.
- **Sets a Hue scene** called Video Recording for the room lights.
- **Pauses every media player** in the house and turns off both TVs in the great room.
- **Mutes the office voice assistant**, so it doesn't wake up mid-take while I read a script out loud.
- **Turns off the office subwoofer.**
- **Turns on the 3D printer**, though not to print anything. My Prusa has great LEDs, and it looks good glowing on the shelf behind me, so it's a prop now.

![A paper-collage animation on a black field: black-and-white cut-outs of my camera behind its teleprompter and my spotlight land on either side, then my orange Prusa 3D printer swoops into the middle in full color, and the words It's a prop now set in above it](/images/blog/recording-setup-tour/its-a-prop-now.svg)

With the voice assistant muted, I don't turn it off by voice. My Home Assistant dashboard is always open on my laptop, so when I'm done I flip the Recording toggle there, and a second script unmutes the voice assistant and cuts power to the desk. My [Meeting Mode](/blog/best-home-assistant-automations/) handles video calls on its own, triggered by the Mac's camera, so recording mode is only for the big setup.

## What it costs: about $2,700

These are prices as of November 2026.

| Gear                                    |      Price |
| --------------------------------------- | ---------: |
| Sony ZV-E10 with 16-50mm lens (bundle)  |       $865 |
| Kimaru NP-FW50 dummy battery            |        $26 |
| Elgato Cam Link 4K                      |        $86 |
| Elgato Prompter                         |       $300 |
| Elgato Wave Low Profile arm (2 at $100) |       $200 |
| Elgato Wave:3 MK.2                      |       $170 |
| Elgato shock mount                      |        $40 |
| Anker Prime TB5 dock                    |       $350 |
| NEEWER NS4S softbox                     |        $36 |
| SMALLRIG light stand                    |        $35 |
| NEEWER FL20 spotlight                   |        $39 |
| FlexiSpot E6 MAX 48x24 + W1 casters     |       $515 |
| Sengled smart plug (4-pack, I use one)  |        $45 |
| **Total**                               | **$2,707** |

The dock and the desk are the two costs most people could skip, and the dock ($350) and the desk ($515) come to $865 of that $2,707. A desk you already own and a cable per device work fine, as long as you don't mind plugging in four things and leaving the rig where it is.

## What I'd change

The first thing I'd change is the camera arm, because it drifts. The upgrade I'm looking at is Elgato's [Wave Mic Arm Pro](https://www.markertek.com/product/ego-wavemicarmpr/elgato-wave-mic-arm-pro-360-degree-low-profile-microphone-boom-arm-with-gas-spring-suspension-black). Retailers list it at 3 kg with 75 cm of reach, which leaves real headroom for my roughly 1.1 kg of camera and Prompter, and it still swings out of the way like the arm it replaces. The Low Profile arm would go back to holding only the mic. Elgato's [Master Mount L](https://www.markertek.com/product/ego-10aab9901/elgato-master-mount-l-multi-stand-mount-modular-rigging-system-for-lights-cameras-and-elagato-prompter), a rigid desk-clamped pole, couldn't sag at all, but I'd lose the swing-away.

The second is the lighting, which isn't finished. Next I want a better softbox in front of my face, so the light wraps around a bit more instead of coming from one side.

It works for what I need right now. The rest of my gear, from the main desk to the keyboard, is on [my uses page](/uses/).
