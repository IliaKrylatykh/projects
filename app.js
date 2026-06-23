(function () {
  var list = document.getElementById("projects");
  if (!list || !window.PORTFOLIO_PROJECTS) return;

  window.PORTFOLIO_PROJECTS.forEach(function (p) {
    var li = document.createElement("li");

    var card = document.createElement("article");
    card.className = "project-card";
    card.setAttribute("data-project", p.id || "");

    var top = document.createElement("div");
    top.className = "project-card__top";

    var h2 = document.createElement("h2");
    h2.className = "project-card__name";
    h2.textContent = p.title;

    var badge = document.createElement("span");
    badge.className = "project-card__badge";
    badge.textContent = p.tag || "repo";

    top.appendChild(h2);
    top.appendChild(badge);
    card.appendChild(top);

    if (p.image) {
      var figure = document.createElement("figure");
      figure.className = "project-card__shot";
      var img = document.createElement("img");
      img.src = p.image;
      img.alt = p.title ? "Screenshot: " + p.title : "Project screenshot";
      img.loading = "lazy";
      figure.appendChild(img);
      card.appendChild(figure);
    }

    var desc = document.createElement("p");
    desc.className = "project-card__desc";
    desc.textContent = p.description || "";

    var actions = document.createElement("div");
    actions.className = "project-card__actions";

    if (p.repoUrl) {
      var repoBtn = document.createElement("a");
      repoBtn.className = "btn btn--primary";
      repoBtn.href = p.repoUrl;
      repoBtn.target = "_blank";
      repoBtn.rel = "noopener noreferrer";
      repoBtn.textContent = "GitHub";
      actions.appendChild(repoBtn);
    }

    if (p.demoUrl) {
      var demoBtn = document.createElement("a");
      demoBtn.className = p.repoUrl ? "btn" : "btn btn--primary";
      demoBtn.href = p.demoUrl;
      demoBtn.target = "_blank";
      demoBtn.rel = "noopener noreferrer";
      demoBtn.textContent = "Demo";
      actions.appendChild(demoBtn);
    }

    card.appendChild(desc);
    card.appendChild(actions);

    li.appendChild(card);
    list.appendChild(li);
  });
})();
