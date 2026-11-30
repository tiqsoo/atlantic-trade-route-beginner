namespace SpriteKind {
    export const HomePort = SpriteKind.create()
    export const Dock = SpriteKind.create()
    export const Colony = SpriteKind.create()
    export const Trader = SpriteKind.create()
    export const Cargo = SpriteKind.create()
    export const Sailor = SpriteKind.create()
    export const Decoration = SpriteKind.create()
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

let ship: Sprite = null
let pirate: Sprite = null
let sailor: Sprite = null
let cargo: Sprite = null
let onFoot = false
let talkedToTrader = false
let hasCargo = false
let pirateHitLock = false
let boostTicks = 0

game.splash("The Atlantic Trade Route", "Sail to the Caribbean and bring cargo to London")

// This is the original world map. Land and water get different walls.
tiles.setCurrentTilemap(tilemap`level1`)

function setLandWalls(wall: boolean) {
    tiles.getTilesByType(myTiles.tile2).forEach(function (tile) {
        tiles.setWallAt(tile, wall)
    })
}

function setWaterWalls(wall: boolean) {
    tiles.getTilesByType(myTiles.tile1).forEach(function (tile) {
        tiles.setWallAt(tile, wall)
    })
}

function near(first: Sprite, second: Sprite, distance: number): boolean {
    return Math.abs(first.x - second.x) < distance &&
        Math.abs(first.y - second.y) < distance
}

setLandWalls(true)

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
tiles.placeOnTile(colony, tiles.getTileLocation(52, 69))
colony.z = 15

let trader = sprites.create(images.atlantic_trade_route_assets.trader.clone(), SpriteKind.Trader)
tiles.placeOnTile(trader, tiles.getTileLocation(TRADER_COL, TRADER_ROW))
trader.z = 18

// A few buildings make the colony easier to recognize.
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
    setLandWalls(false)
    setWaterWalls(true)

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
    setWaterWalls(false)
    setLandWalls(true)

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
        game.splash("Victory!", "You delivered the Caribbean cargo to London.")
        info.changeScoreBy(50)
        game.over(true)
    } else if (!hasCargo && !onFoot) {
        game.showLongText("The ship is back in London, but it has no cargo. Visit the Caribbean colony first.", DialogLayout.Bottom)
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
