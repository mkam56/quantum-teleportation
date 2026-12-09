import {seededRandom} from './network.js';
import {photonPacket, interceptPhoton, receivePhoton} from './network-lab-physics.js';

// Real Jones vectors: Z = vertical/horizontal; X = +45°/−45°.
export const polarizationVectors = [[[1,0],[0,1]], [[Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2]]];
export function bornProbabilities(state, basis) {
  const vector = polarizationVectors[state.basis][state.bit];
  return polarizationVectors[basis].map(output => Math.round((vector[0]*output[0]+vector[1]*output[1])**2*1e12)/1e12);
}
export function trial(photon, eveBasis = null, random = Math.random) {
  const eve = eveBasis === null ? null : interceptPhoton(photon, eveBasis, random);
  return Object.freeze({...photon, eve: eve && Object.freeze(eve),
    eveProbabilities: eve && Object.freeze(bornProbabilities({basis:photon.aliceBasis,bit:photon.bit},eveBasis)),
    bobProbabilities: Object.freeze(bornProbabilities(eve ?? {basis:photon.aliceBasis,bit:photon.bit},photon.bobBasis)),
    ...receivePhoton(photon,eve,random)});
}
export function packet(seed, fraction, size = 24) {
  // Separate streams keep Alice/Bob preparations and sample selection comparable across modes.
  const inputs = photonPacket(size,seededRandom(seed));
  const random = seededRandom(seed ^ 0x84a);
  return Object.freeze(inputs.map(input => trial(input, random()<fraction ? Number(random()<.5) : null,random)));
}
export function testSample(rows, seed) {
  const indices = rows.flatMap((row,i)=>row.kept ? [i] : []);
  const random = seededRandom(seed ^ 0x51f7);
  for(let i=indices.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [indices[i],indices[j]]=[indices[j],indices[i]]; }
  return Object.freeze(indices.slice(0,Math.ceil(indices.length/2)));
}
export function recordStatus(row,index,sample,stage) {
  if(stage<3) return 'pending';
  if(!row.kept) return 'discard';
  if(stage<4) return 'kept';
  if(!sample.includes(index)) return 'secret';
  return row.error ? 'error' : 'match';
}
