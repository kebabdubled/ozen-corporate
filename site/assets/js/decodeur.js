/* Décodage des images du film hors du fil principal : le défilement n'attend jamais une image. */
self.onmessage = async (e) => {
  const { id, b64 } = e.data;
  try {
    const s = atob(b64), t = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) t[i] = s.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([t], { type: 'image/webp' }));
    self.postMessage({ id, bmp }, [bmp]);
  } catch (err) { self.postMessage({ id, erreur: true }); }
};
