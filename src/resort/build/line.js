import * as THREE from 'three';

/** The way the little train goes, round and back to where it began: in the village's axes. The halt is at its first point. */
const WAY = [[-14.5, 91.6], [-19.5, 94], [-21, 104], [-20.5, 113], [-23, 121], [-30, 127], [-39, 128.5], [-47, 134], [-51.5, 144], [-53, 158], [-55, 172], [-57, 186], [-58, 196], [-51, 204.5], [-38, 206], [-24, 209], [-10, 208], [8, 206], [24, 203], [38, 200], [50, 201], [56, 194], [57.3, 178], [57.6, 164], [57.9, 152], [56.6, 143], [53, 137], [46.6, 134.6], [38.5, 132], [35, 121], [30.5, 111], [25, 106.4], [19.5, 105], [14.5, 102.2], [10, 98.2], [0, 95], [-8, 92]];
export const track = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'); track.arcLengthDivisions = 900;
export const LONG = track.getLength();
/** The place `u` metres along it. */
export const onTrack = (u, out) => track.getPointAt((((u % LONG) + LONG) % LONG) / LONG, out);
