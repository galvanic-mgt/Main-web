(() => {
  const dialog = document.querySelector("dialog.lightbox");
  if (!dialog?.showModal) return;
  const photos = [...document.querySelectorAll(".archive-photo")];
  const image = dialog.querySelector("img");
  const caption = dialog.querySelector("p");
  let current = 0;

  function show(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].href;
    image.alt = photos[current].querySelector("img").alt;
    caption.textContent = (current + 1) + " / " + photos.length + "   ·   " + image.alt;
  }

  photos.forEach((link, index) => link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector("video")?.pause();
    show(index);
    dialog.showModal();
  }));
  dialog.addEventListener("click", event => {
    if (event.target === dialog || event.target.id === "close") dialog.close();
    if (event.target.id === "prev") show(current - 1);
    if (event.target.id === "next") show(current + 1);
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  dialog.addEventListener("close", () => image.removeAttribute("src"));
})();
