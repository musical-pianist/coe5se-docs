// Where Commands Work: puts a button for each place over the list of commands, and a press shows only the commands
// declared in that place. The places come from the page's Places table, in its order, and each command's from its
// "Declared in" cell, so the page's text is the only source. A link to a place (#magic-item, as each entry's
// "Declared in" line links it) opens the page at the list, with that place pressed. Without this script the page is the whole list.
(function () {
  const bar = document.querySelector(".where-filter");
  if (!bar) return;
  const tables = [...document.querySelectorAll(".md-content table")];
  const list = tables.find((table) => bar.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING);
  const places = [...document.querySelectorAll(".md-content table td:first-child span[id]")]
    .map((span) => ({ id: span.id, name: span.parentElement.textContent.trim() }));
  if (!list || !places.length) return;
  const rows = [...list.tBodies[0].rows];
  const declaredIn = (row) => row.cells[2].textContent.replace(/ only$/, "").split(", ").map((name) => name.replace(/ \(.*\)$/, ""));

  function show(place) {
    for (const button of bar.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset.place === place));
    for (const row of rows) row.hidden = place !== "" && !declaredIn(row).includes(place);
  }

  const label = document.createElement("span");
  label.className = "where-filter__label";
  label.textContent = bar.dataset.label;
  bar.append(label);
  for (const { id, name } of [{ id: "commands", name: "All" }, ...places]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.dataset.place = id === "commands" ? "" : name;
    button.addEventListener("click", () => {
      show(button.dataset.place);
      history.replaceState(null, "", `#${id}`);   // the page's address names the place, to send to someone
    });
    bar.append(button);
  }
  // A link to a place lands on the list with that place pressed, not on the place's row of the table above it.
  function open() {
    const place = places.find((p) => `#${p.id}` === location.hash);
    show(place ? place.name : "");
    if (place) requestAnimationFrame(() => document.getElementById("commands").scrollIntoView());
  }
  open();
  window.addEventListener("hashchange", open);
})();
