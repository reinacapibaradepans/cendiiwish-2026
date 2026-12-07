const variants=['santa','arbol','reno','capa','corona','renoluz'];
// Animated sprites prepared from the supplied CENDII illustrations.
export const officialAssets = {
  logo:'',
  mascots:Object.fromEntries(variants.map(key=>[key,'/assets/official/cendii-'+key+'.webp'])),
};
