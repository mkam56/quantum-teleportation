import test from 'node:test';
import assert from 'node:assert/strict';
import {bornProbabilities,trial,packet,testSample,recordStatus} from '../dist/bb84-physics.js';
import {seededRandom} from '../dist/network.js';
test('BB84 Born probabilities for all four polarizations',()=>{
 for(const basis of [0,1])for(const bit of [0,1]) {
 assert.deepEqual(bornProbabilities({basis,bit},basis),bit?[0,1]:[1,0]);
 assert.deepEqual(bornProbabilities({basis,bit},1-basis),[.5,.5]);
 }
});
test('wrong Eve basis can preserve or flip a matching Bob bit',()=>{
 const p={bit:1,aliceBasis:0,bobBasis:0};
 assert.equal(trial(p,0).received,1);
 assert.equal(trial(p,1,()=>.1).error,false);
 assert.equal(trial(p,1,()=>.9).error,true);
 assert.deepEqual(trial(p,1,()=>.1).bobProbabilities,[.5,.5]);
});
test('seeded packets replay immutable records and compare identical inputs',()=>{
 const a=packet(84,1),b=packet(84,0);assert.deepEqual(a,packet(84,1));
 assert.ok(Object.isFrozen(a)&&Object.isFrozen(a[0])&&Object.isFrozen(a[0].eve));
 a.forEach((r,i)=>{for(const key of ['bit','aliceBasis','bobBasis'])assert.equal(r[key],b[i][key]);});
 assert.equal(b.filter(r=>r.error).length,0);
 assert.notDeepEqual(a,packet(85,1));
});
test('random test sample excludes secret bits and discarded records',()=>{
 const rows=packet(55,1),sample=testSample(rows,55);
 assert.deepEqual(sample,testSample(rows,55));assert.equal(new Set(sample).size,sample.length);
 for(const i of sample)assert.ok(rows[i].kept);
 rows.forEach((r,i)=>{const s=recordStatus(r,i,sample,4);if(s==='secret')assert.ok(!sample.includes(i)&&r.kept);if(!r.kept)assert.equal(s,'discard');});
});
test('full and partial intercept resend converge to f/4; no intercept stays error free',()=>{
 for(const f of [0,.5,1]){const rows=packet(52,f,50000).filter(r=>r.kept);const q=rows.filter(r=>r.error).length/rows.length;assert.ok(Math.abs(q-f/4)<.012);}
 const rng=seededRandom(44);const p={bit:1,aliceBasis:0,bobBasis:0};const trials=Array.from({length:10000},()=>trial(p,1,rng));assert.ok(Math.abs(trials.filter(r=>r.error).length/10000-.5)<.025);
});
