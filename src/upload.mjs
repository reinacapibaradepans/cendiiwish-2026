export function loadImage(file,max=800000){
  return new Promise((resolve,reject)=>{
    if(!file)return resolve('');
    if(file.size>max||!['image/png','image/jpeg','image/webp'].includes(file.type))return reject(new Error('Selecciona una imagen JPG, PNG o WebP de hasta '+Math.round(max/1000)+' KB.'));
    const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('No se pudo leer la imagen.'));reader.readAsDataURL(file);
  });
}
