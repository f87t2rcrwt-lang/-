export function createFurnitureDefinitions({THREE,M,cube,geo}) {
function makeSofa(){const g=new THREE.Group();cube(g,M.darkWood,[0,.25,0],[2.5,.28,.96]);cube(g,M.fabric,[0,.55,-.08],[2.36,.42,.82]);cube(g,M.fabric,[0,.98,-.38],[2.38,.98,.24]);cube(g,M.fabric,[-1.12,.68,0],[.28,.72,1.02]);cube(g,M.fabric,[1.12,.68,0],[.28,.72,1.02]);for(const x of [-.65,0,.65]){cube(g,M.linen,[x,.79,.06],[.63,.18,.66]);cube(g,M.linen,[x,.99,-.48],[.54,.48,.12])}for(const x of [-1,1])cube(g,M.wood,[x,.12,.02],[.08,.24,.08]);return g}
function makeArmchair(){const g=new THREE.Group();cube(g,M.fabric,[0,.5,0],[1.08,.42,.9]);cube(g,M.fabric,[0,.91,-.36],[1.08,.92,.2]);cube(g,M.fabric,[-.48,.68,0],[.16,.64,.92]);cube(g,M.fabric,[.48,.68,0],[.16,.64,.92]);cube(g,M.wood,[0,.2,0],[.88,.12,.7]);return g}
function makeBed(){const g=new THREE.Group();cube(g,M.darkWood,[0,.25,0],[2.12,.32,2.24]);cube(g,M.fabricDark,[0,.5,0],[2.02,.34,2.12]);cube(g,M.linen,[0,.72,.18],[1.94,.18,1.58]);cube(g,M.linen,[0,.84,-.72],[1.88,.24,.48]);cube(g,M.wood,[0,.9,-1.12],[2.16,1.12,.14]);for(const x of [-.53,.53])cube(g,M.ceramic,[x,.9,-.73],[.72,.18,.48]);return g}
function makeDesk(){const g=new THREE.Group();cube(g,M.wood,[0,.83,0],[1.75,.12,.82]);for(const x of [-.78,.78])for(const z of [-.32,.32])cube(g,M.metal,[x,.4,z],[.055,.8,.055]);cube(g,M.darkWood,[.48,.58,-.16],[.48,.42,.62]);cube(g,M.black,[-.25,1.0,-.17],[.48,.035,.34]);cube(g,M.metal,[-.25,1.13,-.31],[.46,.25,.025]);return g}
function makeDining(){const g=new THREE.Group();cube(g,M.wood,[0,.78,0],[2.1,.12,1]);for(const x of [-.88,.88])for(const z of [-.36,.36])cube(g,M.darkWood,[x,.38,z],[.09,.76,.09]);return g}
function makeKitchenIsland(){const g=new THREE.Group();cube(g,M.linen,[0,.48,0],[1.9,.92,.95]);cube(g,M.wood,[0,.98,0],[2.02,.12,1.04]);for(const x of [-.55,.55]){cube(g,M.wood,[x,.48,.485],[.82,.78,.035]);for(const y of [.22,.48,.74])cube(g,M.darkWood,[x,y,.51],[.56,.025,.02])}return g}
function makeChair(){const g=new THREE.Group();cube(g,M.wood,[0,.53,0],[.55,.12,.55]);cube(g,M.wood,[0,.95,-.22],[.55,.78,.09]);for(const x of [-.22,.22])for(const z of [-.22,.22])cube(g,M.darkWood,[x,.25,z],[.055,.5,.055]);return g}
function makeWardrobe(){const g=new THREE.Group();cube(g,M.darkWood,[0,1.25,0],[1.65,2.5,.68]);cube(g,M.wood,[-.4,1.25,.36],[.78,2.38,.035]);cube(g,M.wood,[.4,1.25,.36],[.78,2.38,.035]);for(const x of [-.12,.12])geo(g,new THREE.SphereGeometry(.035,12,10),M.metal,[x,1.25,.4]);return g}
function makeShelf(){const g=new THREE.Group();for(const y of [.15,.75,1.35,1.95])cube(g,M.wood,[0,y,0],[1.35,.07,.34]);for(const x of [-.62,.62])cube(g,M.darkWood,[x,1.05,0],[.08,2.15,.42]);const cs=[0x9c6a50,0x596e7c,0xc0ad8e,0x657a62];for(let i=0;i<9;i++)cube(g,new THREE.MeshStandardMaterial({color:cs[i%4],roughness:.9}),[-.48+(i%3)*.42,.34+Math.floor(i/3)*.6,.02],[.23,.27,.25]);return g}
function makeLamp(){const g=new THREE.Group();geo(g,new THREE.CylinderGeometry(.025,.035,1.3,16),M.metal,[0,.68,0]);geo(g,new THREE.CylinderGeometry(.34,.18,.42,32,1,true),M.linen,[0,1.45,0]);geo(g,new THREE.CylinderGeometry(.23,.23,.06,24),M.metal,[0,.07,0]);const l=new THREE.PointLight(0xffdcae,16,7,2);l.position.set(0,1.4,0);g.add(l);return g}
function makePlant(){const g=new THREE.Group();geo(g,new THREE.CylinderGeometry(.22,.16,.42,24),M.ceramic,[0,.21,0]);geo(g,new THREE.CylinderGeometry(.035,.05,.9,12),M.wood,[0,.78,0]);for(let i=0;i<9;i++){const a=i*2.399,r=.35+(i%3)*.09;const l=geo(g,new THREE.SphereGeometry(.22,16,12),i%2?M.leaf:M.leaf2,[Math.cos(a)*r,1+(i%4)*.14,Math.sin(a)*r],[.6,1.45,.32]);l.rotation.z=-Math.cos(a)*.5;l.rotation.x=Math.sin(a)*.45}return g}
function makeRug(){const g=new THREE.Group();cube(g,M.fabricDark,[0,.025,0],[2.5,.05,1.8]);for(let x=-1.05;x<=1.05;x+=.15)cube(g,M.linen,[x,.055,0],[.012,.012,1.55]);return g}
function makeTV(){const g=new THREE.Group();cube(g,M.black,[0,1.1,0],[1.65,1,.07]);cube(g,M.metal,[0,.56,.05],[.45,.08,.28]);cube(g,new THREE.MeshStandardMaterial({color:0x141d25,roughness:.12,metalness:.2}),[0,1.1,.042],[1.53,.88,.012]);return g}
function makeKitchenCabinet(){
 const g=new THREE.Group();
 cube(g,M.linen,[0,.44,0],[1.0,.84,.62]);cube(g,M.wood,[0,.88,0],[1.04,.08,.68]);
 for(const x of [-.25,.25]){cube(g,M.linen,[x,.42,.32],[.48,.76,.025]);cube(g,M.metal,[x,.46,.36],[.12,.025,.025])}
 cube(g,M.linen,[0,.78,-.31],[.96,.14,.025]);return g;
}
function makeDoor(){
 const g=new THREE.Group();cube(g,M.darkWood,[0,1.05,0],[.96,2.12,.08]);
 cube(g,M.linen,[-.27,1.4,.046],[.38,.68,.025]);cube(g,M.linen,[.27,1.4,.046],[.38,.68,.025]);
 cube(g,M.linen,[0,.62,.046],[.78,.42,.025]);
 geo(g,new THREE.SphereGeometry(.045,16,12),M.metal,[.36,1.02,.105]);return g;
}
function makeBathtub(){
 const g=new THREE.Group();geo(g,new THREE.CylinderGeometry(.56,.48,.42,48,1,true),M.ceramic,[0,.28,0]);
 geo(g,new THREE.CylinderGeometry(.47,.42,.3,48),M.fabricDark,[0,.27,0]);
 geo(g,new THREE.TorusGeometry(.53,.055,12,48),M.ceramic,[0,.48,0]).rotation.x=Math.PI/2;
 for(const x of [-.42,.42])for(const z of [-.36,.36])cube(g,M.metal,[x,.08,z],[.07,.16,.07]);return g;
}
function makeShower(){
 const g=new THREE.Group();cube(g,M.ceramic,[0,.06,0],[1.0,.12,1.0]);
 const glass=new THREE.MeshPhysicalMaterial({color:0xc9e0e5,transparent:true,opacity:.22,roughness:.08,metalness:.1});
 cube(g,glass,[-.48,1,.0],[.035,1.9,1]);cube(g,glass,[0,1,-.48],[1,.9,.035]);
 for(const x of [-.48,0,.48])cube(g,M.metal,[x,1,.0],[.025,2,.025]);
 geo(g,new THREE.CylinderGeometry(.05,.05,.22,16),M.metal,[.35,1.9,-.35]);return g;
}
function makeSink(){
 const g=new THREE.Group();geo(g,new THREE.CylinderGeometry(.12,.2,.72,32),M.ceramic,[0,.36,0]);
 geo(g,new THREE.SphereGeometry(.52,32,20),M.ceramic,[0,.83,0],[1,.36,.78]);
 geo(g,new THREE.TorusGeometry(.42,.035,10,40),M.ceramic,[0,.83,0]).rotation.x=Math.PI/2;
 geo(g,new THREE.CylinderGeometry(.025,.025,.28,12),M.metal,[.24,1.08,-.28]);return g;
}
function makeToilet(){
 const g=new THREE.Group();geo(g,new THREE.SphereGeometry(.44,32,24),M.ceramic,[0,.28,.08],[.82,.72,1.08]);
 cube(g,M.ceramic,[0,.65,-.42],[.78,.82,.22]);
 geo(g,new THREE.TorusGeometry(.32,.055,12,40),M.black,[0,.52,.08]).rotation.x=Math.PI/2;
 cube(g,M.ceramic,[0,1.02,-.48],[.74,.06,.18]);return g;
}
function makeSauna(){
 const g=new THREE.Group(),panel=M.darkWood,trim=M.wood,glass=new THREE.MeshPhysicalMaterial({color:0xb9cbd0,transparent:true,opacity:.22,roughness:.08,metalness:.1});
 cube(g,panel,[0,1.08,0],[2.65,2.16,2.25]);
 cube(g,panel,[0,1.06,1.14],[2.55,2.05,.08]);
 cube(g,panel,[-1.31,1.06,0],[.08,2.05,2.25]);
 cube(g,panel,[1.31,1.06,0],[.08,2.05,2.25]);
 cube(g,trim,[0,2.18,0],[2.7,.1,2.3]);
 cube(g,glass,[0,1.05,1.19],[.82,1.95,.035]);
 for(const x of [-.43,.43])cube(g,M.metal,[x,1.05,1.22],[.035,2,.05]);
 for(const y of [.58,1.02]){cube(g,trim,[0,y,-.55],[2.15,.12,.58]);cube(g,panel,[0,y-.12,-.55],[2.2,.06,.65])}
 cube(g,M.metal,[.83,.47,-.66],[.52,.72,.52]);
 for(let i=0;i<8;i++){const stone=new THREE.MeshStandardMaterial({color:0x70716c,roughness:.9});geo(g,new THREE.DodecahedronGeometry(.11+Math.random()*.06,0),stone,[.7+(i%3)*.1,.9+Math.floor(i/3)*.09,-.65+(i%2)*.12])}
 for(let i=0;i<7;i++)cube(g,trim,[-1.12+i*.37,2.28,-.35],[.06,.08,1.45]);
 const glow=new THREE.PointLight(0xffb875,12,4,2);glow.position.set(0,1.9,-.35);g.add(glow);
 return g;
}
function makePool(){
 const g=new THREE.Group(),stone=new THREE.MeshStandardMaterial({color:0xb7b0a2,roughness:.78}),edge=new THREE.MeshStandardMaterial({color:0xe4ded2,roughness:.38});
 cube(g,stone,[0,.1,0],[3.3,.24,5.35]);
 cube(g,stone,[-1.57,.34,0],[.16,.5,5.35]);cube(g,stone,[1.57,.34,0],[.16,.5,5.35]);
 cube(g,stone,[0,.34,-2.6],[3.3,.5,.16]);cube(g,stone,[0,.34,2.6],[3.3,.5,.16]);
 cube(g,edge,[0,.58,-2.6],[3.4,.12,.24]);cube(g,edge,[0,.58,2.6],[3.4,.12,.24]);
 cube(g,edge,[-1.65,.58,0],[.24,.12,5.35]);cube(g,edge,[1.65,.58,0],[.24,.12,5.35]);
 const water=new THREE.MeshPhysicalMaterial({color:0x5ca4b0,metalness:.12,roughness:.1,transparent:true,opacity:.82,transmission:.22,thickness:.35});
 cube(g,water,[0,.42,0],[3.02,.04,5.02]);
 for(let i=0;i<5;i++)cube(g,M.metal,[1.82,.18+i*.18,1.8],[.08,.06,.75]);
 for(let i=0;i<5;i++)cube(g,M.metal,[1.82,.18+i*.18,1.05],[.08,.06,.75]);
 return g;
}
function makeFireplace(){
 const g=new THREE.Group();
 const stone=new THREE.MeshStandardMaterial({color:0xaaa79f,roughness:.86});
 const casing=new THREE.MeshStandardMaterial({color:0x252b2e,metalness:.62,roughness:.32});
 const interior=new THREE.MeshStandardMaterial({color:0x090c0e,metalness:.15,roughness:.42});
 const logMat=new THREE.MeshStandardMaterial({color:0x553322,roughness:.94});
 const emberMat=new THREE.MeshStandardMaterial({color:0xff5b16,emissive:0xff3508,emissiveIntensity:1.9,roughness:.78});
 // Low stone hearth and a wall-mounted, sealed steel firebox.
 cube(g,stone,[0,.12,0],[1.92,.24,1.12]);
 cube(g,casing,[0,.88,-.08],[1.58,1.22,.82]);
 cube(g,interior,[0,.88,.345],[1.34,.87,.045]);
 cube(g,stone,[0,1.57,-.15],[1.72,.13,.95]);
 // Door frame and panoramic fire-resistant glazing.
 for(const x of [-.72,.72])cube(g,casing,[x,.9,.385],[.09,1.0,.11]);
 for(const y of [.39,1.41])cube(g,casing,[0,y,.385],[1.53,.09,.11]);
 const glass=new THREE.MeshPhysicalMaterial({color:0xb7c4c6,metalness:.08,roughness:.08,transparent:true,opacity:.2,transmission:.72,thickness:.025,side:THREE.DoubleSide});
 geo(g,new THREE.PlaneGeometry(1.32,.84),glass,[0,.9,.445]);
 cube(g,interior,[0,.47,.36],[1.2,.06,.04]);
 cube(g,emberMat,[0,.52,.34],[1.08,.035,.16]);
 for(const [x,y,z,angle] of [[-.27,.58,.34,.16],[.18,.59,.34,-.13],[0,.62,.31,.05]]){
  const log=geo(g,new THREE.CylinderGeometry(.055,.065,.72,14),logMat,[x,y,z]);log.rotation.z=Math.PI/2+angle;
 }
 const flameShapes=[
  {x:-.43,w:.28,h:.51,c:0xff7626},{x:-.17,w:.34,h:.68,c:0xffb52e},
  {x:.15,w:.31,h:.58,c:0xff7621},{x:.4,w:.22,h:.43,c:0xffd05a}
 ];
 for(const f of flameShapes){
  const s=new THREE.Shape();s.moveTo(-f.w/2,0);
  s.bezierCurveTo(-f.w*.7,f.h*.35,-f.w*.05,f.h*.65,0,f.h);
  s.bezierCurveTo(f.w*.45,f.h*.55,f.w*.8,f.h*.32,f.w/2,0);s.closePath();
  const mat=new THREE.MeshBasicMaterial({color:f.c,transparent:true,opacity:.86,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
  geo(g,new THREE.ShapeGeometry(s,18),mat,[f.x,.58,.41]);
 }
 cube(g,casing,[0,1.93,-.33],[.34,.48,.34]);
 cube(g,casing,[.76,.91,.39],[.035,.18,.06]);
 const glow=new THREE.PointLight(0xff7626,10,3.7,2);glow.position.set(0,.92,.78);g.add(glow);
 return g;
}
return {fireplace:['Закрытый камин','Камин',makeFireplace],sofa:['Диван','Мягкая мебель',makeSofa],armchair:['Кресло','Мягкая мебель',makeArmchair],bed:['Кровать','Спальня',makeBed],desk:['Рабочий стол','Кабинет',makeDesk],dining:['Обеденный стол','Столовая',makeDining],kitchenIsland:['Кухонный остров','Кухня',makeKitchenIsland],chair:['Стул','Столовая',makeChair],wardrobe:['Шкаф','Хранение',makeWardrobe],shelf:['Стеллаж','Хранение',makeShelf],lamp:['Торшер','Свет',makeLamp],plant:['Растение','Декор',makePlant],rug:['Ковёр','Декор',makeRug],tv:['Телевизор','Техника',makeTV],kitchenCabinet:['Кухонный модуль','Кухня',makeKitchenCabinet],door:['Межкомнатная дверь','Архитектура',makeDoor],bathtub:['Ванна','Санузел',makeBathtub],shower:['Душевая кабина','Санузел',makeShower],sink:['Раковина','Санузел',makeSink],toilet:['Унитаз','Санузел',makeToilet],sauna:['Сауна','SPA',makeSauna],pool:['Бассейн 3 × 5 м','SPA',makePool]};
}
