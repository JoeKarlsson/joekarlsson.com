---
title: 'My Whole Recording Setup Is One Desk on Wheels'
seoTitle: 'My Recording Setup Is One Desk on Wheels'
date: 2026-11-19T08:00:00Z
slug: 'my-recording-setup-is-one-desk-on-wheels'
description: 'My whole recording setup lives on one desk on wheels: one cable to plug in, one sentence to set up the room, and the lighting I got wrong twice.'
recapOf: 'recording-setup-tour'
cardPhoto: '/images/blog/recording-setup-tour/nook-wide.webp'
cardPhotoAlt: "Joe's recording nook: the rolling desk with its green cutting mat and mic arm, an orange chair, an LED panel on a stand, and a 3D printer glowing on the shelf"
heroImage: '/images/newsletter/my-recording-setup-is-one-desk-on-wheels/card-ce3f7102.webp'
heroAlt: "Works on My Machine card for My Whole Recording Setup Is One Desk on Wheels, with Joe's recording nook: the rolling desk with its green cutting mat and mic arm, an orange chair, an LED panel on a stand, and a 3D printer glowing on the shelf framed in a pink crayon box"
marginNotes:
  - type: aside
    at: read a script while looking straight into the lens
    text: Keep the prompter text to three or four words a line, centered over the lens. With a wide column my eyes sweep on every line, and viewers notice.
  - type: term
    at: I shoot in aperture priority
    term: Aperture priority
    text: I set the aperture and the camera picks the shutter speed and ISO, so in a dark room it raises the gain on its own.
  - type: see
    at: the settings took a lot of fiddling
    text: My Wave:3 settings, with before-and-after audio from my phone and the mic, are in the full tour.
    post: recording-setup-tour
  - type: see
    at: My Prusa has great LEDs
    text: It hasn't always been a prop. I printed the pots for my postcard-rack planter tower on it.
    post: from-digital-design-to-real-world-object-creating-a-3d-printed-postcard-planter-rack
  - type: exhibit
    at: the two costs most people could skip
    text: Together the dock and desk cost $865, the same as the camera, and about a third of the $2,707 total.
---

In August my work videos were webcam selfies in the living room. Now I roll a desk out of the corner, say "I'm recording," and the camera, lights and teleprompter come on by themselves. It cost about $2,700, and the lighting took three tries.

![Three ungraded stills of me on camera flipping by: August, a webcam in my bright living room lit flat by the window; October 15, a deep blue room with my face dark and soft; October 30, a softbox lighting my face warm and even with the blue room and an orange spotlight behind me](/images/newsletter/my-recording-setup-is-one-desk-on-wheels/lighting.gif)

_Ungraded, three months apart: a webcam in August, my first try at a moody room on October 15, and the fix on October 30._

If you record demos, talks or explainers for work, two things are worth copying: light your face before you light the room, and put the rig on wheels so setting up means plugging in one cable.

I started recording a lot more for my job at CData, like [this walkthrough of ChatGPT dots](https://www.joekarlsson.com/blog/how-to-use-chatgpt-dots/), and phone videos stopped cutting it. [The full post](https://www.joekarlsson.com/blog/recording-setup-tour/) has a one-minute video tour, before-and-after audio, my mic and camera settings, the Home Assistant YAML and the parts list with prices.

## Why it's on wheels

I wanted recording to be as easy as walking over and plugging in. I also wanted to move the whole rig to find a better shot without unclamping anything, and to have a normal desk the rest of the time. What I didn't want was a camera on a tripod that I'd have to reframe every time it got bumped.

So the camera, prompter and mic clamp to a [FlexiSpot standing desk](https://www.amazon.com/dp/B0HCNVWH1D) on casters. When I roll the desk two feet to the left, the shot comes with it, and the lights on their stands are easy to drag along after it. When I'm done, I push it back into the corner of the nook off my office.

![My recording desk from the front: an acacia standing desk under kitchen cabinets with a green cutting mat, a gridded softbox on a stand at the left, a mic on a low-profile arm, and a camera behind a teleprompter on a second arm at the right](/images/uses/recording-studio-front.webp)

_With a painting drying on the mat._

## Camera, prompter and mic

![The ZV-E10 from behind, tucked under the Prompter's hood.](/images/blog/recording-setup-tour/camera-behind-prompter.webp "margin: The ZV-E10 from behind, tucked under the Prompter's hood.")

The camera is a Sony ZV-E10 behind an [Elgato Prompter](https://www.elgato.com/us/en/p/prompter), so I can read a script while looking straight into the lens. The script runs in [FollowSpot](https://www.joekarlsson.com/blog/followspot-local-whisper-teleprompter/), the teleprompter app I wrote that follows my voice. A Cam Link 4K turns the camera into a video source on my Mac, and a dummy battery runs it off wall power, because a real battery doesn't last long and I don't want to find that out halfway through a take.

The camera and Prompter hang off an Elgato Wave Low Profile arm, which is asking a lot of a mic arm. It's inside the weight rating, but it sags a little and I readjust it now and then. A second arm holds an [Elgato Wave:3](https://www.elgato.com/us/en/p/wave-3). I'm not an audio guy, so the mic has been a learning curve. I wanted a voice that sounds rich, deep and full, and the settings took a lot of fiddling.

## Light your face first

I figured lighting would be easy: buy a light, point it at my face, done.

I started with a ring light, and it blew my face out, everything flat and evenly bright. What I wanted was the opposite: a dark, moody room full of colored LEDs, with my face sharp in the middle of it. So I turned everything down, and the image went to hell. That's the October 15 frame up top, where my face is the darkest thing in the shot. I shoot in aperture priority, which is part of why that went so badly: when there wasn't enough light, the camera made up the difference with gain. The picture got noisy and soft, and the compression turned my face to mush.

The fix was to stop treating my face and the mood as one problem. A [softbox](https://www.amazon.com/dp/B0CJM6G7JR) lights my face well enough that the camera is happy, and the mood comes from everything behind me: colored LEDs, my 3D printer's lights, and a cheap spotlight with a colored gel that throws a pool of orange on the wall.

Bright enough means the camera gets a clean image at a low ISO. Color and shadows go in after that.

![Buff Doge vs. Cheems meme: a muscular Buff Doge labeled 'Me shooting a video on my iPhone in 5 minutes' next to a small crying Cheems labeled 'Me with a teleprompter, a softbox and a 4K camera, still adjusting the lights'](/images/blog/recording-setup-tour/meme-buff-doge-cheems.webp)

## One cable and one switch

The camera, the mic and the prompter screen all plug into a Thunderbolt dock on the desk, so my laptop plugs in with one cable. Everything on the desk runs off one smart plug.

![How the recording desk is wired: my laptop connects to an Anker Prime TB5 dock with one Thunderbolt 5 cable. The Cam Link 4K and the Wave:3 MK.2 send video and audio into the dock, and the dock drives the Elgato Prompter. The Sony ZV-E10 feeds the Cam Link over HDMI. The dock, the camera, the softbox and the spotlight all sit on one smart plug that Home Assistant switches.](/images/blog/recording-setup-tour/one-cable-one-plug.svg)

Then I say "I'm recording" to my Home Assistant voice assistant, and the room sets itself up. It powers on the desk, sets a Hue scene, pauses every media player in the house, turns off the TVs, and mutes the office voice assistant so it doesn't wake up while I read a script out loud. It also turns on my 3D printer, though not to print anything. My Prusa has great LEDs, and it looks good glowing on the shelf behind me.

## What it cost and what I'd change

The whole setup was about $2,700 at November 2026 prices. The desk and the dock are the two costs most people could skip, as long as you don't mind plugging in four things and leaving the rig where it is.

The first thing I'd change is the camera arm. I'm looking at Elgato's Wave Mic Arm Pro, which retailers list at 3 kg against my roughly 1.1 kg of camera and Prompter, so the low-profile arm can go back to holding only the mic. Then a better softbox, so the light wraps around my face a bit more instead of coming from one side.

For now it works great for what I need, and the desk and the dock are the last things I'd give up.

<a class="button" href="https://www.joekarlsson.com/blog/recording-setup-tour/">Read the full tour</a>
