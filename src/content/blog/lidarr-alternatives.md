---
title: 'Lidarr alternatives in 2027: what I run now, and why I still keep Lidarr'
seoTitle: 'Lidarr Alternatives in 2027: What I Run'
date: 2026-12-17T11:59:59Z
slug: 'lidarr-alternatives'
description: 'Lidarr alternatives going into 2027: SoulSync for playlist songs, DroppedNeedle (formerly MusicSeerr) for requests, and why I still keep Lidarr for albums.'
categories: ['Homelab']
tldr: "I run SoulSync to pull the songs from my playlists into my library one track at a time, and I kept Lidarr for artists I want whole records from, each in its own folder, both feeding one Plex library. Lidarr isn't dead, but its metadata server has been shaky since 2025. If you want an Overseerr-style request button, DroppedNeedle (formerly MusicSeerr) is the closest, and it dropped Lidarr in July 2026."
faq:
  - question: 'Is Lidarr dead?'
    answer: 'No. Lidarr is still developed: 3.1.6 shipped in October 2026 and a 4.0 pre-release came out in December 2026. What broke is its metadata server, which has been unreliable since April 2025 and makes searching for artists by name flaky.'
  - question: 'What happened to MusicSeerr?'
    answer: 'MusicSeerr renamed itself DroppedNeedle with version 2.0 in July 2026 and stopped needing Lidarr. It now downloads, tags, files and plays music itself, and old MusicSeerr containers move over on their own.'
  - question: 'Is there an Overseerr for music?'
    answer: 'DroppedNeedle is the closest. You search, request an album or a single track, and it hands the download to slskd, SABnzbd, NZBGet or Deemix and files the result.'
  - question: "What's the difference between SoulSync and Lidarr?"
    answer: 'Lidarr monitors artists and grabs whole albums. SoulSync syncs playlists from streaming services into local files one track at a time. They do different jobs, and you can run both if you give each its own music folder.'
  - question: 'Lidarr vs Navidrome: which one do I need?'
    answer: "Probably both, or Plex in place of Navidrome. Lidarr finds and files music; Navidrome streams the files you already have to your phone. Neither does the other's job. Jellyfin and Plex with Plexamp do the same job as Navidrome."
---

If you searched for a Lidarr alternative, you probably want one of three things: whole albums from artists you follow, the songs from your playlists, or an Overseerr-style button you can tap to request music. Lidarr only does the first one. I run [SoulSync](https://github.com/Nezreka/SoulSync) for the second and kept Lidarr for the first.

I already wrote a whole post on [why Lidarr is album-first](/blog/self-hosted-music-still-sucks-in-2026/) and why that's a bad fit for how most of us listen now, so I won't redo it here. One warning before the list: most of these tools download from Soulseek or from streaming services like Deezer, which is a legal grey area, and every project says what you download is your responsibility.

## Which one fits

| You want...                          | Use                                                             | Needs Lidarr?       | Gets music from                                           |
| ------------------------------------ | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------- |
| Whole albums from artists you follow | [Lidarr](#why-i-still-keep-lidarr), plus Tubifarry for Soulseek | It is Lidarr        | Usenet, torrents, Soulseek                                |
| The songs from your playlists        | [SoulSync](#soulsync-for-playlist-songs)                        | No                  | Deezer, Soulseek, Tidal, Qobuz, YouTube, Usenet, torrents |
| A request button, like Overseerr     | [DroppedNeedle](#droppedneedle-formerly-musicseerr)             | No, since July 2026 | Soulseek, Usenet, Deezer                                  |
| Discovery and weekly playlists       | [Aurral](#aurral)                                               | Optional            | Soulseek, Usenet, torrents, YouTube                       |
| Somewhere to play all of it          | [Navidrome, Jellyfin or Plex](#lidarr-vs-navidrome)             | Doesn't download    | Your own folders                                          |

My setup is the first two rows.

## Is Lidarr dead?

No. Lidarr is still developed: [3.1.6](https://github.com/Lidarr/Lidarr/releases) shipped in October 2026, and a 4.0 pre-release came out in December.

What broke is the metadata server. Lidarr looks up every artist and album through its own server built on MusicBrainz, and that server started throwing errors in April 2025. The [GitHub issue](https://github.com/Lidarr/Lidarr/issues/5498 'cite: Lidarr issue #5498, opened April 2025') got closed in October once the server mostly recovered, then reopened in January 2026 because searching for an artist by name was still broken. The README still has a banner about it. Adding artists and importing a library are the parts you'll feel.

If Lidarr works for you, keep it. If you use plugins, check that each one has a build for Lidarr 4 before you upgrade. When I moved, one of my plugins didn't make the jump and I had to drop it.

## DroppedNeedle (formerly MusicSeerr)

This is the one to look at if you want Overseerr for music. You search the MusicBrainz catalog, request an album or a single track, and it hands the download to slskd, SABnzbd, NZBGet or Deemix and files the result. It can also sync a Spotify playlist.

It started as MusicSeerr, a request app that sat on top of Lidarr. With [version 2.0 in July 2026](https://github.com/DroppedNeedle/DroppedNeedle/releases 'cite: DroppedNeedle release notes, July 2026') it renamed itself and dropped Lidarr: it scans, tags and organizes your library on its own now, and it plays music too, to Subsonic and Jellyfin apps. Old MusicSeerr containers move over to DroppedNeedle on their own.

That makes a lot of older search results wrong. If a page tells you MusicSeerr needs Lidarr, it was written before July.

## Aurral

[Aurral](https://github.com/lklynet/aurral) is for finding music you don't have yet: it builds weekly playlists of new stuff and lets you request it, with or without Lidarr.

It's a new project, and it doesn't look stable yet. There's no stable release, only nightly builds. I wouldn't recommend running your library on it yet.

## Other tools people mention

Downloaders that do one job:

- **[Tidarr](https://github.com/cstaelen/tidarr)** downloads from Tidal. Use it if Tidal is where your music lives.
- **[spotDL](https://github.com/spotDL/spotify-downloader)** takes a Spotify playlist and finds matching audio on YouTube. Quick to try, but YouTube audio isn't lossless.

Add-ons that keep Lidarr and give it Soulseek:

- **[Tubifarry](https://github.com/TypNull/Tubifarry)** is a Lidarr plugin that searches and downloads through slskd, and adds YouTube and Spotify lookups.
- **[Soularr](https://github.com/mrusse/soularr)** is a script that reads Lidarr's wanted list and grabs it through slskd. I ran it for a while. It works, but it's still album-first.

Helpers and discovery:

- **[beets](https://beets.io/)** tags and organizes files. It doesn't download anything, but a lot of these setups lean on it.
- **[Digarr](https://github.com/iuliandita/digarr)** and **[DeepCrate](https://github.com/jordojordo/deepcrate)** suggest new artists and sit beside Lidarr.
- **[Headphones](https://github.com/rembo10/headphones)** still tops some alternatives lists, but nobody has worked on it since mid-2025. Skip it.

## Lidarr vs Navidrome

These aren't competitors. Lidarr finds music and files it into a folder. [Navidrome](https://www.navidrome.org/) streams the music in a folder to your phone or any Subsonic app. Point both at the same folder and Navidrome picks up whatever Lidarr adds on its next scan.

Navidrome isn't the only player. [Jellyfin](https://jellyfin.org/) does music alongside movies, Plex has Plexamp, and [Music Assistant](https://www.music-assistant.io/) plays any of them on speakers around the house through Home Assistant. I use Plex: Music Assistant is nice for automations, but if I'm just streaming from my phone, it's easier to use Plexamp. They both use Plex as the source.

## SoulSync for playlist songs

I listen in playlists, and Lidarr thinks in albums. In June I added [SoulSync](https://github.com/Nezreka/SoulSync) next to Lidarr.

My playlists live in Deezer, which I still pay for, and that's where I add songs. SoulSync copies those playlists once a day, looks for every track I don't have yet, and downloads the missing ones. It checks each file is the right song, tags it, files it, and rebuilds the playlist in Plex. A new playlist on my Deezer account gets picked up on its own, and one I haven't added to in three months stops syncing.

It downloads from Deezer first, and from Soulseek through slskd when Deezer doesn't have the track. I started the other way around. Deezer is a consistent way to get music, with consistent metadata and lossless quality. Soulseek can be hit or miss, with corrupted metadata and uneven quality.

My first week I pointed it at everything at once, and the download queue jammed hard enough that I had to feed it in small batches. Start with one playlist.

It's mostly one maintainer, there are no tagged releases (you track it by commits), and it keeps growing. It does movies and TV now, which I don't use.

## Why I still keep Lidarr

I keep Lidarr for discographies and the odd whole album. When there's an artist I want everything from, I add them, and it grabs the albums and picks up new releases as they come out. Lidarr gets music from Soulseek through the Tubifarry plugin.

I don't love Lidarr, and it doesn't fit how I listen to music these days. It's been fine, though, and I could get rid of it if I needed to.

**Give each tool its own folder.** When they shared one music folder, they fought over it: SoulSync saw files that were already there and saved copies with `_2` on the end, and Lidarr found those, retagged them and threw them in its recycle bin. Now SoulSync writes to one folder and Lidarr to another, and both folders are in the same Plex music library.

## What I'd recommend

Start with how you listen to music and what you want out of it, then look at what you already run.

- **You listen in playlists:** SoulSync, starting with one playlist. That might be all you need.
- **Other people in your house want to ask for music:** DroppedNeedle. It gives them a search box and a request button, the way Overseerr does for movies and TV.
- **You follow artists and want their whole records:** Lidarr still does that, and Tubifarry lets it use Soulseek.
- **You already run Plex or Jellyfin:** play your music there. If you don't, use Navidrome.

Whatever you pick, give each tool its own folder and add those folders to the same library.

I'm a solo homelab maintainer, so nobody else in my house is requesting music. My setup is a few pieces that each fit a different part, and I built it up as my needs changed over the years. My goal this year was to cancel all my music streaming services, and I'm nearly there. I still pay for Deezer: it's a big part of my music stack, and it fills the gaps while I build my own library, which isn't done yet.

## What I actually want

I want a listening experience like Spotify, Apple Music or Deezer, built on playlists. If I hear a song or think of one, I add it to a playlist, it downloads in the background, and the next time I play that playlist it's there. That's how I've gotten used to music, and I like it. I still listen to albums, but I want to stream, listen and add stuff all in one place.

That's hard to do today. I'm still playing around with options, and I haven't found anything that does exactly what I want. Some things come close, and I've hacked the rest together: Deezer is where I manage playlists, SoulSync turns them into files, and Lidarr handles the albums.

What I'd love is one integrated system that lets me manage my own music the way I manage music in a streaming app today.
