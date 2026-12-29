---
title: 'I Replaced Alexa with a Dumber Voice Assistant (But at Least It’s Private)'
seoTitle: 'I Replaced Alexa with a Private Assistant'
date: 2025-06-18
slug: 'i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private'
description: 'I swapped every Alexa in my house for Home Assistant Voice Preview Edition: what works, where it hears worse than Alexa, and how my family took it.'
categories: ['Homelab']
heroImage: '/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/thumb-c35da1a2.webp'
heroAlt: 'A family together in their living room'
contentNotice: false
tldr: 'I replaced all my Alexa devices with Home Assistant Voice Preview Edition for privacy. It works great for smart home control once you invest weeks rebuilding every automation, but voice recognition is way worse than Alexa and family adoption has been rough.'
updatedDate: 2026-11-12
corrections:
  - date: 2026-11-12
    note: "I removed two stats I couldn't back up: 40%+ word error rates in other languages, and 10-90% failure rates for voice announcements."
marginNotes:
  - type: 'update'
    at: 'completely replacing my Amazon Alexa ecosystem'
    text: 'There are four of them in the house now.'
    date: 'Nov 2026'
  - type: 'term'
    at: 'XMOS audio processing'
    text: 'the XU316 audio chip. It cancels echo, removes steady background noise and evens out volume before the device listens.'
    term: 'XMOS'
  - type: 'update'
    at: 'custom wake words are on the roadmap'
    text: "Since Home Assistant 2025.10, each satellite can run two wake words, each with its own pipeline. I haven't wired up a second one yet."
    date: 'Oct 2025'
  - type: 'update'
    at: 'connecting my local Ollama LLM server'
    text: 'The whole pipeline runs on a GPU in my rack now. Wake word to spoken reply takes 2-3 seconds, and the cloud only answers when Ollama is down.'
    date: 'Apr 2026'
  - type: 'quote'
    at: 'Setup complexity remains prohibitive for mainstream users'
    text: 'it is more likely to make me want to throw away this whole thing and light it on fire.'
    by: 'swyx, Home Assistant Voice Preview is an unusable mess, January 2025'
    url: 'https://www.swyx.io/home-assistant-struggles'
  - type: 'update'
    at: 'testing WiiM smart speakers'
    text: 'A WiiM Pro plays music in my office now. It shows up in Home Assistant and plays from my own music server.'
    date: 'Nov 2026'
  - type: 'see'
    at: 'handles my personal music collection beautifully'
    text: 'Why I still find music on Apple Music and file the keepers into Navidrome by hand.'
    post: 'self-hosted-music-still-sucks-in-2026'
heroVideo: '/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/archival-d86efc35.mp4'
mastheadImage: '/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/archival-d86efc35.webp'
---

After five years of building automations in [Home Assistant](https://www.home-assistant.io/) (I wrote about [how I first got started with Home Assistant](/blog/how-to-get-started-with-home-assistant/) a while back), I finally pulled the trigger on something I’d been contemplating for months: completely replacing my Amazon Alexa ecosystem with Home Assistant’s Voice Preview Edition. Recent privacy changes from Amazon were the final straw, but what I discovered during this migration was both more challenging and more technically satisfying than I anticipated.

## Why I switched

Amazon’s recent privacy policy changes around voice data collection finally pushed me over the edge. The idea of having always-on recording devices throughout my home, feeding data to advertising algorithms, became increasingly uncomfortable. Home Assistant’s Voice Preview Edition promised local processing, open-source transparency, and complete data ownership, exactly what I was looking for. [[Home Assistant](https://www.home-assistant.io/voice-pe/)]

![Hand holding a smart home voice assistant device with black cat watching](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/IMG_2349-1024x576.webp)

The $59 device ($69 now) has dual microphones, XMOS audio processing, and an ESP32-S3 chip that can handle local wake word detection. [[The Pi Hut](https://thepihut.com/products/home-assistant-voice-preview-edition)] It includes a physical mute switch that actually cuts power to the microphones.

## Setup

The physical setup was surprisingly straightforward. The Voice Preview Edition connected to my existing Home Assistant instance within minutes, and the initial device registration worked flawlessly. The build quality impressed me, the audio processing hardware rivals devices costing significantly more, and the LED feedback ring provides clear visual status indicators. [[Home Assistant](https://www.home-assistant.io/voice_control/)]

However, I quickly discovered that “working” and “working well” are very different things for voice assistants. The default wake word detection had maybe a 50% success rate from across the room, and voice recognition accuracy felt inconsistent at best. Alexa was good at picking up my voice when the TV was on, or if I was listening to a podcast. Home Assistant Voice struggles in this department.

## “Okay Nabu” proves problematic

Our first problem was the wake word. My partner has been struggling terribly with remembering the wake word “Okay Nabu.” I don’t blame her, it’s not exactly intuitive. We’d been using “OK Computer” for years with our previous setup, and breaking that muscle memory has proven nearly impossible.

“I keep saying ‘OK Computer’ and nothing happens,” she told me last week, clearly frustrated. “Why can’t we just use something normal?”

The system supports three wake words: “Okay Nabu,” “Hey Jarvis,” and “Hey Mycroft,” but none feel natural after years of established patterns. [[Home Assistant Community](https://community.home-assistant.io/t/home-assistant-voice-pe-wake-word/814502)] I know custom wake words are on the roadmap, but I wish they were available now. This seemingly small issue has become one of the biggest barriers to family adoption.

The effective detection range compounds the problem. Unlike our old setup that worked reliably from across large rooms, the Voice Preview Edition often requires being within 1-2 meters and speaking clearly. My partner finds herself walking closer to the device and raising her voice, which feels unnatural compared to casual voice interactions we’d grown accustomed to.

## Rebuilding every automation from scratch

This is where my expectations collided with reality. I naively assumed that migrating from Alexa would involve some configuration tweaking and maybe updating a few device names, especially since I already used Home Assistant scripts for all of my Alexa automation. Instead, I found myself rebuilding every single voice command as a custom Home Assistant automation.

![Home Assistant automations list showing voice assist commands](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/image-840x1024.webp)

“Can’t you just copy the settings from Alexa?” my partner asked during week two of my automation development marathon. The answer, unfortunately, was no. Alexa’s natural language processing had spoiled us both. Commands like “turn on the living room lights” or “play some jazz music” worked reliably with minimal setup. Home Assistant’s voice system, by contrast, requires explicit automation creation for every interaction pattern you want to support.

![A paper-collage animation on a cream field: my wall switch lands in pink next to an old label maker, then label strips shoot out one after another, kill the lights, shut off the lights, power down the lights, cut the lights, lights out, switch off the lights, darken the room, go dark, faster and faster until only a corner of the switch shows, and the words 40 ways to say off land on top](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/forty-ways-to-say-off.svg)

Here’s an example of what I had to build for basic light control. This automation handles dozens of different voice commands for a single room:

```yaml
alias: Assist - Lights - Comprehensive Room Aware Control
description: >
  Controls lights in the room with voice commands for turning on/off, dimming,
  brightening, and activating reading, nightlight, vaporwave, and red alert scenes.
triggers:
  - command:
      - turn off the lights
      - lights off
      - kill the lights
      - shut off the lights
      - power down the lights
      - cut the lights
      - lights out
      - switch off the lights
      - darken the room
      - go dark
      # ... continues for 40+ variations
    trigger: conversation
actions:
  - variables:
      device_area: '{{ area_id(trigger.device_id) }}'
      lights_in_area: |
        {{ expand(area_entities(device_area))
           | selectattr('domain','equalto','light')
           | map(attribute='entity_id')
           | reject('equalto', 'light.elgato_key_light')
           | reject('equalto', 'light.elgato_ring_light')
           | list }}
```

What started as a weekend project turned into weeks of automation development. Every room needed its own variation, every device type required custom logic, and every family member’s preferred phrasing had to be anticipated and programmed.

![The Alexa app's routines list: reboot the printer, good morning, good night, shut it down, clean, movie mode](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/alexa-routines.webp)

_What I had to rebuild: my Alexa routines in December 2019._

“Are you still working on that voice thing?” became a running joke in our household.

The intensive automation development process forced me to architect better systems than I’d ever built with Alexa. Instead of relying on Amazon’s black-box natural language processing, I created variable-driven templates that scale across multiple rooms and device types. [[Home Assistant](https://www.home-assistant.io/voice_control/best_practices/)]

The automation above dynamically detects which room the voice command originated from and targets only the lights in that area. This level of context awareness was impossible to achieve reliably with Alexa’s more limited automation capabilities. I developed similar patterns for music control, calendar queries, and climate control. Each automation became a reusable template that could be applied to new rooms or device types with minimal modification.

The Home Assistant community has developed sophisticated blueprints for common voice automation patterns that provide excellent starting points. [[Home Assistant Community](https://community.home-assistant.io/t/blueprints-for-voice-commands-weather-calendar-music-assistant/838071)] These blueprints saved me probably 20+ hours of development time once I discovered them.

## ChatGPT

One of the most pleasant surprises was how straightforward the ChatGPT integration proved to be. Home Assistant’s OpenAI Conversation integration requires only an API key and basic configuration. [[Home Assistant](https://www.home-assistant.io/integrations/openai_conversation/)] The setup took maybe 15 minutes, and my voice assistant could handle general knowledge questions, creative tasks, and complex reasoning that the default local processing couldn’t manage.

“Wait, it can actually answer questions now?” my partner asked when I demonstrated asking about the weather forecast and getting a detailed response. The difference was night and day compared to the limited local processing capabilities.

I also experimented with connecting my local Ollama LLM server, which worked well for privacy-sensitive queries but introduced noticeable latency. [[Peyanski](https://peyanski.com/home-assistant-chatgpt-integration/)] The hybrid approach, using local processing for home automation and ChatGPT for everything else, proved most practical.

The streaming response capability impressed me most. Unlike Alexa’s sometimes clunky responses, ChatGPT integration provides natural, conversational answers. The cost remains reasonable for typical household usage. At the time, GPT-3.5-turbo ran about $2-5 a month for moderate use.

## Audio

The speaker was the next problem. The Voice Preview Edition’s audio output quality was, frankly, terrible. The built-in speaker works fine for system notifications, but any serious audio playback, music, podcast responses, or extended ChatGPT answers, sounded tinny and unclear.

“Why does it sound like it’s coming from a tin can?” my partner asked during one of our first music tests.

This forced me down an unexpected rabbit hole that’s become its own multi-month project. Initially, I connected external speakers via the 3.5 mm output, but that created configuration challenges around audio routing and volume control. [[Smart Home Junkie](https://www.smarthomejunkie.net/enhancing-voice-assistant-integrate-an-external-speaker-using-esphome/)]

![A round Echo Spot playing a song beside a JBL speaker on a wooden nightstand](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/echo-spot-jbl.webp)

_Even the Echo needed a better speaker. October 2020._

That led me into the world of self-hosted music solutions. I’m currently experimenting with [Music Assistant](https://www.music-assistant.io/installation/) as the audio coordinator, [Navidrome](https://www.navidrome.org/) for my personal music library, and a [Lyrion Squeezebox server](https://lyrion.org/) for multi-room audio. I’ve been testing WiiM smart speakers as potential endpoints, but I haven’t landed on anything definitive yet.

“So now you’re rebuilding our entire music system too?” my partner asked when she saw me researching yet another audio protocol.

Each solution solves different problems but creates new ones. Music Assistant provides excellent Home Assistant integration but requires learning another interface. Navidrome handles my personal music collection beautifully but doesn’t connect to streaming services. The WiiM speakers sound great but add another layer of complexity to an already complex system.

![An old brown wall plate with two brass sockets labeled radio aerial and radio ground](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/radio-wall-plate.webp)

_My house was already wired for audio once._

![Four Amazon Echo Dot speakers, one white and three black, on a white stone counter.](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/the-echo-dots-i-unplugged-may.webp 'margin: The Echo Dots I unplugged, May 2025.')

Some users successfully connect Echo devices as external speakers by using the 3.5 mm input, creating an interesting hybrid where Amazon hardware plays audio from a privacy-focused system. The irony wasn’t lost on me, but I’m trying to avoid falling back on Amazon hardware after going through all this effort to escape their ecosystem.

## Performance

In Michael Leen's side-by-side test, the Voice PE handled 5 of his 10 requests and took about 5 seconds to respond, against all 10 and about 2 seconds for an Echo Dot. [[Michael Leen](https://www.michaelsleen.com/voice-pe-sat1-echo/)] That gap pushes you toward exact command syntax.

“Why do I have to say ‘turn on the lights’ exactly that way?” my partner asked after several failed attempts with natural variations. The system’s rigid command structure feels primitive compared to Alexa’s more forgiving interpretation.

Wake word detection proves particularly inconsistent. The system supports three options (“Okay Nabu,” “Hey Jarvis,” “Hey Mycroft”), but effective range remains limited to 1-2 meters for reliable activation. [[Home Assistant Community](https://community.home-assistant.io/t/home-assistant-voice-pe-wake-word/814502)] Commercial assistants work reliably from across large rooms, while the Voice Preview Edition often requires moving closer or raising your voice.

## Getting my partner on board

The technical challenges were manageable, but family acceptance was the real test. My partner’s tolerance for technological experimentation has limits, and voice assistants that require multiple attempts or specific phrasing quickly become frustrating.

“I just want to turn on the lights without thinking about it,” she explained after a particularly frustrating evening of failed commands.

We developed different usage patterns than we had with Alexa. Instead of casual queries throughout the day, voice commands became more intentional and focused on home automation rather than general assistance. The system works best for users who treat it as a smart home interface rather than a general-purpose assistant. That being said the ChatGPT interface makes this more forgiving.

Training family members on effective phrasing became essential. Commands like “turn on the living room lights” work reliably, while natural variations like “brighten up the living room” require specific automation creation. [[Home Assistant Community](https://community.home-assistant.io/t/one-week-of-home-assistant-voice-a-pretty-good-start/826175)] The learning curve is steep, but the payoff is much more predictable behavior than Alexa’s sometimes mysterious interpretation failures.

<figure>
<video controls playsinline muted loop data-autoplay-in-view data-phone-still preload="none" data-poster="/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/two-ways-to-ask-for-light-poster.webp" width="1080" height="840" src="/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/two-ways-to-ask-for-light.mp4" aria-label="Screen recording: brighten up the living room gets an error in Assist, then turn on the living room lights works and both lights show as on"></video>
<figcaption>Both phrases on a fresh test copy of Home Assistant. It knows I mean the living room, just not what to do about it.</figcaption>
</figure>

## Calendar and context

Once past the initial setup challenges, the advanced automation capabilities began justifying the migration effort. Automations can respond to time of day, room occupancy, or the current state of the house. [[Home Assistant](https://www.home-assistant.io/docs/automation/trigger/)]

For example, my calendar integration automation dynamically handles queries about “today,” “tomorrow,” or specific days of the week:

```yaml
- variables:
    delta: >-
      {{ 1 if next_day and part_day else daily_mapping | selectattr('phrases',
      'contains', phrase) | map(attribute='delta') | list | first | default(0) }}
    start_time: >-
      {{ (daily_mapping + day_part_mapping) | selectattr('phrases',
      'contains', phrase) | map(attribute='start') | list | first }}
```

“OK, that’s actually pretty cool,” my partner admitted when I demonstrated asking “what’s on my calendar tomorrow morning” and getting a contextually relevant response. If you want to see what I've built on top of it since, here are [the automations I ended up keeping](/blog/best-home-assistant-automations/). And for a physical display of all of it, I built [a pixel art frame that shows my house's status](/blog/pixelpane-pixel-art-home-assistant/).

![Home Assistant's Assist chat. Asked what's on my calendar tomorrow morning, it answers: Tomorrow morning you have Dentist at 9:00 AM and Coffee with Sam at 10:30 AM.](/images/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/calendar-tomorrow-morning.webp)

_The same question on a test copy, with a made-up calendar._

## Current limitations justify preview designation

The “Preview” label is accurate. GitHub issues reveal ongoing challenges with wake word detection failures, audio playback problems, TLS certificate issues, and response interruptions. [[GitHub](https://github.com/home-assistant/core/issues/144629)]

Setup complexity remains prohibitive for mainstream users. It needs an existing Home Assistant setup, and making it work well took weeks of automations. [[Swyx](https://www.swyx.io/home-assistant-struggles)] The system cannot answer general knowledge questions without AI integration, lacks solid music streaming support, and provides no equivalent to Alexa’s vast skill ecosystem.

Feature gaps prevent direct commercial assistant replacement for most users. Basic functions like weather reporting require manual automation creation, music control needs exact phrasing, and third-party service integration requires custom development.

## Verdict

After several months of daily use, the migration succeeded for my specific use case but wouldn’t work for most households. The system excels as a privacy-focused smart home control interface for users willing to invest significant setup time and accept current limitations.

“It’s gotten better,” my partner acknowledged recently, “but I still miss just being able to ask questions about random stuff.” That's the trade-off: we gained privacy and customization but lost the casual, conversational assistant experience that made voice control feel magical.

**What works excellently**: Privacy implementation is solid with local processing options and open-source transparency. [[Michael Leen](https://www.michaelsleen.com/voice-pe-sat1-echo/)] Customization possibilities far exceed commercial alternatives. Home automation control rivals or exceeds Alexa’s capabilities once properly configured.

**What needs improvement**: Voice recognition accuracy requires substantial development. Setup complexity prevents mainstream adoption. Missing features like general knowledge queries and solid music integration limit practical utility.

**Who should consider this migration**: Technical users who prioritize privacy over convenience, existing Home Assistant power users comfortable with YAML automation development, and households willing to accept reduced functionality for complete data ownership. [[Smart Home Solver](https://web.archive.org/web/20261005151859/https://smarthomesolver.com/reviews/home-assistant-voice-preview-edition-review/)]

**Who should wait**: Families expecting a drop-in Alexa replacement, users without existing Home Assistant experience, or anyone requiring reliable voice assistant functionality for daily tasks.

**Related:** Home Assistant is now the most important piece of my entire homelab. Since this post, I moved the whole voice pipeline onto a local GPU: [I built a fully local voice assistant for Home Assistant](/blog/local-voice-ai-home-assistant-gpu/). Read about how the full setup evolved in [My Homelab Two Years Later: From Desktop Tower to Server Rack](/blog/homelab-two-years-later/). And if you think voice assistants are painful, wait until you try [self-hosting your music library](/blog/self-hosted-music-still-sucks-in-2026/).
