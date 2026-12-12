// Limit stored originals to the scenes needed for this round. Images used
// solely in a pixel comparison are kept in memory until the assertion.
const keep=process.env.RALLY_KEEP?.split(',')
export function capture(page,dir,name,compare=false){
  const wanted=!keep||keep.includes(name)
  if(wanted||compare)return page.screenshot({path:wanted?dir+'/'+name+'.png':undefined,timeout:10000})
}
