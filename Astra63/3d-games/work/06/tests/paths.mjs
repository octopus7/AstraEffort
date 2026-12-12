// Every array ends in a live run. Previous runs are recorded on the regular
// game clock, stop on the last tile and are rewinded with the record button.
export const solutions=[
  ['go'],['a','go'],['a','go'],['a','go'],['Ago'],
  ['a','b','go'],['a','b','go'],['a','gho'],['a','d','go'],['a','b','go'],
  ['a','b','Ago'],['a','b','c','go'],['a','b','c','go'],['a','b','gho'],['a','b','gBo'],
  ['a','b','c','gho'],['Aa','b','c','go'],['Aa','b','c','gCo'],['Aa','b','c','hgo'],['Aa','b','c','gho']
]
export const target=(level,ch)=>level.nodes.filter(n=>n.ch===({d:'a',h:'g'}[ch]??ch))[ch==='d'||ch==='h'?1:0]
