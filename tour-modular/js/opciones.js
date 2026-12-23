// Todo lo que cambia de un proyecto a otro: textos, contacto y lo que se puede probar. El plano 2D va en d/plano1.svg y d/plano2.svg.
export const CONTACTO='56966275675'; // WhatsApp que recibe los planos y las revisiones
export const TEXTOS={
 proyecto:'Casa de dos pisos',
 envia:'Hola BiPlot, tengo un plano 2D y quiero verlo así en 3D.',
};
// cada opción: [nombre, muestra (color css), cambio de material]
// cambio: mul = color sobre la textura, sat = saturación, de = usa la textura de otro material, liso = sin textura
export const GRUPOS=[
 {id:'fachada',t:'Fachada',m:['palmeta'],o:[['Piedra miel','#c9a06f',null],['Piedra grafito','#5d5f63',{mul:[.40,.41,.44],sat:0}],['Madera teca','#b06f43',{de:'teca'}],['Estuco blanco','#e9e6df',{de:'estuco',mul:[.86,.84,.8],nf:.4}]]},
 {id:'exterior',t:'Muros exteriores',m:['ocre'],o:[['Arena','#c4a981',null],['Blanco','#e9e6df',{mul:[.84,.82,.78]}],['Grafito','#4a4b4e',{mul:[.15,.15,.16]}]]},
 {id:'piso',t:'Piso',m:['piso_madera'],o:[['Roble natural','#bb9270',null],['Nogal','#6d4630',{mul:[.42,.27,.18]}],['Roble gris','#a9a59e',{mul:[.86,.85,.83],sat:.15}]]},
 {id:'muebles',t:'Muebles y puertas',m:['nogal','nogal_oscuro'],o:[['Nogal','#5a3a28',null],['Roble claro','#c79f74',{mul:[1.75,1.28,.86]}],['Negro','#26262a',{mul:[.13,.13,.14],sat:.2}],['Blanco','#ece9e3',{liso:[.74,.72,.68]}]]},
 {id:'muros',t:'Muros interiores',m:['muro'],o:[['Blanco cálido','#e4ddd2',null],['Salvia','#a9b39a',{mul:[.50,.56,.43]}],['Arcilla','#c79b7e',{mul:[.66,.44,.32]}]]},
 {id:'textil',t:'Sofás y sillas',m:['boucle'],o:[['Crudo','#e8dfd2',null],['Oliva','#6f7351',{mul:[.24,.26,.15]}],['Grafito','#55565c',{mul:[.13,.135,.15]}]]},
];
export const EXTRAS=[['solar','Paneles solares en el techo']];
export const HORAS=[['Día'],['Atardecer'],['Noche']];
