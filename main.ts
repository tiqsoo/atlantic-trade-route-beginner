namespace SpriteKind {
    export const HomePort = SpriteKind.create()
    export const Dock = SpriteKind.create()
    export const Colony = SpriteKind.create()
    export const Trader = SpriteKind.create()
    export const Cargo = SpriteKind.create()
    export const Sailor = SpriteKind.create()
    export const Decoration = SpriteKind.create()
}

const MAP_WIDTH = 200
const MAP_HEIGHT = 200
function pointInPolygon(x: number, y: number, points: number[], start: number, pointCount: number): boolean {
    let inside = false
    for (let i = 0, j = pointCount - 1; i < pointCount; j = i++) {
        const xi = points[start + i * 2]
        const yi = points[start + i * 2 + 1]
        const xj = points[start + j * 2]
        const yj = points[start + j * 2 + 1]
        if (((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
            inside = !inside
        }
    }
    return inside
}

let worldTerrain: Image

function buildWorldMap(): void {
    const continentPoints: number[] = [
        21, 8, 18, 16, 11, 27, 9, 38, 12, 47, 9, 59, 16, 65, 25, 61, 34, 68, 42, 64, 51, 57, 55, 54,
        63, 48, 67, 43, 61, 37, 57, 32, 51, 26, 48, 21, 43, 15, 40, 11, 32, 7, 27, 8, 51, 3, 62, 1,
        73, 6, 77, 15, 71, 24, 62, 22, 56, 17, 52, 10, 11, 45, 59, 51, 61, 55, 66, 58, 72, 62, 77, 65,
        83, 62, 87, 58, 83, 55, 77, 51, 72, 48, 67, 17, 62, 83, 71, 84, 78, 91, 82, 101, 81, 113, 77, 127,
        74, 140, 69, 153, 64, 166, 59, 176, 55, 169, 54, 155, 51, 141, 49, 127, 48, 113, 51, 100, 56, 90, 14, 96,
        28, 102, 23, 109, 22, 115, 25, 121, 22, 127, 25, 132, 31, 130, 37, 124, 40, 119, 38, 113, 42, 107, 40, 101,
        42, 96, 37, 6, 91, 31, 94, 29, 96, 32, 95, 36, 92, 36, 90, 33, 16, 105, 45, 115, 44, 125, 48, 133,
        55, 138, 65, 136, 78, 131, 91, 126, 104, 121, 117, 115, 126, 109, 118, 106, 105, 102, 92, 99, 79, 98, 66, 101,
        55, 18, 128, 20, 140, 13, 154, 13, 167, 16, 180, 14, 192, 22, 197, 31, 193, 42, 186, 48, 179, 45, 172, 51,
        164, 48, 156, 55, 147, 52, 140, 57, 132, 50, 126, 41, 124, 31, 7, 139, 54, 147, 57, 153, 65, 154, 75, 149,
        83, 145, 76, 142, 67, 7, 154, 66, 164, 67, 172, 73, 175, 81, 169, 84, 162, 80, 157, 75, 5, 185, 48, 190,
        47, 193, 53, 190, 58, 186, 55, 9, 158, 121, 170, 117, 182, 122, 190, 132, 187, 144, 178, 151, 166, 151, 157, 143,
        154, 132, 5, 128, 115, 131, 121, 130, 133, 127, 137, 125, 127, 5, 85, 23, 89, 21, 92, 24, 90, 27, 86, 27,
    ]
    const mapImage = image.create(MAP_WIDTH, MAP_HEIGHT)
    mapImage.fill(1)
    let offset = 0
    while (offset < continentPoints.length) {
        const pointCount = continentPoints[offset]
        offset += 1
        let minX = MAP_WIDTH - 1
        let maxX = 0
        let minY = MAP_HEIGHT - 1
        let maxY = 0
        for (let k = 0; k < pointCount; k++) {
            const px = continentPoints[offset + k * 2]
            const py = continentPoints[offset + k * 2 + 1]
            minX = Math.min(minX, px)
            maxX = Math.max(maxX, px)
            minY = Math.min(minY, py)
            maxY = Math.max(maxY, py)
        }
        for (let x = minX; x <= maxX; x++) {
            for (let y = minY; y <= maxY; y++) {
                if (pointInPolygon(x, y, continentPoints, offset, pointCount)) {
                    mapImage.setPixel(x, y, 2)
                }
            }
        }
        offset += pointCount * 2
    }
    const coastMask = image.create(MAP_WIDTH, MAP_HEIGHT)
    coastMask.fill(0)
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (mapImage.getPixel(x, y) == 2) {
                if (
                    mapImage.getPixel(x - 1, y) == 1 ||
                    mapImage.getPixel(x + 1, y) == 1 ||
                    mapImage.getPixel(x, y - 1) == 1 ||
                    mapImage.getPixel(x, y + 1) == 1
                ) {
                    coastMask.setPixel(x, y, 1)
                }
            }
        }
    }
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (coastMask.getPixel(x, y) == 1) {
                mapImage.setPixel(x, y, 3)
            }
        }
    }
    // Forests and mountains are placed in groups.
    const forestCenters = [[28,28,11,8],[49,43,10,7],[68,29,9,7],[82,77,10,8],
        [102,91,8,12],[132,112,12,7],[158,44,11,8],[177,163,9,8],[42,155,8,11]]
    const mountainCenters = [[35,48,6,4],[74,83,7,4],[119,105,6,5],[151,129,8,4],[185,174,5,4]]
    for (let x = 2; x < MAP_WIDTH - 2; x++) {
        for (let y = 2; y < MAP_HEIGHT - 2; y++) {
            if (mapImage.getPixel(x, y) == 2) {
                for (let i = 0; i < forestCenters.length; i++) {
                    const f = forestCenters[i]
                    const dx = (x - f[0]) / f[2], dy = (y - f[1]) / f[3]
                    if (dx * dx + dy * dy < 1) mapImage.setPixel(x, y, 4)
                }
                for (let i = 0; i < mountainCenters.length; i++) {
                    const m = mountainCenters[i]
                    const dx = (x - m[0]) / m[2], dy = (y - m[1]) / m[3]
                    if (dx * dx + dy * dy < 1 && (x + y) % 3 != 0) mapImage.setPixel(x, y, 7)
                }
            }
        }
    }
    // Add shallow water along the coast.
    for (let x = 1; x < MAP_WIDTH - 1; x++) {
        for (let y = 1; y < MAP_HEIGHT - 1; y++) {
            if (mapImage.getPixel(x, y) == 1) {
                let nearLand = false
                for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                    if (mapImage.getPixel(x + dx, y + dy) == 3) nearLand = true
                }
                if (nearLand) mapImage.setPixel(x, y, 5)
            }
        }
    }
    // Leave a small harbor on the British coast.
    for (let x = 93; x <= 103; x++) {
        for (let y = 31; y <= 45; y++) {
            const dx = (x - 98) / 5
            const dy = (y - 38) / 7
            if (dx * dx + dy * dy <= 1) mapImage.setPixel(x, y, 1)
        }
    }
    // Route marker pointing toward the Caribbean.
    if (mapImage.getPixel(75, 56) == 1 || mapImage.getPixel(75, 56) == 5) {
        mapImage.setPixel(75, 56, 6)
    }
    const transparentTile = image.create(16, 16)
    transparentTile.fill(0)
    // Ocean tile.
    const waterTile = image.create(16, 16)
    waterTile.fill(8)
    for (let y = 1; y < 16; y += 4) {
        const start = (y % 8 == 1) ? 2 : 7
        for (let x = start; x < start + 5; x++) {
            waterTile.setPixel(x, y, 9)
            if (x < 15) waterTile.setPixel(x + 1, y, 9)
        }
        waterTile.setPixel(start + 1, y + 1, 6)
    }
    waterTile.setPixel(14, 12, 9); waterTile.setPixel(15, 12, 9)

    // Grass tile.
    const landTile = image.create(16, 16)
    landTile.fill(7)
    for (let x = 2; x <= 5; x++) landTile.setPixel(x, 3, 6)
    landTile.setPixel(3, 4, 6); landTile.setPixel(10, 10, 6)
    landTile.setPixel(11, 10, 6); landTile.setPixel(10, 11, 6)
    landTile.setPixel(6, 14, 5)

    // Beach tile.
    const coastTile = image.create(16, 16)
    coastTile.fill(5)
    for (let x = 0; x < 16; x++) {
        if (x % 4 != 1) coastTile.setPixel(x, 2 + (x % 3), 13)
        if (x % 5 == 0) coastTile.setPixel(x, 5 + (x % 4), 6)
    }
    for (let x = 2; x < 14; x += 4) coastTile.setPixel(x, 12, 4)

    // Forest tile.
    const forestTile = image.create(16, 16)
    forestTile.fill(7)
    for (let y = 2; y <= 7; y++) for (let x = 2; x <= 7; x++) {
        if (Math.abs(x - 4) + Math.abs(y - 4) <= 4) forestTile.setPixel(x, y, 6)
    }
    for (let y = 8; y <= 13; y++) for (let x = 9; x <= 14; x++) {
        if (Math.abs(x - 11) + Math.abs(y - 10) <= 4) forestTile.setPixel(x, y, 6)
    }
    forestTile.setPixel(4, 5, 7); forestTile.setPixel(11, 11, 7)
    forestTile.setPixel(5, 7, 14); forestTile.setPixel(12, 13, 14)

    // Shallow-water tile.
    const shallowTile = image.create(16, 16)
    shallowTile.fill(6)
    for (let y = 2; y < 15; y += 5) for (let x = 1 + (y % 3); x < 14; x += 6) {
        shallowTile.setPixel(x, y, 9); shallowTile.setPixel(x + 1, y, 9)
    }
    shallowTile.setPixel(3, 12, 8); shallowTile.setPixel(4, 12, 8)

    // Route arrow.
    const routeTile = image.create(16, 16)
    routeTile.fill(8)
    routeTile.setPixel(12, 2, 9); routeTile.setPixel(13, 2, 9)
    routeTile.setPixel(2, 14, 9); routeTile.setPixel(3, 14, 9)
    for (let i = 0; i <= 7; i++) {
        const x = 12 - i
        const y = 2 + i
        routeTile.setPixel(x + 1, y, 4)
        routeTile.setPixel(x, y - 1, 4)
        routeTile.setPixel(x - 1, y - 1, 4)
        routeTile.setPixel(x - 2, y, 4)
        routeTile.setPixel(x - 1, y + 1, 4)
    }
    for (let i = 0; i <= 7; i++) {
        const x = 12 - i
        const y = 2 + i
        routeTile.setPixel(x, y, 5)
        routeTile.setPixel(x - 1, y, 5)
    }
    for (let i = 0; i <= 6; i++) {
        routeTile.setPixel(2, 5 + i, 4)
        routeTile.setPixel(3 + i, 11, 4)
    }
    for (let i = 0; i <= 6; i++) {
        routeTile.setPixel(3, 5 + i, 5)
        routeTile.setPixel(4 + i, 10, 5)
    }

    // Mountain tile.
    const mountainTile = image.create(16, 16)
    mountainTile.fill(7)
    for (let y = 3; y <= 12; y++) {
        const half = Math.floor((y - 3) * 0.8)
        for (let x = 7 - half; x <= 7 + half; x++) {
            if (x >= 1 && x <= 14) mountainTile.setPixel(x, y, y < 8 ? 13 : 12)
        }
    }
    for (let x = 5; x <= 9; x++) mountainTile.setPixel(x, 7, 1)
    mountainTile.setPixel(7, 4, 1); mountainTile.setPixel(6, 10, 14); mountainTile.setPixel(8, 11, 14)

    worldTerrain = mapImage
    const mapData = control.createBuffer(4 + MAP_WIDTH * MAP_HEIGHT)
    mapData.setNumber(NumberFormat.UInt16LE, 0, MAP_WIDTH)
    mapData.setNumber(NumberFormat.UInt16LE, 2, MAP_HEIGHT)
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            mapData.setNumber(NumberFormat.UInt8LE, 4 + y * MAP_WIDTH + x, mapImage.getPixel(x, y))
        }
    }
    const world = tiles.createTilemap(mapData, mapImage, [transparentTile, waterTile, landTile, coastTile, forestTile, shallowTile, routeTile, mountainTile], TileScale.Sixteen)
    tiles.setCurrentTilemap(world)
    for (let x = 0; x < MAP_WIDTH; x++) {
        for (let y = 0; y < MAP_HEIGHT; y++) {
            const tileIndex = mapImage.getPixel(x, y)
            if (tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7 || x == 0 || y == 0 || x == MAP_WIDTH - 1 || y == MAP_HEIGHT - 1) {
                tiles.setWallAt(tiles.getTileLocation(x, y), true)
            }
        }
    }
}

const PLAYER_START_COL = 95
const PLAYER_START_ROW = 35
const HOME_PORT_COL = 93
const HOME_PORT_ROW = 33
const DOCK_COL = 58
const DOCK_ROW = 72
const SAILOR_START_COL = 56
const SAILOR_START_ROW = 72
const TRADER_COL = 54
const TRADER_ROW = 71
const CARGO_COL = 55
const CARGO_ROW = 74
const COLONY_COL = 52
const COLONY_ROW = 69
const COLONY_NPC_COL = 54
const COLONY_NPC_ROW = 71

let ship: Sprite = null
let pirate: Sprite = null
let sailor: Sprite = null
let cargo: Sprite = null
let onFoot = false
let talkedToTrader = false
let hasCargo = false
let pirateHitLock = false
let boostTicks = 0
let londonMessageShown = false

game.splash("The Atlantic Trade Route", "Sail to the Caribbean and bring cargo to London")
buildWorldMap()

function setSailorTerrainMode(onFoot: boolean): void {
    // Update collision around the colony when switching between ship and sailor.
    for (let x = 0; x < MAP_WIDTH; x++) {
        for (let y = 0; y < MAP_HEIGHT; y++) {
            const tileIndex = worldTerrain.getPixel(x, y)
            const boundary = x == 0 || y == 0 || x == MAP_WIDTH - 1 || y == MAP_HEIGHT - 1
            if (onFoot) {
                // The sailor walks on land and coast, never into ocean, forest,
                // shallow surf, the route marker, or mountains.
                tiles.setWallAt(tiles.getTileLocation(x, y), boundary || tileIndex == 1 || tileIndex == 4 || tileIndex == 5 || tileIndex == 6 || tileIndex == 7)
            } else {
                // The ship sails on water and shallow water; all land is solid.
                tiles.setWallAt(tiles.getTileLocation(x, y), boundary || tileIndex == 2 || tileIndex == 3 || tileIndex == 4 || tileIndex == 7)
            }
        }
    }
    if (onFoot) {
        // Buildings and props block the sailor.
        tiles.setWallAt(tiles.getTileLocation(COLONY_NPC_COL, COLONY_NPC_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(COLONY_COL, COLONY_ROW), true)
        tiles.setWallAt(tiles.getTileLocation(49, 67), true)
        tiles.setWallAt(tiles.getTileLocation(51, 66), true)
        tiles.setWallAt(tiles.getTileLocation(55, 69), true)
        tiles.setWallAt(tiles.getTileLocation(51, 70), true)
    }
}

function near(first: Sprite, second: Sprite, distance: number): boolean {
    return Math.abs(first.x - second.x) < distance &&
        Math.abs(first.y - second.y) < distance
}

ship = sprites.create(images.atlantic_trade_route_assets.ship.clone(), SpriteKind.Player)
tiles.placeOnTile(ship, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
ship.setFlag(SpriteFlag.StayInScreen, false)
ship.z = 20
controller.moveSprite(ship, 85, 85)
scene.cameraFollowSprite(ship)

pirate = sprites.create(images.atlantic_trade_route_assets.pirateShip.clone(), SpriteKind.Enemy)
tiles.placeOnTile(pirate, tiles.getTileLocation(76, 64))
pirate.follow(ship, 38)
pirate.z = 20

let london = sprites.create(images.atlantic_trade_route_assets.unionJackPort.clone(), SpriteKind.HomePort)
tiles.placeOnTile(london, tiles.getTileLocation(HOME_PORT_COL, HOME_PORT_ROW))
london.z = 16

let dock = sprites.create(images.atlantic_trade_route_assets.dock.clone(), SpriteKind.Dock)
tiles.placeOnTile(dock, tiles.getTileLocation(DOCK_COL, DOCK_ROW))
dock.z = 16

let colony = sprites.create(images.atlantic_trade_route_assets.colony.clone(), SpriteKind.Colony)
tiles.placeOnTile(colony, tiles.getTileLocation(COLONY_COL, COLONY_ROW))
colony.z = 15

let trader = sprites.create(images.atlantic_trade_route_assets.trader.clone(), SpriteKind.Trader)
tiles.placeOnTile(trader, tiles.getTileLocation(TRADER_COL, TRADER_ROW))
trader.z = 18

// Buildings and forts mark the colony and nearby coast.
let palmTree = sprites.create(images.atlantic_trade_route_assets.palmTree.clone(), SpriteKind.Decoration)
tiles.placeOnTile(palmTree, tiles.getTileLocation(49, 67))
let storehouse = sprites.create(images.atlantic_trade_route_assets.storehouse.clone(), SpriteKind.Decoration)
tiles.placeOnTile(storehouse, tiles.getTileLocation(51, 66))
let market = sprites.create(images.atlantic_trade_route_assets.marketStall.clone(), SpriteKind.Decoration)
tiles.placeOnTile(market, tiles.getTileLocation(55, 69))
let crates = sprites.create(images.atlantic_trade_route_assets.cratesAndBarrel.clone(), SpriteKind.Decoration)
tiles.placeOnTile(crates, tiles.getTileLocation(51, 70))

let fortOne = sprites.create(images.atlantic_trade_route_assets.fort.clone(), SpriteKind.Decoration)
tiles.placeOnTile(fortOne, tiles.getTileLocation(52, 55))
let fortTwo = sprites.create(images.atlantic_trade_route_assets.fortVariant2.clone(), SpriteKind.Decoration)
tiles.placeOnTile(fortTwo, tiles.getTileLocation(145, 72))

info.setLife(3)
info.setScore(0)

function goAshore() {
    onFoot = true
    setSailorTerrainMode(true)
    ship.setFlag(SpriteFlag.Invisible, true)
    pirate.setFlag(SpriteFlag.Invisible, true)
    pirate.setVelocity(0, 0)

    sailor = sprites.create(images.atlantic_trade_route_assets.sailor.clone(), SpriteKind.Sailor)
    tiles.placeOnTile(sailor, tiles.getTileLocation(SAILOR_START_COL, SAILOR_START_ROW))
    controller.moveSprite(sailor, 65, 65)
    scene.cameraFollowSprite(sailor)

    game.showLongText("You have reached the British Caribbean colony. Walk inland and press A beside the trader.", DialogLayout.Bottom)
}

function talkToTrader() {
    if (!talkedToTrader) {
        talkedToTrader = true
        game.showLongText("The trader explains that colonial raw materials are sent to Britain. This supports mercantilism by bringing wealth and resources back to the home country.", DialogLayout.Bottom)

        cargo = sprites.create(images.atlantic_trade_route_assets.cargo.clone(), SpriteKind.Cargo)
        tiles.placeOnTile(cargo, tiles.getTileLocation(CARGO_COL, CARGO_ROW))
    } else {
        game.showLongText("The cargo is ready. Pick up the crate and take it back to London.", DialogLayout.Bottom)
    }
}

function boardShip() {
    onFoot = false
    setSailorTerrainMode(false)

    sailor.destroy()
    ship.setFlag(SpriteFlag.Invisible, false)
    tiles.placeOnTile(ship, tiles.getTileLocation(60, 72))
    controller.moveSprite(ship, 85, 85)
    scene.cameraFollowSprite(ship)

    pirate.setFlag(SpriteFlag.Invisible, false)
    pirate.follow(ship, 38)

    if (hasCargo) {
        game.splash("Back aboard!", "Return to London with the cargo.")
    } else {
        game.splash("Back aboard!", "The trader is waiting inland.")
    }
}

controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!onFoot) {
        if (near(ship, dock, 40)) {
            goAshore()
        } else {
            game.splash("Find the dock", "Sail to the wooden pier and press A.")
        }
    } else {
        if (near(sailor, trader, 28)) {
            talkToTrader()
        } else if (near(sailor, dock, 40)) {
            boardShip()
        } else {
            game.splash("Explore the colony", "Find the trader or return to the dock.")
        }
    }
})

sprites.onOverlap(SpriteKind.Sailor, SpriteKind.Cargo, function (player, item) {
    if (onFoot && talkedToTrader && !hasCargo) {
        hasCargo = true
        item.destroy(effects.disintegrate)
        info.changeScoreBy(10)
        game.showLongText("Cargo collected! Return to the pier, press A to board, and sail back to London.", DialogLayout.Bottom)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.HomePort, function (player, port) {
    if (hasCargo && !onFoot) {
        info.changeScoreBy(50)
        game.splash("Victory!", "You delivered the Caribbean cargo to London.")
        game.over(true)
    } else if (!hasCargo && !onFoot && !londonMessageShown) {
        londonMessageShown = true
        game.splash("No cargo yet", "Visit the Caribbean colony first.")
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player, enemy) {
    if (!pirateHitLock && !onFoot) {
        pirateHitLock = true
        info.changeLifeBy(-1)
        tiles.placeOnTile(ship, tiles.getTileLocation(PLAYER_START_COL, PLAYER_START_ROW))
        tiles.placeOnTile(pirate, tiles.getTileLocation(76, 64))

        if (hasCargo) {
            hasCargo = false
            cargo = sprites.create(images.atlantic_trade_route_assets.cargo.clone(), SpriteKind.Cargo)
            tiles.placeOnTile(cargo, tiles.getTileLocation(CARGO_COL, CARGO_ROW))
            game.splash("Cargo lost!", "The crate was dropped at the colony.")
        }

        pause(800)
        pirateHitLock = false
    }
})

info.onLifeZero(function () {
    game.splash("Voyage lost", "The pirate caught your ship too many times.")
    game.over(false)
})

// Press B for a short speed boost.
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (!onFoot && boostTicks == 0) {
        boostTicks = 20
        controller.moveSprite(ship, 135, 135)
    }
})

game.onUpdateInterval(100, function () {
    if (boostTicks > 0) {
        boostTicks += -1
        if (boostTicks == 0 && !onFoot) {
            controller.moveSprite(ship, 85, 85)
        }
    }
})

game.showLongText("Use the arrow keys to sail. At the wooden dock, press A to go ashore. Walk to the trader and press A to learn about mercantilism. Pick up the cargo crate, return to the dock, and press A to board your ship. Sail back to London to win. Avoid the pirate ship. Each collision costs one life and drops any cargo. Press B for a short speed boost.", DialogLayout.Bottom)
