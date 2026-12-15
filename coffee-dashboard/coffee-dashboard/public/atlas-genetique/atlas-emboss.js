// Relief optique local, calculé sur la photographie originale. Aucun filtre de couleur.
export function createEmboss(photo) {
  const scale=Math.min(1,1000/Math.max(photo.naturalWidth,photo.naturalHeight),Math.sqrt(500000/(photo.naturalWidth*photo.naturalHeight)));
  const w=Math.max(1,Math.round(photo.naturalWidth*scale)),h=Math.max(1,Math.round(photo.naturalHeight*scale));
  if(w<3||h<3)return null;
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;canvas.className='tcg-emboss-relief';canvas.setAttribute('aria-hidden','true');canvas.style.objectPosition=photo.style.objectPosition;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
  ctx.drawImage(photo,0,0,w,h);const src=ctx.getImageData(0,0,w,h).data;
  const clamp=(v)=>Math.max(0,Math.min(1,v));const n=w*h;
  const smooth=new Float32Array(n),height=new Float32Array(n),weight=new Float32Array(n);
  for(let i=0;i<n;i++){
    const r=src[4*i]/255,g=src[4*i+1]/255,b=src[4*i+2]/255;
    const l=.2126*r+.7152*g+.0722*b;
    const fruit=clamp((r-Math.max(g,b)*1.10-.025)*7)*clamp(r*4);
    const leaf=clamp((g-r*.92+.012)*4)*clamp((g-b+.02)*4)*clamp(g*3);
    weight[i]=Math.max(fruit,leaf*.42);
    height[i]=fruit*.66+l*(fruit*.32+leaf*.25);
  }
  // Biseau fin : lissage pondéré par le masque local, sans diffusion hors du sujet.
  const rawHeight=height.slice();
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x;let sum=0,total=0;
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const q=i+j*w+k, similarity=Math.max(0,1-Math.abs(weight[q]-weight[i])*3);
      const a=similarity*(j===0&&k===0?4:1);
      sum+=rawHeight[q]*a;total+=a;
    }
    smooth[i]=rawHeight[i]*.94+.06*sum/Math.max(total,1);
  }
  for(let x=0;x<w;x++){smooth[x]=rawHeight[x];smooth[(h-1)*w+x]=rawHeight[(h-1)*w+x];}
  for(let y=0;y<h;y++){smooth[y*w]=rawHeight[y*w];smooth[y*w+w-1]=rawHeight[y*w+w-1];}
  const gx=new Float32Array(n),gy=new Float32Array(n);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,dx=(smooth[i+1]-smooth[i-1])*3.1,dy=(smooth[i+w]-smooth[i-w])*3.1;
    const inv=1/Math.sqrt(1+dx*dx+dy*dy);gx[i]=dx*inv;gy[i]=dy*inv;
  }
  const out=ctx.createImageData(w,h),p=out.data;let lastX=Infinity,lastY=Infinity;
  function draw(x=0,y=0){
    if(Math.abs(x-lastX)+Math.abs(y-lastY)<.025)return;lastX=x;lastY=y;
    const lx=-.65+x*2.6,ly=-.82+y*2.6;
    for(let i=0;i<n;i++){
      const slope=gx[i]*lx+gy[i]*ly;
      const shade=Math.max(-1,Math.min(1,slope*1.1));
      const v=shade>=0?255:12,j=i*4;p[j]=p[j+1]=p[j+2]=v;
      // Aucun halo en dehors du masque; ombres plus légères que les reflets.
      p[j+3]=Math.round(255*Math.abs(shade)*Math.pow(weight[i],1.6)*(shade>=0?.24:.16));
    }
    ctx.putImageData(out,0,0);
  }
  draw();return {canvas,draw};
}
