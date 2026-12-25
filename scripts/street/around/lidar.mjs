// 1 m ground and roof heights for the box round Uppermill, in tiles
import fs from 'node:fs';const O=[399636,405802];// checked against wide.json below
const w=JSON.parse(fs.readFileSync(new URL('../wide.json',import.meta.url)));O[0]=w.origin[0];O[1]=w.origin[1];
export const BOX={x0:-1440,x1:1250,z0:-1800,z1:652};export const toXY=(x,z)=>{const y=-z;return [-.5167*x+.8562*y-17.71,-.8562*x-.5167*y-88.08]};
const c=[[BOX.x0,BOX.z0],[BOX.x1,BOX.z0],[BOX.x0,BOX.z1],[BOX.x1,BOX.z1]].map(q=>toXY(...q));const X=c.map(q=>q[0]),Y=c.map(q=>q[1]);export const EX={x0:Math.floor(Math.min(...X))-20,x1:Math.ceil(Math.max(...X))+20,y0:Math.floor(Math.min(...Y))-20,y1:Math.ceil(Math.max(...Y))+20,O};
if(process.argv[1].endsWith('lidar.mjs')){console.log('origin',O,'extent',EX);
const S={dtm:['lidar-composite-digital-terrain-model-dtm-1m','13787b9a-26a4-4775-8523-806d13af58fc__Lidar_Composite_Elevation_DTM_1m'],dsm:['lidar-composite-digital-surface-model-first-return-dsm-1m','df4e3ec3-315e-48aa-aaaf-b5ae74d7b2bb__Lidar_Composite_Elevation_FZ_DSM_1m']};
const J=[];const T=1000;for(const k in S)for(let e=EX.x0;e<EX.x1;e+=T)for(let n=EX.y0;n<EX.y1;n+=T)J.push([k,e,Math.min(EX.x1,e+T),n,Math.min(EX.y1,n+T)]);console.log(J.length,'tiles');
const run=async([k,a,b,c,d])=>{const f=`l-${k}_${a}_${b}_${c}_${d}.tif`;if(fs.existsSync(f))return;try{const u=`https://environment.data.gov.uk/spatialdata/${S[k][0]}/wcs?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=${S[k][1]}&format=image/tiff&subset=E(${O[0]+a},${O[0]+b})&subset=N(${O[1]+c},${O[1]+d})`;const r=await fetch(u,{signal:AbortSignal.timeout(40000)});const x=Buffer.from(await r.arrayBuffer());if(x[0]!==73&&x[0]!==77)throw r.status+' '+x.toString('latin1',0,150);fs.writeFileSync(f,x);console.log(f,x.length)}catch(e){console.log(f,'FAILED',String(e))}};
const t=Date.now();let i=0;await Promise.all([0,1,2].map(async()=>{while(i<J.length)await run(J[i++])}));console.log(Date.now()-t,'ms')}
