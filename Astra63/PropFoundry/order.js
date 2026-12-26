const featured=['F001','I001','F513','I073','F005','I041','F081','F514','I009','F515','I057','F010','I033','F097','I121','F516','I105','F518','F105','I023'];
export function featuredOrder(list){
 const index=new Map(list.map(p=>[p.code,p]));
 const first=featured.map(k=>index.get(k)).filter(Boolean);
 return first.concat(list.filter(p=>!featured.includes(p.code)));
}
