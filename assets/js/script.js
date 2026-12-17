/* mc-jar: renders the resource index from assets/db.json,
   builds the draggable skin carousel with CSS paper-doll previews. */

(function () {
    "use strict";

    var DB_URL = "assets/db.json";
    var SCALE = 4; // texture px -> screen px
    var TEX = 64 * SCALE; // background-size for the 64x64 skin

    // Java/bedrock classic 64x64 layout: [x, y, w, h] per face.
    // d = depth (side width) used for the 3D boxes.
    var PARTS = {
        head: { front: [8, 8, 8, 8], top: [8, 0, 8, 8], side: [16, 8, 8, 8], d: 8 },
        torso: { front: [20, 20, 8, 12], top: [20, 16, 8, 4], side: [28, 20, 4, 12], d: 4 },
        armR: { front: [44, 20, 4, 12], top: [44, 16, 4, 4], side: [48, 20, 4, 12], d: 4 },
        armL: { front: [36, 52, 4, 12], top: [36, 48, 4, 4], side: [40, 52, 4, 12], d: 4 },
        legR: { front: [4, 20, 4, 12], top: [4, 16, 4, 4], side: [8, 20, 4, 12], d: 4 },
        legL: { front: [20, 52, 4, 12], top: [20, 48, 4, 4], side: [24, 52, 4, 12], d: 4 },
    };

    // part placement inside the doll box (screen px, SCALE=4)
    var LAYOUT = {
        head: { x: 24, y: 0 },
        torso: { x: 24, y: 32 },
        armR: { x: 8, y: 32 },
        armL: { x: 56, y: 32 },
        legR: { x: 24, y: 80 },
        legL: { x: 40, y: 80 },
    };
    var DOLL_W = 80;
    var DOLL_H = 128;

    function faceStyle(rect, url) {
        return (
            "background-image:url(" +
            JSON.stringify(url) +
            ");" +
            "background-size:" +
            TEX +
            "px " +
            TEX +
            "px;" +
            "background-position:-" +
            rect[0] * SCALE +
            "px -" +
            rect[1] * SCALE +
            "px;"
        );
    }

    // one 3D box (front, top, right side) for a body part
    function buildPart(key, url) {
        var p = PARTS[key];
        var w = p.front[2] * SCALE;
        var h = p.front[3] * SCALE;
        var d = p.d * SCALE;

        var part = document.createElement("div");
        part.className = "doll__part";
        part.style.width = w + "px";
        part.style.height = h + "px";
        part.style.left = LAYOUT[key].x + "px";
        part.style.top = LAYOUT[key].y + "px";

        function face(wPx, hPx, transform, rect) {
            var el = document.createElement("div");
            el.className = "doll__face";
            el.style.width = wPx + "px";
            el.style.height = hPx + "px";
            el.style.marginLeft = -wPx / 2 + "px";
            el.style.marginTop = -hPx / 2 + "px";
            el.style.transform = transform;
            el.setAttribute("style", el.getAttribute("style") + ";" + faceStyle(rect, url));
            return el;
        }

        part.appendChild(face(w, h, "translateZ(" + d / 2 + "px)", p.front));
        part.appendChild(
            face(w, d, "rotateX(90deg) translateZ(" + h / 2 + "px)", p.top)
        );
        part.appendChild(
            face(d, h, "rotateY(90deg) translateZ(" + w / 2 + "px)", p.side)
        );
        return part;
    }

    function buildDoll(url) {
        var doll = document.createElement("div");
        doll.className = "doll";
        doll.style.width = DOLL_W + "px";
        doll.style.height = DOLL_H + "px";
        Object.keys(PARTS).forEach(function (key) {
            doll.appendChild(buildPart(key, url));
        });
        return doll;
    }

    function encodePath(p) {
        return p.split("/").map(encodeURIComponent).join("/");
    }

    function tagList(tags) {
        var ul = document.createElement("ul");
        ul.className = "tech-list";
        tags.forEach(function (t) {
            var li = document.createElement("li");
            li.textContent = t;
            ul.appendChild(li);
        });
        return ul;
    }

    // ---------- skins carousel ----------

    function skinCard(entry) {
        var card = document.createElement("article");
        card.className = "terminal project-card carousel__card";

        var stage = document.createElement("div");
        stage.className = "skin-stage";
        stage.appendChild(buildDoll(encodePath(entry.file)));
        card.appendChild(stage);

        var name = document.createElement("h4");
        name.className = "skin-name";
        name.textContent = entry.name;
        card.appendChild(name);

        var meta = document.createElement("div");
        meta.className = "skin-meta";
        if (entry.tags.length) card.appendChild(tagList(entry.tags));

        var link = document.createElement("a");
        link.className = "button";
        link.href = encodePath(entry.file);
        link.download = "";
        link.textContent = "download";
        card.appendChild(link);
        return card;
    }

    function renderCarousel(entries) {
        var track = document.getElementById("skin-track");
        entries.forEach(function (e) {
            track.appendChild(skinCard(e));
        });
        enableDragScroll(track);
    }

    // pointer drag to scroll; suppresses the click after a real drag
    function enableDragScroll(el) {
        var dragging = false;
        var startX = 0;
        var startScroll = 0;
        var moved = false;

        el.addEventListener("pointerdown", function (e) {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            dragging = true;
            moved = false;
            startX = e.clientX;
            startScroll = el.scrollLeft;
            el.setPointerCapture(e.pointerId);
        });

        el.addEventListener("pointermove", function (e) {
            if (!dragging) return;
            var dx = e.clientX - startX;
            if (!moved && Math.abs(dx) > 5) {
                moved = true;
                el.classList.add("dragging");
            }
            if (moved) {
                el.scrollLeft = startScroll - dx;
                e.preventDefault();
            }
        });

        function stop() {
            dragging = false;
            el.classList.remove("dragging");
        }
        el.addEventListener("pointerup", stop);
        el.addEventListener("pointercancel", stop);

        el.addEventListener(
            "click",
            function (e) {
                if (moved) {
                    e.preventDefault();
                    e.stopPropagation();
                    moved = false;
                }
            },
            true
        );
    }

    // ---------- generic file cards ----------

    function fileCard(entry, gridId) {
        var card = document.createElement("article");
        card.className = "terminal project-card";

        var top = document.createElement("div");
        top.className = "project-top";
        var tag = document.createElement("span");
        tag.className = "project-tag";
        tag.textContent = entry.category;
        top.appendChild(tag);

        var link = document.createElement("a");
        link.className = "project-link";
        link.href = encodePath(entry.file);
        link.download = "";
        link.textContent = "download";
        top.appendChild(link);
        card.appendChild(top);

        var h = document.createElement("h4");
        h.textContent = entry.name;
        card.appendChild(h);

        var p = document.createElement("p");
        p.textContent = entry.sizeLabel + " / " + entry.ext;
        card.appendChild(p);

        if (entry.tags.length) card.appendChild(tagList(entry.tags));

        document.getElementById(gridId).appendChild(card);
    }

    function emptyState(gridId, msg) {
        var p = document.createElement("p");
        p.className = "empty-state";
        p.textContent = msg;
        document.getElementById(gridId).appendChild(p);
    }

    // ---------- boot ----------

    fetch(DB_URL)
        .then(function (r) {
            if (!r.ok) throw new Error("db.json: HTTP " + r.status);
            return r.json();
        })
        .then(function (db) {
            var byCat = {};
            db.entries.forEach(function (e) {
                (byCat[e.category] = byCat[e.category] || []).push(e);
            });

            var skins = byCat.skins || [];
            if (skins.length) renderCarousel(skins);
            else emptyState("skin-track", "No skins in the jar yet.");

            fileCards(byCat.resourcepacks, "resourcepacks-grid", "No resource packs yet.");
            fileCards(byCat.shaders, "shaders-grid", "No shaders yet.");
            fileCards(byCat.modpacks, "modpacks-grid", "No modpacks yet. Jar is empty.");
        })
        .catch(function (err) {
            console.error("mc-jar index failed:", err);
        });

    function fileCards(list, gridId, emptyMsg) {
        if (list && list.length) {
            list.forEach(function (e) {
                fileCard(e, gridId);
            });
        } else {
            emptyState(gridId, emptyMsg);
        }
    }
})();