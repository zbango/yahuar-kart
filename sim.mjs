import fs from 'node:fs'
import * as T from 'three'
const stub={style:{},addColorStop(){},querySelectorAll(){return []},getContext(){return new Proxy(this,{get:(o,k)=>o[k]||(()=>stub)})}}
const garage={leave(){}},camera={clearViewOffset(){}},machine=()=>{},pilot=()=>{}
const document={querySelector:()=>stub,createElement:()=>stub},window={}
let onblur,onkeydown,onkeyup
let code=fs.readFileSync('src/copa.js','utf8')
eval(code.slice(code.indexOf('const $'),code.indexOf('const renderer'))+'\n'+code.slice(code.indexOf('const tracks'),code.indexOf('function draw'))+`
for(let difficultyTest of [0,1,2]){
 difficulty=difficultyTest;score=names.map(()=>0)
 for(level=0;level<3;level++){
  start();keys.add('w')
 for(let j=0;j<90*200&&state==='race';j++){let c=cars[0];keys.delete('d');keys.delete('a');let e=c.x+c.slide*.21;if(abs(e)>.4)keys.add(e>0?'d':'a');tick(1/90)}
 console.log(level,difficulty,state,clock.toFixed(1),order.indexOf(cars[0])+1,cars.map(c=>c.d.toFixed(0)))
 if(state!=='results'||cars[0].times.length!==3)throw Error('race failed')
 }
 podium()
}`)
