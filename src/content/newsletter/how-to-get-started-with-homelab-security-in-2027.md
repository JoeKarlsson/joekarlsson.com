---
title: 'How to Get Started with Homelab Security in 2027'
seoTitle: 'Get Started with Homelab Security in 2027'
date: 2027-01-14T09:00:00Z
slug: 'how-to-get-started-with-homelab-security-in-2027'
description: 'Five steps for any homelab: phone alerts, VLANs, vulnerability scans, traffic inspection and a one-tap quarantine.'
recapOf: 'how-to-get-started-with-homelab-security'
cardPhoto: '/images/blog/how-to-get-started-with-homelab-security/archival-6085bfb3.webp'
cardPhotoAlt: 'the shadow of a night watchman in a cap, passing under a wall clock in an archival film still'
heroImage: '/images/newsletter/how-to-get-started-with-homelab-security-in-2027/card-d866783c.webp'
heroAlt: 'Works on My Machine card for How to Get Started with Homelab Security in 2027, with the shadow of a night watchman in a cap, passing under a wall clock in an archival film still framed in a pink crayon box'
---

I can't keep everything in my homelab patched. What I can do is find out fast when something goes wrong. When a device on my network acts strange, my phone tells me, and one tap quarantines it.

![An iPhone lock-screen notification from Home Assistant: a Telnet connection touched the decoy, and the device that touched it should be treated as compromised. Held down, it offers Details, Silence 1hr, a red Quarantine button and It was me. The decoy's name and the device's address are blacked out.](/images/blog/how-to-get-started-with-homelab-security/quarantine-push.webp)

_The real push, from a test where I touched the tripwire from my own laptop. I blacked out the decoy's name and my laptop's address._

My [homelab security guide](https://www.joekarlsson.com/blog/how-to-get-started-with-homelab-security/) builds that setup in five steps, starting with alerts. The full post adds my own setup and a Claude prompt for each step.

## Why I started worrying

For years I figured I was too small to be a target. But bots don't pick targets. They sweep every address on the internet and hit whatever answers. When Unit 42 put weakly protected services on cloud servers in 2021, ["80% of the 320 honeypots were compromised within 24 hours"](https://unit42.paloaltonetworks.com/exposed-services-public-clouds/).

Then AI made the sweep cheaper. In November 2025, Anthropic reported an attack where ["the threat actor was able to use AI to perform 80-90% of the campaign"](https://www.anthropic.com/news/disrupting-AI-espionage).

And I host public websites from my house, so I stopped feeling small and started feeling exposed. I'm not a security person, and I'm still learning. What scared me most was that I had no idea what was happening inside my own network.

The front door is shut: all my public sites go through one tunnel, so my router has zero open ports. But a tunnel does nothing about a device that's already inside.

## Step 1: Alerts before any security tool

Every later step finds something and has to tell you about it. A scanner that finds a hole and tells nobody hasn't helped you. So build the pipe the alerts travel through first.

![The smallest alert setup: an uptime checker such as Uptime Kuma or Gatus asks each of your services whether it is up. When one stops answering, it emails you and tells Home Assistant, which sends a notification to your phone.](/images/blog/how-to-get-started-with-homelab-security/alert-pipe.svg)

The smallest version takes an afternoon: an uptime checker like [Uptime Kuma](https://github.com/louislam/uptime-kuma) or [Gatus](https://github.com/TwiN/gatus), pointed at your services, sending its alerts to Home Assistant's phone notifications or to email. When something goes down, your phone buzzes.

One rule keeps this bearable: **only page for what needs you now.** Ask of every alert, "would I get up at 3 a.m. for this?" If not, it goes in a daily report instead of your pocket.

## Step 2: Put the gadgets on their own network

A VLAN is a separate network on the same hardware, with firewall rules between them. Put the gadgets on their own, and a hacked smart plug can't reach your NAS. No VLANs on your router? Put the gadgets on a guest Wi-Fi network. It's cruder, but they still can't reach your other devices.

Then cut the internet off anything that doesn't need it. My rule: **if Home Assistant can control it on the LAN, it doesn't need the internet.**

Running your own DNS with [AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) or [Pi-hole](https://pi-hole.net/) shows you how much the gadgets talk. Mine look things up all day, and a cheap IR remote out-talks my phone in my DNS log. That's the case for walling them off first: they talk constantly, and you can't see inside any of them.

![Dot chart of DNS lookups in 24 hours, one dot per device, for the 11 gadgets I could identify among my 40 busiest DNS clients, with my phone as a dashed reference line at 10,886. A cheap IR remote: 26,634. A streaming projector: 5,643. A soundbar: 3,834. Five music streamers: 3,588, 3,512, 2,501, 2,236, 2,164. A smart-light hub: 1,913. Two cameras: 1,563, 1,108. Only the IR remote passes the phone, but even the quietest gadget shown looks something up every 78 seconds.](/images/blog/how-to-get-started-with-homelab-security/gadget-lookups.svg)

Two more things while you're in the router:

- **Make an empty Quarantine network.** It reaches DNS and nothing else. You'll use it in step 5.
- **Ask for a daily list of new devices.** On its first day, mine listed a container my coding agent had made an hour before.

## Steps 3 and 4: Scans, then traffic

From outside your network (your phone's hotspot works), run [nmap](https://nmap.org/) against your public IP once. Anything that answers and surprises you is your first fix. Then scan on a schedule: [nuclei](https://github.com/projectdiscovery/nuclei) weekly against every public hostname (it checks for thousands of known holes), and [Trivy](https://trivy.dev/) monthly on your container images. The findings go in the daily report, never to your phone.

Watching your network traffic is phase two. Skip it for a while if you like. Most of a house is gadgets that can't run security software, so you watch them from the network. The beginner version is your router's IPS: UniFi has one, and [OPNsense's is built on Suricata](https://docs.opnsense.org/manual/ips.html).

Here's how my whole setup fits together. Don't worry about the names you haven't met.

![How my homelab security setup connects, in three columns. What watches: Wazuh agents on the servers, the router logs and IPS, Suricata reading a copy of the traffic, OpenCanary as a fake NAS tripwire, health checks (Prometheus, Loki, Gatus, Healthchecks) and scanners (nuclei, Trivy, testssl). Where it collects: the agents, router and Suricata feed Wazuh; the tripwire and health checks feed Alertmanager; the scanners feed a daily report. What happens: CrowdSec bans scanners it sees in the reverse proxy’s logs, and attackers Wazuh flags; Alertmanager emails me and has Home Assistant push to my phone, where a tripwire alert carries a Quarantine button that moves the device onto an empty network through UniFi; the daily report lands in email.](/images/blog/how-to-get-started-with-homelab-security/setup-map.svg)

Mine is [Suricata](https://suricata.io/) reading a copy of my switch's traffic and sending its alerts to [Wazuh](https://wazuh.com/), the one place my security alerts collect. Of the security tools, only the tripwire below pages me. As of December 2026, Wazuh, Suricata, the tripwire and the quarantine script use about 5.5 GB of RAM together, most of it Wazuh. [Security Onion](https://securityonionsolutions.com/), the all-in-one alternative, [asks for 24 GB minimum](https://docs.securityonion.net/en/2.4/hardware.html).

Give any new tool a quiet week or two before it's allowed to wake you. Most of the early noise is you: your logins, your updates, your backups.

## Step 5: A tripwire and a quarantine button

![A mining foreman in a helmet lamp and breathing gear holds up a small cage with a canary in it.](/images/blog/how-to-get-started-with-homelab-security/miners-canary.webp)

_A canary for detecting carbon monoxide, 1928. George McCaa, US Bureau of Mines; Wikimedia Commons, public domain._

A tripwire is something nothing legitimate ever touches. If anything touches it, something on your network is looking around. It's the alert I trust most: no tuning, and so far no false alarms from my own backups.

The beginner version is [Canarytokens](https://canarytokens.org/), free from Thinkst: a fake file, URL or API key that emails you when someone opens it. Drop one named `passwords.xlsx` on your NAS and you have a tripwire in five minutes. For the button, block the device in your router, Pi-hole or AdGuard by hand.

Mine is [OpenCanary](https://github.com/thinkst/opencanary) posing as a backup NAS. It sits on the main network and the IoT network, since the gadgets are the likeliest thing to get hacked. When something touches it, my phone gets the push at the top of this email. One tap and Face ID move the device onto the empty Quarantine network from step 2. It can still look things up, so I see what it tries to reach, and it can reach nothing else. A Release button puts it back.

![The quarantine loop. A device touches the OpenCanary tripwire, a fake backup NAS. Alertmanager pages me, and Home Assistant pushes the alert to my phone with a Quarantine button. I tap it and confirm with Face ID, and Home Assistant calls a short responder script, which asks UniFi to move that device onto the Quarantine network, where it can reach DNS and nothing else. A Release button on the next push puts it back.](/images/blog/how-to-get-started-with-homelab-security/quarantine-loop.svg)

You don't need an automation platform for this. The open-source ones I looked at, Shuffle and Tracecat, wanted 8 to 16 GB of RAM to do two jobs, so mine is a short Python script that calls tools I already run.

![Paper collage on pink: an old TV under a glass cloche, and a finger at a candlestick telephone. YOUR CALL.](/images/blog/how-to-get-started-with-homelab-security/your-call.svg)

I stay in the loop on purpose. An automatic quarantine that guesses wrong turns off your cameras or your lights. I tested it on my own laptop: tap Quarantine, the laptop drops off Wi-Fi, comes back on the Quarantine network and can't load a website. Tap Release and it's back within a minute.

## Where to start this weekend

1. **Alerts.** One uptime check that reaches your phone.
2. **A wall for the gadgets.** Their own VLAN, or a guest Wi-Fi network, plus the daily new-device list.
3. **One tripwire.** A Canarytoken on your NAS, and know which button you'd press to cut a device off.

No Wazuh, no Suricata yet. Those come later, if you'll read what they send you.

I went in that order too, years apart. One of the first things I set up in my homelab was Uptime Kuma (I've since moved off it), watching the services I depend on. Prometheus and Loki came next, and when I started on security, I built it into the alert pipeline I already had.

What I found when I pointed all this at my own lab is in [my homelab security audit](https://www.joekarlsson.com/blog/homelab-security-audit/).

<a class="button" href="https://www.joekarlsson.com/blog/how-to-get-started-with-homelab-security/">Read the full guide</a>
