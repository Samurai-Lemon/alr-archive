---
title: Cartographer's Atlas
type: mod
summary: A vanilla-friendly map of everything you've explored, isometric or top-down, with waypoints, a compass and a live map in your hand.
repo: Samurai-Lemon/cartographers-atlas
icon: /Images/mods/cartographers-atlas.png
category: Map
loaders: [Fabric]
minecraft: [1.21.1]
environment: Client only
license: MIT
requires: Fabric API
requires_url: https://modrinth.com/mod/fabric-api
# modrinth: cartographers-atlas   # add the Modrinth slug once it's approved, for a Modrinth link
gallery:
  - src: /Images/mods/cartographers-atlas/1.jpg
    caption: The world map in its isometric view, a small 3D model of everything you've explored.
  - src: /Images/mods/cartographers-atlas/2.jpg
    caption: Your position, a waypoint and where you last died, marked on the map.
  - src: /Images/mods/cartographers-atlas/3.jpg
    caption: Waypoints float in the world, with the compass across the top of the screen.
  - src: /Images/mods/cartographers-atlas/4.jpg
    caption: "The waypoint list: show, hide, edit, delete or teleport."
  - src: /Images/mods/cartographers-atlas/5.jpg
    caption: World Map settings.
# Manual files (backup): see the note in Crafters-Almanac.md.
files: []
---

## About

Cartographer's Atlas draws the world you've explored on a sheet of parchment, as a small isometric 3D model or straight down like a classic map. It remembers every place you've been, so the map fills in as you travel, and it all happens on your own computer: it works on any server.

## Features

- **World map:** carry a filled map and press **M**, or use the map, to open it. See the terrain you've explored in the flat colors of a vanilla map or textured block by block.
- **Isometric or top-down:** see the land as a tilted 3D model, or straight down with north up like other map mods. Switch in the settings.
- **A live map in your hand:** hold a filled map and it shows the world map around you, following as you walk, with your arrow and nearby waypoints.
- **The Nether:** shown as a slice at your height, so the bedrock roof doesn't hide it.
- **Waypoints:** right-click the map, or press **B** in the world, to add one. Name and color them, and hide the ones you don't need. Near ones float in the world, and far ones show on the compass.
- **Death waypoints:** every death is marked on the map.
- **Banners:** use a filled map on a banner, as in vanilla, and it becomes a waypoint in the banner's color.
- **Paths:** roads you've walked between waypoints from other mods, like the signposts of [[Mods/Pilgrims-Signpost|Pilgrim's Signpost]], drawn on the map as winding dashed trails. Turn them off in the settings.
- **Works with other mods:** other mods can add their own waypoints, with their own markers and colors, and open the map on a spot.
- **Compass:** a compass across the top of the screen, shown always or only while you carry one. A recovery compass also marks where you last died.
- **Block info:** hover the map to see a block's name, position and biome.
- **Teleport:** with cheats on, click a waypoint to teleport to it.

## Installing

1. Install [Fabric Loader](https://fabricmc.net/use/) for Minecraft 1.21.1.
2. Download the jar above and [Fabric API](https://modrinth.com/mod/fabric-api).
3. Put both in your `.minecraft/mods` folder.
