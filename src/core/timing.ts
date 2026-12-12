// Chronométrage : tout est dans la même base de temps que performance.now().
// - apparition d'un stimulus : horodatage de l'image où il est dessiné (requestAnimationFrame)
// - réponse : event.timeStamp (horodatage matériel de l'événement, plus juste que l'heure de traitement)
// Limite : un écran 60 Hz n'affiche une image que toutes les ~16,7 ms, et l'appareil ajoute son propre
// retard (tactile, souris sans fil). D'où : ne comparer les temps que sur un même appareil.

// horodatage de la prochaine image (un changement de DOM fait juste avant y est dessiné)
export function nextFrame(): Promise<number> {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

export function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(signal.reason);
    }, { once: true });
  });
}
