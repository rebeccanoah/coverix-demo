// Boxes use fractions of canvas width and height: x, y, width, height.
export const layouts=[
 {id:'top',label:'Top title',align:'center',title:[.08,.07,.84,.27],images:[[.13,.36,.74,.38],[.10,.77,.38,.18],[.52,.77,.38,.18]]},
 {id:'bottom',label:'Bottom title',align:'center',title:[.08,.72,.84,.24],images:[[.12,.06,.76,.40],[.10,.49,.38,.19],[.52,.49,.38,.19]]},
 {id:'left',label:'Left title',align:'left',title:[.06,.24,.38,.49],images:[[.49,.12,.45,.50],[.49,.65,.21,.20],[.73,.65,.21,.20]]},
 {id:'right',label:'Right title',align:'right',title:[.56,.24,.38,.49],images:[[.06,.12,.45,.50],[.06,.65,.21,.20],[.30,.65,.21,.20]]},
 {id:'center',label:'Centered stack',align:'center',title:[.13,.36,.74,.24],images:[[.22,.05,.56,.27],[.15,.64,.33,.28],[.52,.64,.33,.28]]},
 {id:'hero',label:'Hero with insets',align:'left',title:[.07,.07,.77,.22],images:[[.07,.33,.57,.60],[.68,.33,.25,.26],[.68,.64,.25,.26]]},
 {id:'grid',label:'Even photo grid',align:'center',title:[.07,.10,.86,.27],images:[[.06,.44,.27,.42],[.365,.44,.27,.42],[.67,.44,.27,.42]]},
 {id:'step',label:'Staggered collage',align:'left',title:[.08,.06,.80,.24],images:[[.07,.35,.47,.40],[.49,.48,.44,.34],[.22,.79,.32,.17]]}
];
export const getLayout=id=>layouts.find(layout=>layout.id===id);
