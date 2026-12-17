---
title: 'Lidarr alternatives in 2027: what I run now, and why I still keep Lidarr'
seoTitle: 'Lidarr Alternatives in 2027: What I Run'
date: 2026-12-17T11:59:59Z
slug: 'lidarr-alternatives'
description: 'Lidarr alternatives going into 2027: SoulSync for playlist songs, DroppedNeedle (formerly MusicSeerr) for requests, and why I still keep Lidarr for albums.'
categories: ['Homelab']
tldr: "I run SoulSync to pull the songs from my playlists into my library one track at a time, and I kept Lidarr for artists I want whole records from, each in its own folder, both feeding one Plex library. Lidarr isn't dead, but its metadata server has been shaky since 2025. If you want an Overseerr-style request button, DroppedNeedle (formerly MusicSeerr) dropped Lidarr in July 2026."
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
    answer: "Probably both, or Navidrome's equivalent. Lidarr finds and files music; Navidrome streams the files you already have to your phone. Neither does the other's job."
---

If you searched for a Lidarr alternative, you probably want one of three things: whole albums from artists you follow, the songs from your playlists, or an Overseerr-style button you can tap to request music. Lidarr only does the first one.

I already wrote a whole post on [why Lidarr is album-first](/blog/self-hosted-music-still-sucks-in-2026/) and why that's such a bad fit for how most of us listen now, so I won't redo it here. This one is the practical part: what's out there going into 2027, what each tool is for, and how I run two of them side by side without them fighting.

Most of these tools pull from Soulseek or from streaming services like Deezer, and every one of their READMEs puts what you download on you.

## Which one fits

| You want...                          | Use                                                             | Needs Lidarr?       | Gets music from                                           |
| ------------------------------------ | --------------------------------------------------------------- | ------------------- | --------------------------------------------------------- |
| Whole albums from artists you follow | [Lidarr](#why-i-still-keep-lidarr), plus Tubifarry for Soulseek | It is Lidarr        | Usenet, torrents, Soulseek                                |
| The songs from your playlists        | [SoulSync](#soulsync-for-playlist-songs)                        | No                  | Deezer, Soulseek, Tidal, Qobuz, YouTube, Usenet, torrents |
| A request button, like Overseerr     | [DroppedNeedle](#droppedneedle-formerly-musicseerr)             | No, since July 2026 | Soulseek, Usenet, Deemix                                  |
| Discovery and weekly playlists       | [Aurral](#aurral)                                               | Optional            | Soulseek, Usenet, YouTube                                 |
| Somewhere to play all of it          | [Navidrome or Plex](#lidarr-vs-navidrome)                       | Doesn't download    | Your own folders                                          |

My setup is the first two rows.

## Is Lidarr dead?

No. Lidarr is still developed: [3.1.6](https://github.com/Lidarr/Lidarr/releases) shipped in October 2026, and a 4.0 pre-release came out in December.

What broke is the metadata server. Lidarr looks up every artist and album through its own server built on MusicBrainz, and that server started throwing errors in April 2025. The [GitHub issue](https://github.com/Lidarr/Lidarr/issues/5498 'cite: Lidarr issue #5498, opened April 2025') got closed in October when things were "mostly back," then reopened in January 2026 because searching for an artist by name was still broken. The README still has a banner about it. Adding artists and importing a library are the parts you'll feel.

If Lidarr works for you, keep it. If you use plugins, check that each one has a build for Lidarr 4 before you upgrade. Lidarr 4 moves to .NET 10, and when I moved, one of my plugins didn't make the jump and I had to drop it.

## DroppedNeedle (formerly MusicSeerr)

This is the one to look at if you want Overseerr for music. You search the MusicBrainz catalog, request an album or a single track, and it hands the download to slskd, SABnzbd, NZBGet or Deemix and files the result.

It started as MusicSeerr, a request app that sat on top of Lidarr. With [version 2.0 in July 2026](https://github.com/DroppedNeedle/DroppedNeedle/releases 'cite: DroppedNeedle release notes, July 2026') it renamed itself and dropped Lidarr: it scans, tags and organizes your library on its own now, and it plays music too, to Subsonic and Jellyfin apps. Old MusicSeerr containers move over to DroppedNeedle on their own.

That makes a lot of older search results wrong. If a page tells you MusicSeerr needs Lidarr, it was written before July. It's at 3.4 as of December, with a beta adding shared listening.

## Aurral

[Aurral](https://github.com/lklynet/aurral) leans toward discovery: weekly playlists of music you don't have yet, plus requests. Every integration is optional, Lidarr included, and it can download through slskd, Usenet, qBittorrent, Tidarr or deemix, with yt-dlp as a fallback that works out of the box.

It moves fast: there's no stable release, only nightly builds, and a new one lands most days.

## Other tools people mention

- **[Tidarr](https://github.com/cstaelen/tidarr)** downloads from Tidal, and a few of the tools above use it as a source.
- **[spotDL](https://github.com/spotDL/spotify-downloader)** takes a Spotify playlist and finds matching audio on YouTube.
- **[beets](https://beets.io/)** tags and organizes files. It doesn't download anything, but a lot of these setups lean on it.
- **[Digarr](https://github.com/iuliandita/digarr)** and **[DeepCrate](https://github.com/jordojordo/deepcrate)** are discovery tools that sit beside Lidarr. Neither replaces it.
- **[Headphones](https://github.com/rembo10/headphones)** still tops some alternatives lists. Its last commit was June 2025.

## Lidarr vs Navidrome

These aren't competitors. Lidarr finds music and files it into a folder. [Navidrome](https://www.navidrome.org/) streams the music in a folder to your phone or any Subsonic app. Point both at the same folder and Navidrome picks up whatever Lidarr adds on its next scan.

I play everything through Plex instead. Plexamp on my phone is the easiest thing when I'm just listening, and Music Assistant streams the same Plex library to the speakers in my house when an automation needs music. Navidrome is the pick if you don't already run Plex.

## SoulSync for playlist songs

I listen in playlists, and Lidarr thinks in albums. In June I added SoulSync next to Lidarr instead of trying to make Lidarr do something it was never built for.

[SoulSync](https://github.com/Nezreka/SoulSync) watches playlists on streaming services and pulls each track into local files, one song at a time. It checks the file is the right song, tags it, files it, and tells Plex. I add a song to a playlist on my phone and a little later it's in my own library.

It can pull from Deezer, Soulseek, Tidal, Qobuz, YouTube, and Usenet or torrents through Prowlarr. I use two: Deezer first, and Soulseek through slskd when Deezer doesn't have the track. I started the other way around. Soulseek is hit or miss: some files have messed-up metadata, and the quality is all over the place. Deezer gives me consistent metadata and lossless files every time, so it goes first, and Soulseek covers the gaps.

If you set it up, start with one playlist. My first week I pointed it at everything at once, and the download queue jammed hard enough that I had to feed it in small batches.

The limits: it's mostly one maintainer, there are no tagged releases (you track it by commits), and it keeps growing. It does movies and TV now, which I don't use. I've run it since June, and it's the first thing I'd set up again.

## Why I still keep Lidarr

SoulSync is for songs; Lidarr is for whole records. When there's an artist I want everything from, I add them to Lidarr, and it grabs whole albums and picks up new releases as they come out.

Lidarr gets music from Soulseek through the [Tubifarry](https://github.com/TypNull/Tubifarry) plugin, so there's no extra glue app between them anymore.

**Give each tool its own folder.** When they shared one music folder, they fought over it: SoulSync saw files that were already there and saved copies with `_2` on the end, and Lidarr found those, retagged them and threw them in its recycle bin.

Now SoulSync writes to one folder and Lidarr to another, and both folders are in the same Plex music library. Plexamp sees one collection and never knows there are two tools behind it.

## What I'd set up today

Start with SoulSync and one playlist. If you mostly listen in playlists, that might be all you need.

Add Lidarr only if you follow artists and want their whole records. Give it its own folder, and add both folders to the same library in Plex or Navidrome.
