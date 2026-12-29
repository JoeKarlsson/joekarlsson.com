---
title: 'Lidarr and its alternatives: self-hosted music downloaders in 2027'
seoTitle: 'Lidarr Alternatives in 2027'
date: 2026-12-17T14:19:52Z
slug: 'lidarr-alternatives'
description: 'Lidarr alternatives going into 2027: SoulSync for playlist songs, DroppedNeedle (formerly MusicSeerr) for requests, and why I still keep Lidarr for albums.'
heroVideo: '/images/blog/lidarr-alternatives/archival-2743272c.mp4'
categories: ['Homelab']
tldr: "I run SoulSync to pull the songs from my playlists into my library one track at a time, and I kept Lidarr for artists I want whole records from, each in its own folder, both feeding one Plex library. Lidarr isn't dead, but its metadata server has been shaky since April 2025. If you want an Overseerr-style request button, DroppedNeedle (formerly MusicSeerr) is the closest, and it dropped Lidarr in July 2026."
marginNotes:
  - type: term
    at: most of these tools download from Soulseek
    text: a peer-to-peer network where people share their own music folders. slskd is a self-hosted Soulseek client with a web UI and an API.
    term: Soulseek
faq:
  - question: 'What is Lidarr?'
    answer: 'Lidarr is the music app in the *arr family, the Sonarr of music. You tell it which artists you follow, and it downloads their albums, tags them and files them into your library.'
  - question: 'Is Lidarr dead?'
    answer: 'No. Lidarr is still developed: 3.1.6 shipped in October 2026 and a 4.0 pre-release came out in December 2026. What broke is its metadata server, which has been unreliable on and off since April 2025 and makes searching for artists by name flaky.'
  - question: "What's a good Lidarr replacement?"
    answer: 'It depends on how you listen. For the songs from your playlists, SoulSync. For a request button other people in your house can use, DroppedNeedle (formerly MusicSeerr). If you want whole albums from artists you follow, Lidarr still does that best.'
  - question: 'What happened to MusicSeerr?'
    answer: 'MusicSeerr renamed itself DroppedNeedle with version 2.0 in July 2026 and stopped needing Lidarr. It now downloads, tags, files and plays music itself, and old MusicSeerr containers move over on their own.'
  - question: 'Is there an Overseerr for music?'
    answer: 'DroppedNeedle is the closest. You search, request an album or a single track, and it hands the download to slskd, SABnzbd, NZBGet or Deemix and files the result.'
  - question: "What's the difference between SoulSync and Lidarr?"
    answer: 'Lidarr monitors artists and grabs whole albums. SoulSync syncs playlists from streaming services into local files one track at a time. They do different jobs.'
  - question: 'Can I run SoulSync and Lidarr together?'
    answer: 'Yes, but give each its own music folder. In one shared folder, SoulSync saves duplicate copies of files Lidarr already has, and Lidarr retags them and moves them to its recycle bin. Two folders added to the same Plex, Jellyfin or Navidrome library avoid that.'
  - question: 'Lidarr vs Navidrome: which one do I need?'
    answer: "They do different jobs, so you probably want both. Lidarr finds and files music; Navidrome streams the files you already have to your phone. Jellyfin, or Plex with Plexamp, can take Navidrome's place."
heroImage: '/images/blog/lidarr-alternatives/thumb-f03e5a51.webp'
mastheadImage: '/images/blog/lidarr-alternatives/archival-2743272c.webp'
heroAlt: 'A record spinning on an old turntable, its tone arm resting on the groove'
---

If you searched for a Lidarr alternative, you probably want one of three things: whole albums from artists you follow, the songs from your playlists, or an Overseerr-style button you can tap to request music. [Lidarr](https://lidarr.audio/), the music app in the \*arr family, only does the first one: you tell it which artists you follow, and it downloads their albums. I run [SoulSync](https://github.com/Nezreka/SoulSync) for the second and kept Lidarr for the first.

I already wrote a whole post on [why Lidarr is album-first](/blog/self-hosted-music-still-sucks-in-2026/) and why that's a bad fit for how most of us listen now, so I won't redo it here. One warning before the list: most of these tools download from Soulseek or from streaming services like Deezer, which is a legal grey area, and most of these projects [say what you download is your responsibility](https://github.com/Nezreka/SoulSync#using-soulsync-responsibly "cite: SoulSync README, December 2026 | quote: You're responsible for what you download and share with it").

## Which Lidarr alternative fits

| You want...                          | Use                                                             | Needs Lidarr?       | Gets music from                                           |
| ------------------------------------ | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------- |
| Whole albums from artists you follow | [Lidarr](#why-i-still-keep-lidarr), plus Tubifarry for Soulseek | It is Lidarr        | Usenet, torrents, Soulseek                                |
| The songs from your playlists        | [SoulSync](#soulsync-for-playlist-songs)                        | No                  | Deezer, Soulseek, Tidal, Qobuz, YouTube, Usenet, torrents |
| A request button, like Overseerr     | [DroppedNeedle](#droppedneedle-formerly-musicseerr)             | No, since July 2026 | Soulseek, Usenet, Deezer                                  |
| Discovery and weekly playlists       | [Aurral](#aurral)                                               | Optional            | Soulseek, Usenet, torrents, Deezer, Tidal, YouTube        |
| Somewhere to play all of it          | [Navidrome, Jellyfin or Plex](#lidarr-vs-navidrome)             | Doesn't download    | Your own folders                                          |

My setup is the first two rows.

## Is Lidarr dead?

No. Lidarr is still developed: [3.1.6](https://github.com/Lidarr/Lidarr/releases) shipped in October 2026, and a [4.0 pre-release](https://github.com/Lidarr/Lidarr/releases/tag/v4.0.0.5292) came out in December.

What broke is the metadata server. Lidarr looks up every artist and album through its own server built on MusicBrainz, and that server started throwing errors in April 2025. The [GitHub issue](https://github.com/Lidarr/Lidarr/issues/5498 'cite: Lidarr issue #5498, opened April 2025') got closed in October once the server mostly recovered, then reopened in January 2026 because searching for an artist by name was still broken. The [README](https://github.com/Lidarr/Lidarr) still has a banner about it. Adding artists and importing a library are the parts you'll feel.

![Screenshot of the warning box at the top of Lidarr's GitHub README: NOTICE - The Lidarr Metadata Server is recovering and rebuilding the cache which is impacting adding artists, library imports, etc. Please follow GHI 5498 or see Discord for details.](/images/blog/lidarr-alternatives/lidarr-readme-metadata-banner.webp)

_The warning at the top of [Lidarr's README](https://github.com/Lidarr/Lidarr), still there in December 2026._

If Lidarr works for you, keep it. If you use plugins, check that each one has a build for Lidarr 4 before you upgrade. When I moved, my old Deezer plugin didn't make the jump and I had to drop it.

## DroppedNeedle (formerly MusicSeerr)

This is the one to look at if you want Overseerr for music. You search the MusicBrainz catalog, request an album or a single track, and it hands the download to slskd, SABnzbd, NZBGet or Deemix and files the result. It can also sync a Spotify playlist.

![Screenshot of DroppedNeedle's README: the line One container. No Lidarr. above a picture of the app's dark home screen, with a Good Evening header, a Your Music card counting albums, artists and tracks, and a box to drop purchased music into.](/images/blog/lidarr-alternatives/droppedneedle-readme.webp)

_The top of [DroppedNeedle's README](https://github.com/DroppedNeedle/DroppedNeedle 'quote: One container. No Lidarr.'), with its own screenshot of the app._

![DroppedNeedle search results for Fleetwood Mac, with the top artist, a top album with a green Request button, and a list of songs](/images/blog/lidarr-alternatives/droppedneedle-search.webp)

_Searching on a clean test install. The green button is the Overseerr part._

It started as MusicSeerr, a request app that sat on top of Lidarr. With [version 2.0 in July 2026](https://github.com/DroppedNeedle/DroppedNeedle/releases/tag/v2.0.0 'cite: DroppedNeedle release notes, July 2026') it renamed itself and dropped Lidarr. It runs your library on its own now, and plays it too. Old MusicSeerr containers move over to DroppedNeedle on their own.

That makes older MusicSeerr guides wrong. If a page tells you MusicSeerr needs Lidarr, it was written before July 2026.

![Screenshot of the MusicSeerr README from May 2026: MusicSeerr is a self-hosted music request and discovery app built around Lidarr. Search the full MusicBrainz catalogue, request albums, stream music from Jellyfin, Navidrome, Plex, or your local library, discover new albums based on your listening history, and scrobble everything to ListenBrainz and Last.fm.](/images/blog/lidarr-alternatives/musicseerr-readme-may-2026.webp)

_MusicSeerr's README in May 2026, two months before the rename ([Wayback Machine copy](https://web.archive.org/web/20260502205131/https://github.com/HabiRabbu/Musicseerr 'cite: MusicSeerr README, archived May 2, 2026'))._

## Aurral

[Aurral](https://github.com/lklynet/aurral) is for finding music you don't have yet: it builds weekly playlists of new stuff and lets you request it, with or without Lidarr.

It's a new project, and it doesn't look stable yet. I don't know if I'd recommend it.

## Other tools people mention

Downloaders that do one job:

- **[Tidarr](https://github.com/cstaelen/tidarr)** downloads from Tidal. Use it if Tidal is where your music lives.
- **[spotDL](https://github.com/spotDL/spotify-downloader)** takes a Spotify playlist and finds matching audio on YouTube. Quick to try, but YouTube audio isn't lossless.

Add-ons that keep Lidarr and give it Soulseek:

- **[Tubifarry](https://github.com/TypNull/Tubifarry)** is a Lidarr plugin that downloads through slskd and YouTube and uses Spotify to look up music.
- **[Soularr](https://github.com/mrusse/soularr)** is a script that reads Lidarr's wanted list and grabs it through slskd. I ran it for a while. It works, but it's still album-first.

Helpers and discovery:

- **[beets](https://beets.io/)** tags and organizes files. It doesn't download anything, but a lot of these setups lean on it.
- **[Digarr](https://github.com/iuliandita/digarr)** and **[DeepCrate](https://github.com/jordojordo/deepcrate)** suggest new artists. Digarr can send its picks to Lidarr; DeepCrate downloads them through Soulseek itself.
- **[Headphones](https://github.com/rembo10/headphones)** still tops some alternatives lists, but nobody has [worked on it](https://github.com/rembo10/headphones/commits/master/) since mid-2025. Skip it.

![A tall outdoor sculpture made of dozens of stacked boomboxes](/images/blog/lidarr-alternatives/boombox-tower.webp)

_More ways to play music than anyone needs. August 2021._

## Lidarr vs Navidrome

These aren't competitors. Lidarr finds music and files it into a folder. [Navidrome](https://www.navidrome.org/) streams the music in a folder to your phone or any Subsonic app. Point both at the same folder and Navidrome picks up whatever Lidarr adds on its next scan.

Navidrome isn't the only player. [Jellyfin](https://jellyfin.org/) does music alongside movies, Plex has [Plexamp](https://www.plex.tv/plexamp/), and [Music Assistant](https://www.music-assistant.io/) plays any of them on speakers around the house through Home Assistant. I use Plex: Music Assistant is nice for automations, but if I'm just streaming from my phone, it's easier to use Plexamp. They both use Plex as the source.

![A turntable and a speaker on a long wooden sideboard in a green room](/images/blog/lidarr-alternatives/turntable-sideboard.webp)

_The great room, August 2026._

## SoulSync for playlist songs

I listen in playlists, and Lidarr thinks in albums. In June 2026 I added [SoulSync](https://github.com/Nezreka/SoulSync) next to Lidarr.

![The Spotify playlist Divorced Dad Rock on a phone, playing Dragula by Rob Zombie](/images/blog/lidarr-alternatives/divorced-dad-rock.webp)

_You can’t ask Lidarr for this._

![Running Away Balloon meme: a smiling figure reaches for a yellow balloon labeled The one song I wanted, then a pink figure labeled The other 13 tracks on the album wraps its arms around him and holds him back as the balloon floats off.](/images/blog/lidarr-alternatives/meme-running-away-balloon.webp)

My playlists started in Deezer, which is where I added songs. SoulSync copied them once a day, looked for every track I didn't have yet, and downloaded the missing ones. Now that I've canceled Deezer, I add music to playlists right in SoulSync. Either way, it checks each file is the right song, tags it, files it, and rebuilds the playlist in Plex.

![Screenshot of SoulSync's Playlists page: 17 mirrored Deezer playlists shown as cover cards. Each card says it comes from Deezer and how many tracks are still missing, like 199 tracks with 5 not downloaded.](/images/blog/lidarr-alternatives/soulsync-playlist-cards.webp)

_My Deezer playlists, mirrored in SoulSync. Each card shows what's still missing._

Until my Deezer Premium runs out in January 2027, it downloads from Deezer first, and from Soulseek through slskd when Deezer doesn't have the track. I started the other way around. Deezer is a consistent way to get music, with consistent metadata and lossless quality on my plan. Soulseek can be hit or miss, with corrupted metadata and uneven quality.

My first week I pointed it at everything at once, and the download queue jammed hard enough that I had to feed it in small batches. Start with one playlist.

It keeps growing, too. It does movies and TV now, which I don't use, so expect it to change under you between updates.

## Why I still keep Lidarr

I keep Lidarr for discographies and the odd whole album. When there's an artist I want everything from, I add them, and it grabs the albums and picks up new releases as they come out. Lidarr gets music from Soulseek through the Tubifarry plugin.

![A hand holding the record Saturday Night Fiedler in front of crates of classical records](/images/blog/lidarr-alternatives/saturday-night-fiedler.webp)

_The odd whole album. November 2019._

I don't love Lidarr, and it doesn't fit how I listen to music these days. It's been fine, though, and I could get rid of it if I needed to.

**Give each tool its own folder.** When they shared one music folder, they fought over it: SoulSync saw files that were already there and saved copies with `_2` on the end, and Lidarr found those, retagged them and threw them in its recycle bin. Now SoulSync writes to one folder and Lidarr to another, and both folders are in the same Plex music library.

Two folders do mean an album shows up twice in Plex when both tools grab it. When I checked my library, that was 265 of about 15,000 albums.

![How my music setup fits together. Songs I add to my playlists in SoulSync get downloaded from Deezer first and Soulseek second, until my Deezer Premium runs out in January 2027. Artists I add go to Lidarr with the Tubifarry plugin, which downloads whole albums through Soulseek. Each tool writes to its own folder, and both folders feed one Plex music library that I play through Plexamp on my phone and Music Assistant on the speakers. They used to share one folder, which made duplicate copies ending in _2.](/images/blog/lidarr-alternatives/two-folders.svg)

## What I'd recommend

Start with how you listen to music and what you want out of it, then look at what you already run.

- **You listen in playlists:** SoulSync, starting with one playlist. That might be all you need.
- **Other people in your house want to ask for music:** DroppedNeedle. It gives them a search box and a request button, the way Overseerr does for movies and TV.
- **You follow artists and want their whole records:** Lidarr still does that, and Tubifarry lets it use Soulseek.
- **You already run Plex or Jellyfin:** play your music there. If you don't, use Navidrome.

Whatever you pick, give each tool its own folder and add those folders to the same library.

I'm a solo [homelab](/blog/homelab-two-years-later/) maintainer, so nobody else in my house is requesting music. My setup is a few pieces that each fit a different part, and I built it up as my needs changed over the years. My goal this year was to cancel all my music streaming services, and in December I canceled the last one, Deezer. It was a big part of my music stack: SoulSync downloaded from it first and it filled the gaps while I built my own library.

![Squidward Window meme captioned Lidarr users watching Spotify users add one song to a playlist: Squidward stares out his window at SpongeBob and Patrick happily jumping around outside.](/images/blog/lidarr-alternatives/meme-squidward-window.webp)

## What I actually want

I want a listening experience like Spotify, Apple Music or Deezer, built on playlists. If I hear a song or think of one, I add it to a playlist, it downloads in the background, and the next time I play that playlist it's there. That's how I've gotten used to music, and I like it. I still listen to albums, but I want to stream, listen and add stuff all in one place.

That's hard to do today. I'm still playing around with options, and I haven't found anything that does exactly what I want. Some things come close, and I've hacked the rest together.

What I'd love is one integrated system that lets me manage my own music the way I manage music in a streaming app today.
