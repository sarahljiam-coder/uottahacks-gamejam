export function mountHands(stationEl) {
  stationEl.classList.add("station");

  const table = document.createElement("div");
  table.className = "station-table";

  const mitten = document.createElement("div");
  mitten.className = "mitten hidden"; // hidden until the mouse moves
  mitten.setAttribute("aria-hidden", "true");

  const mittenBody = document.createElement("span");
  mittenBody.className = "mitten-body";

  const mittenSnowflake = document.createElement("span");
  mittenSnowflake.className = "mitten-snowflake";

  const mittenCuff = document.createElement("span");
  mittenCuff.className = "mitten-cuff";

  mitten.append(mittenBody, mittenSnowflake, mittenCuff);

  stationEl.append(table, mitten);

  let grabbing = false;

  function onMove(e) {
    const rect = stationEl.getBoundingClientRect();
    mitten.style.left = e.clientX - rect.left + "px";
    mitten.style.top = e.clientY - rect.top + "px";
    mitten.classList.remove("hidden");
  }
  function onDown() {
    grabbing = true;
    mitten.classList.add("grabbing");
  }
  function onUp() {
    grabbing = false;
    mitten.classList.remove("grabbing");
  }

  stationEl.addEventListener("mousemove", onMove);
  stationEl.addEventListener("mousedown", onDown);
  window.addEventListener("mouseup", onUp); // catches releases outside the station

  return {
    isGrabbing: () => grabbing,
    // call when leaving the station so listeners don't pile up
    destroy() {
      stationEl.removeEventListener("mousemove", onMove);
      stationEl.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      table.remove();
      mitten.remove();
    },
  };
}