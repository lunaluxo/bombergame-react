const skins = {
  default: {
    img: 'assets/skin/default.png',
    w:42, h:42, sw:42, sh:42,
    vision: { row: 2, num: 1 },
    frameTime:120, stopTime:180, drawScale:1, gameScale: 1, feetPxFromBottom:8,
    movement: { up:{row:0,count:4}, right:{row:1,count:4}, down:{row:2,count:4}, left:{row:3,count:4} },
    stopping: { up:{row:0,count:1}, right:{row:1,count:1}, down:{row:2,count:1}, left:{row:3,count:1} },
    mirror:false,
    collection: "no", type: "free"
  },
  private_Coll: {
    img: 'assets/skin/private_Coll.png',
    w:48, h:48, sw:48, sh:48,
    vision: { row: 2, num: 1 },
    frameTime:120, stopTime:180, drawScale:1, gameScale: 1, feetPxFromBottom:8,
    movement: { up:{row:0,count:8}, right:{row:1,count:8}, down:{row:2,count:8}, left:{row:3,count:8} },
    stopping: { up:{row:0,count:8}, right:{row:1,count:8}, down:{row:2,count:8}, left:{row:3,count:8} },
    mirror:false,
    collection: "private", type: "no_sale"
  },
  white_mouse: {
    img: 'assets/skin/white_mouse.png',
    w:48, h:48, sw:48, sh:48,
    vision: { row: 2, num: 1 },
    frameTime:120, stopTime:5000, drawScale:1, gameScale: 1, feetPxFromBottom:8,
    movement: { up:{row:0,count:4}, right:{row:1,count:4}, down:{row:2,count:4}, left:{row:3,count:4} },
    stopping: { up:{row:0,count:1}, right:{row:1,count:1}, down:{row:2,count:1}, left:{row:3,count:1} },
    mirror:false,
    collection: "rare", type: "sale"

  },
  private_Hamt: {
    img: 'assets/skin/private_Hamt.png',
    w:48, h:48, sw:48, sh:48,
    vision: { row: 2, num: 1 },
    frameTime:220, stopTime:400, drawScale:1, gameScale: 1, feetPxFromBottom:8,
    movement: { up:{row:0,count:3}, right:{row:1,count:3}, down:{row:2,count:3} },
    stopping: { up:{row:3,count:3}, right:{row:4,count:3}, down:{row:5,count:3} },
    mirror: true,
    collection: "private", type: "no_sale"
  },
  private_Mona: {
    img: 'assets/skin/private_Mona.png',
    w:28, h:28, sw:28, sh:28,
    vision: { row: 2, num: 1 },
    frameTime:150, stopTime:200, drawScale:1.5, gameScale: 1.2, feetPxFromBottom:8,
    movement: { up:{row:0,count:8}, right:{row:1,count:8}, down:{row:2,count:8} },
    stopping: { up:{row:3,count:8}, right:{row:4,count:8}, down:{row:5,count:8} },
    mirror: true,
    collection: "private", type: "no_sale"
  },
  private_Cell: {
    img: 'assets/skin/private_Cell.png',
    w:68, h:78, sw:68, sh:78,
    vision: { row: 2, num: 1 },
    frameTime:220, stopTime:250, drawScale:0.75, gameScale: 0.9, feetPxFromBottom:8,
    movement: { up:{row:0,count:4}, right:{row:1,count:4}, down:{row:2,count:4} },
    stopping: { up:{row:3,count:4}, right:{row:4,count:4}, down:{row:5,count:4} },
    mirror:true,
    collection: "unical", type: "no_sale"
  },
  pony_17dhdo3nfdy73: {
    img: 'assets/skin/pony/pp_kySf0p19haWS.png',
    w:54, h:54, sw:54, sh:54,
    vision: { row: 2, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.75, gameScale: 0.9, feetPxFromBottom:8,
    movement: {  up:{row:0,count:4}, right:{row:1,count:4}, down:{row:2,count:4}, left:{row:3,count:4} },
    stopping: { up:{row:0,count:1}, right:{row:1,count:1}, down:{row:2,count:1}, left:{row:3,count:1} },
    mirror:false,
    collection: "super_rare", type: "sale"
  },
  pony_celesti: {
    img: 'assets/skin/pony/pp_celestia.png',
    w:74, h:64, sw:74, sh:64,
    vision: { row: 2, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.75, gameScale: 0.9, feetPxFromBottom:8,
    movement: {  up:{row:0,count:12}, right:{row:1,count:12}, down:{row:2,count:12} },
    stopping: { up:{row:3,count:10}, right:{row:4,count:10}, down:{row:5,count:10} },
    mirror:true,
    collection: "unical", type: "sale"
  },
  unical_kKoIwn21: {
    img: 'assets/skin/unical/un_kKoIwn21.png',
    w:48, h:48, sw:48, sh:48,
    vision: { row: 2, num: 1 },
    frameTime:140, stopTime:0, drawScale:0.8, gameScale: 0.9, feetPxFromBottom:8,
    movement: {  up:{row:0,count:8}, right:{row:1,count:8}, down:{row:2,count:8} },
    stopping: { up:{row:0,count:1}, right:{row:1,count:1}, down:{row:2,count:1} },
    mirror:true,
    collection: "unical", type: "sale"
  },
  unical_1dvT2HOqajv: {
    img: 'assets/skin/unical/dumba.png',
    w:32, h:32, sw:32, sh:32,
    vision: { row: 0, num: 1 },
    frameTime:120, stopTime:0, drawScale:1, gameScale: 1,feetPxFromBottom:8,
    movement: {  up:{row:3,count:3}, right:{row:2,count:3}, down:{row:0,count:3} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "unical", type: "sale"
  },
  unical_7kIz9sL1: {
    img: 'assets/skin/unical/trollface.png',
    w:32, h:32, sw:32, sh:32,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:1, gameScale: 1, feetPxFromBottom:8,
    movement: {  up:{row:3,count:3}, right:{row:2,count:3}, down:{row:0,count:3} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "unical", type: "sale"
  },
  rare_cbcharacter5c3ter513: {
    img: 'assets/skin/rare/cbcharacter513.png',
    w:32, h:48, sw:32, sh:48,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.9, gameScale: 0.9, feetPxFromBottom:8,
    movement: {  up:{row:3,count:4}, right:{row:2,count:4}, down:{row:0,count:4} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  },
  rare_cbcharactvx606: {
    img: 'assets/skin/rare/cbcharactvx606.png',
    w:32, h:32, sw:32, sh:32,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:1.1, gameScale: 1, feetPxFromBottom:8,
    movement: {  up:{row:3,count:3}, right:{row:2,count:3}, down:{row:0,count:3} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  },
  super_rare_cbcharactvc305: {
    img: 'assets/skin/super_rare/cobaka_cyborg.png',
    w:64, h:64, sw:64, sh:64,
    vision: { row: 2, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.75, gameScale: 0.9, feetPxFromBottom:8,
    movement: {  up:{row:0,count:4}, right:{row:1,count:4}, down:{row:2,count:4} },
    stopping: { up:{row:0,count:1}, right:{row:1,count:1}, down:{row:2,count:1} },
    mirror:true,
    collection: "super_rare", type: "sale"
  },
  rare_bdcharactv881: {
    img: 'assets/skin/rare/goku.png',
    w:32, h:48, sw:32, sh:48,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:1.1, gameScale: 1, feetPxFromBottom:8,
    movement: {  up:{row:3,count:4}, right:{row:2,count:4}, down:{row:0,count:4} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  },
  super_rare_bdcharbaev387: {
    img: 'assets/skin/super_rare/Invader1.png',
    w:60, h:48, sw:60, sh:48,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.7, gameScale: 0.8, feetPxFromBottom:8,
    movement: {  up:{row:3,count:4}, right:{row:2,count:4}, down:{row:0,count:4} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "super_rare", type: "sale"
  },
  rare_ujoawjsiaowjq8w: {
    img: 'assets/skin/rare/oola.png',
    w:32, h:48, sw:32, sh:48,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.8, gameScale: 0.8, feetPxFromBottom:8,
    movement: {  up:{row:3,count:4}, right:{row:2,count:4}, down:{row:0,count:4} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  },
  rare_dyuawgqosao3yd98: {
    img: 'assets/skin/rare/redhair.png',
    w:52, h:72, sw:52, sh:72,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.65, gameScale: 0.8, feetPxFromBottom:8,
    movement: {  up:{row:3,count:3}, right:{row:2,count:3}, down:{row:0,count:3} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  },
  rare_ndjsow81xmnqu782: {
    img: 'assets/skin/rare/sailorchibimoon.png',
    w:32, h:48, sw:32, sh:48,
    vision: { row: 0, num: 1 },
    frameTime:150, stopTime:0, drawScale:0.85, gameScale: 0.8, feetPxFromBottom:8,
    movement: {  up:{row:3,count:4}, right:{row:2,count:4}, down:{row:0,count:4} },
    stopping: { up:{row:3,count:1}, right:{row:2,count:1}, down:{row:0,count:1} },
    mirror:true,
    collection: "rare", type: "sale"
  }
};

export default skins;

async function getSkin() {
  const res = await fetch('/api/user/me', {credentials:  'same-origin'});
  const data = await res.json();
  if (data && data.user && data.user.skin) {
    return data.user.skin;
  }
}
