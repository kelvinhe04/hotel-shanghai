// Carga de modelos con caché; cada zona viste la geometría con sus propios materiales.
import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), C = new Map(); export let catalogo = null; export const avance = { pedidos: 0, listos: 0 };
export const cargarCatalogo = async () => catalogo = await fetch('m/catalogo.json').then(r => r.json());
export function carga(id) { if (!C.has(id)) { avance.pedidos++; C.set(id, L.loadAsync(`m/${id}.glb`).then(g => { avance.listos++; g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.isMesh) { if (o.geometry.attributes.color) o.geometry.deleteAttribute('color'); if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.material.vertexColors = false; } }); return g.scene; }).catch(e => { avance.listos++; C.delete(id); console.warn('modelo', id, e.message); return new THREE.Group(); })); } return C.get(id); }
export async function coloca(id, zona, { x = 0, y = 0, z = 0, r = 0, escala = 1, tinte = null, sombra = true } = {}) {
  const g = (await carga(id)).clone(true); g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(m => zona.deModelo(m, tinte)) : zona.deModelo(o.material, tinte); o.castShadow = sombra && !o.material.transparent; o.receiveShadow = true; } });
  g.position.set(x, y, z); g.rotation.y = r; g.scale.setScalar(escala); g.name = id; return g;
}
