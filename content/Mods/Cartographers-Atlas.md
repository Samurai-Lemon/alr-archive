---
title: Cartographer's Atlas
type: mod
summary: A vanilla-friendly 3D map of everything you've explored, with cave maps, waypoints and a compass.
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
    caption: The world map, drawn as a 3D model of everything you've explored.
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

Cartographer's Atlas draws the world you've explored as an isometric 3D model on a sheet of parchment. It remembers every place you've been, so the map fills in as you travel, and it all happens on your own computer: it works on any server.

## Features

- **3D world map:** open it with a key and see the terrain you've explored as a small 3D model, textured block by block or in the flat colors of a vanilla map.
- **Cave maps:** underground, the map shows the caves around you instead of the surface. The Nether is shown as a slice at your height.
- **Waypoints:** right-click the map, or press **B** in the world, to add one. Name and color them, hide them, and see them floating in the world, on the compass, or both.
- **Death waypoints:** marks where you die.
- **Paths:** roads you've walked between waypoints from other mods, like the signposts of [[Mods/Pilgrims-Signpost|Pilgrim's Signpost]], drawn on the map as winding dashed trails. Turn them off in the settings.
- **Works with other mods:** other mods can add their own waypoints, with their own markers and colors, and open the map on a spot.
- **Compass:** a compass across the top of the screen, shown always or only while you carry one. A recovery compass also marks where you last died.
- **Block info:** hover the map to see a block's name, position and biome.
- **Teleport:** with cheats on, click a waypoint to teleport to it.

## Installing

1. Install [Fabric Loader](https://fabricmc.net/use/) for Minecraft 1.21.1.
2. Download the jar above and [Fabric API](https://modrinth.com/mod/fabric-api).
3. Put both in your `.minecraft/mods` folder.
