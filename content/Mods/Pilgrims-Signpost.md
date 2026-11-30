---
title: Pilgrim's Signpost
type: mod
summary: Signposts that remember where they stand, so you can travel between the places you've found for an ender pearl.
repo: Samurai-Lemon/pilgrims-signpost
icon: /Images/mods/pilgrims-signpost.png
category: Travel
loaders: [Fabric]
minecraft: [1.21.1]
environment: Client and server
license: MIT
requires: Fabric API
requires_url: https://modrinth.com/mod/fabric-api
# modrinth: pilgrims-signpost   # add the Modrinth slug once it's approved, for a Modrinth link
# gallery: add screenshots as for Cartographers-Atlas.md, in /Images/mods/pilgrims-signpost/
# Manual files (backup): see the note in Crafters-Almanac.md.
files: []
---

## About

Pilgrim's Signpost adds signposts that remember where they stand. Find one, and you can travel back to it from any other signpost you've found, for the price of an ender pearl. Every village gets one of its own, with the village's name on the board, so the world fills up with places worth going back to.

## Features

- **Discover and travel:** right-click a signpost to discover it, then again to open its menu. Pick any other signpost you've found in the same dimension and travel there for an ender pearl, placed in the signpost's pearl slot.
- **Village signposts:** newly generated villages get a signpost made of their own wood, named after the village.
- **A signpost for every wood:** oak, spruce, birch, jungle, acacia, dark oak, mangrove, cherry, bamboo, crimson and warped. With [Every Compat](https://modrinth.com/mod/every-compat) installed, modded woods get signposts too.
- **Name and color:** rename a signpost from its menu. Dye, glow ink and ink work on its board as on a sign.
- **Lanterns:** hang a lantern or soul lantern from either end of the board.
- **Your own list:** each player has their own list of signposts they've found. Forget one to take it off until you visit it again.
- **Server settings:** in `config/pilgrims_signpost.json`, set how many pearls a journey costs, a cooldown between journeys, the farthest a journey can go, and whether villages get signposts.

## With Cartographer's Atlas

With [[Mods/Cartographers-Atlas|Cartographer's Atlas]] installed, each signpost you discover becomes a waypoint on your map, in the color of its board's text. The menu's **Map** button opens the atlas on a signpost. Walk from one signpost to another and the road between them is drawn on the map.

## Crafting

A sign on top of a fence, on top of a lodestone, all in a column. The wood of the sign and fence picks the signpost's wood.

## Installing

1. Install [Fabric Loader](https://fabricmc.net/use/) for Minecraft 1.21.1.
2. Download the jar above and [Fabric API](https://modrinth.com/mod/fabric-api).
3. Put both in your `.minecraft/mods` folder. On a server, it goes in the server's `mods` folder as well as each player's.
