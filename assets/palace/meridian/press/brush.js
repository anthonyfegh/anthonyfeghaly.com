// Vector cuts in a 400-unit square. Descriptions are all internal artwork,
// so these small primitives can also run in node, without building a DOM.
export const path = (d, fill, attrs = '') => `<path d="${d}" fill="${fill}" ${attrs}/>`;
export const line = (d, stroke, width = 1, attrs = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
export const rect = (x,y,w,h,fill,attrs = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`;
export const disc = (x,y,r,fill,attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
export const oval = (x,y,rx,ry,fill,attrs = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attrs}/>`;
export const ring = (x,y,r,stroke,width = 1,attrs = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
export const group = (body,attrs = '') => `<g ${attrs}>${body}</g>`;
export const actor = (key,body) => group(body,`data-act="${key}"`);
export const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
export const star = (x,y,r,fill,ratio=.32,points=4) => path(repeat(points*2,i=>{
  const a=i*Math.PI/points, b=i%2 ? ratio*r : r;
  return (i?'L':'M') + +(x+Math.sin(a)*b).toFixed(2)+' '+ +(y-Math.cos(a)*b).toFixed(2);
})+'Z',fill);
