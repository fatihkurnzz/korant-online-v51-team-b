// 768 koordinatlarında özgün ayakkabının sınırı. Alfa hasarları dışındaki pikselleri koru.
async function restore(part3, original, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  async function load(url) {
    const im = new Image();
    im.src=url;
    await im.decode();
    return im;
  }
  ctx.drawImage(await load(part3),0,0,768,768);
  const source=await load(original);
  ctx.clearRect(0,684,768,84);
  const soles=new Path2D('M260 683H385L384 695L366 701L352 700L345 706L333 711L320 715L307 715L299 713L298 708L305 701L329 683Z M484 683H524L528 697L535 714L535 724L530 729L519 734L507 735L496 732L488 725L487 710Z');
  ctx.save();
  ctx.clip(soles);
  ctx.drawImage(source,0,0);
  ctx.restore();
  const frame=ctx.getImageData(0,0,768,768), rgba=frame.data;
  // Arka planı ve kol boşluğunu doldurmadan yalnız göğüs ve omuzdaki delikleri kapat.
  for(const [x0,y0,x1,y1] of [[485,150,500,163],[425,161,436,169],[511,173,518,179],[432,190,451,213],[484,243,498,264]]) {
    for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) {
      const i=(y*768+x)*4;
      if(rgba[i+3]>=250)continue;
      let sums=[0,0,0],total=0;
      for(let v=y0-1;v<=y1;v++) for(let u=x0-1;u<=x1;u++){
        const j=4*(v*768+u);
        if(rgba[j+3]<250 || (v>=y0&&v<y1&&u>=x0&&u<x1))continue;
        const w=1/((x-u)**2+(y-v)**2);
        total+=w;
        for(let c=0;c<3;c++)sums[c]+=w*rgba[j+c];
      }
      for(let c=0;c<3;c++)rgba[i+c]=sums[c]/total;
      rgba[i+3]=255;
    }
  }
  ctx.putImageData(frame,0,0);
  const result=document.createElement('canvas');
  result.width=result.height=size;
  result.getContext('2d').drawImage(canvas,0,0,size,size);
  return result.toDataURL('image/webp',.98);
}
