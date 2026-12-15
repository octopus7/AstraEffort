import { Color, MeshStandardMaterial } from 'three';

export const defaultTeam = '#2354de';
export const teamSlots = ['team','teamDark','teamLight'];
const base = {
  team:defaultTeam,teamDark:'#173799',teamLight:'#5387ff',
  ivory:'#fff1d8',white:'#fffdf4',sand:'#ccbaa1',navy:'#323549',dark:'#1d2131',
  rubber:'#242636',steel:'#747c90',gold:'#ffb317',glass:'#ffbf17',amber:'#d36a08',
  light:'#fff2ac',red:'#fa5338',ore:'#ffbb0d',oreLight:'#ffe14a',oreDark:'#ed8706'
};
export function teamColors(value) {
  const team = new Color(value);
  if(team.getHexString() === defaultTeam.slice(1)) {
    return {team,teamDark:new Color(base.teamDark),teamLight:new Color(base.teamLight)};
  }
  return {team,teamDark:team.clone().multiplyScalar(.43),
          teamLight:team.clone().lerp(new Color(0xffffff),.18)};
}
export function setTeamColor(palette, value) {
  for (const [key,color] of Object.entries(teamColors(value))) palette[key].color.copy(color);
  return palette;
}
export function createPalette(color=defaultTeam) {
  const palette={};
  for(const [name,hex] of Object.entries(base)) {
    const glossy = /glass|ore|light/i.test(name) && name!=='teamLight';
    const mat=new MeshStandardMaterial({name, color:hex, roughness:name==='rubber'?.9:glossy?.33:.59,
      metalness:name==='steel'?.37:name==='gold'?.18:0});
    if (name==='glass'||name==='light'||name.startsWith('ore')) {
      mat.emissive.copy(mat.color); mat.emissiveIntensity=name==='light'?.65:name==='glass'?.20:.08;
    }
    if(teamSlots.includes(name)) mat.userData.teamSlot=name;
    palette[name]=mat;
  }
  palette.dome = new MeshStandardMaterial({name:'dome',color:'#ffaf19',emissive:'#ff9200',
    emissiveIntensity:.12,transparent:true,opacity:.35,depthWrite:false,roughness:.24,metalness:.05});
  palette.cyan = new MeshStandardMaterial({name:'cyan',color:'#26d9ff',emissive:'#17c3ff',
    emissiveIntensity:.32,roughness:.27,metalness:.12});
  return setTeamColor(palette,color);
}

// Call once on each freshly instantiated GLB to isolate this faction from other clones.
export function bindTeam(root,palette) {
  const bind = mat => teamSlots.includes(mat.userData.teamSlot ?? mat.name)
    ? palette[mat.userData.teamSlot ?? mat.name] : mat;
  root.traverse(node=>{
    if (node.isMesh) node.material=Array.isArray(node.material) ? node.material.map(bind) : bind(node.material);
  });
}
// Signal colours stay legible even if the player takes the default red paint.
export function opponentPaint(player,preference='auto') {
  if(/^#[0-9a-f]{6}$/i.test(preference))return preference;
  const {h,s,l}=new Color(player).getHSL({});
  return ((h<.085||h>.88)&&s>.23&&l>.12)?'#204bc8':'#df3347';
}
