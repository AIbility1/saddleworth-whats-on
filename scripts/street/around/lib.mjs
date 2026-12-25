import fs from 'node:fs';export const N=new Map(),W=new Map(),R=new Map();for(const k of 'abcdefghij'){const f=`up-${k}.json`;if(fs.existsSync(f))for(const e of JSON.parse(fs.readFileSync(f)).elements)({node:N,way:W,relation:R})[e.type].set(e.id,e)}
const c=Math.cos(53.5488*Math.PI/180);export const scene=(lat,lon)=>{const X=(lon+2.0055)*111320*c*.99985+.5,Y=(lat-53.5488)*111290-.8;return [-(X+17.71)*.5167-(Y+88.08)*.8562,-((X+17.71)*.8562-(Y+88.08)*.5167)]};
export const pts=(w)=>w.nodes.map(i=>N.get(i)).filter(Boolean).map(n=>scene(n.lat,n.lon));
