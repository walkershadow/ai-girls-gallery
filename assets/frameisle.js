(function () {
  "use strict";
  var params = new URLSearchParams(location.search);
  var origin = "https://frameisle.xprismai.com";
  var local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
  if (local.test(location.origin) && local.test(params.get("host"))) origin = params.get("host");
  var embedded = params.get("embed") === "frameisle" && parent !== window;
  var selected = [], pending, popup, timer;
  var entry = origin + "/import/gallery?promo=ai-girls-gallery";
  function send(recipe) {
    if (recipe.prompt.length > 16000) return alert("提示词最多 16000 个字符 / Maximum 16000 characters");
    var packet = { type: "frameisle.gallery", version: 1, recipe: recipe };
    if (embedded) return parent.postMessage(packet, origin);
    popup = window.open(entry, "_blank");
    if (!popup) return alert("请允许弹出新窗口 / Allow pop-ups for FrameIsle");
    pending = packet;
    clearTimeout(timer);
    timer = setTimeout(function () {
      pending = null;
      alert("连接超时，请重新导入 / Connection timed out. Please retry.");
    }, 60000);
  }
  window.addEventListener("message", function (event) {
    if (pending && event.source === popup && event.origin === origin && event.data === "frameisle.ready") {
      popup.postMessage(pending, origin);
      pending = null;
      clearTimeout(timer);
    }
  });
  var bar = document.createElement("div"), submit = document.createElement("button");
  bar.className = "bar acts";
  bar.hidden = true;
  submit.className = "btn pri";
  submit.onclick = function () { send({ references: selected, prompt: "", mode: "multi" }); };
  bar.appendChild(submit);
  var clear = document.createElement("button");
  clear.className = "chip";
  clear.textContent = "×";
  clear.setAttribute("aria-label", "Clear selection");
  clear.onclick = function () { selected = []; bar.hidden = true; };
  bar.appendChild(clear);
  document.querySelector("header").appendChild(bar);
  function picker(site, id, lang, close) {
    var b = document.createElement("button");
    var index = selected.findIndex(function (r) { return r.site === site && r.id === id; });
    b.className = "btn pri";
    b.textContent = (index < 0 ? "+ " : "− ") + "FrameIsle";
    b.disabled = index < 0 && selected.length >= 8;
    b.onclick = function () {
      if (index < 0) selected.push({ site: site, id: id });
      else selected.splice(index, 1);
      bar.hidden = !selected.length;
      submit.textContent = ({ zh: "导入 FrameIsle", en: "Send to FrameIsle", ja: "FrameIsle に送る" })[lang] + " (" + selected.length + "/8)";
      close();
    };
    return b;
  }
  if (embedded) {
    document.querySelector(".brand").hidden = true;
    var style = document.createElement("style");
    style.textContent = params.get("theme") === "dark"
      ? ":root{--bg:#0f1114;--panel:#191c21;--line:#2d3138;--tx:#e9ecf1;--tx2:#a3abb8;--ac:#8fb4ff;--acbg:#1f2a40}"
      : ":root{--bg:#f6f6f4;--panel:#fff;--line:#ddddd8;--tx:#1d1f23;--tx2:#5c616b;--ac:#2f5fd0;--acbg:#e6ecfb}";
    document.head.appendChild(style);
  }
  function ready() {
    if (embedded) parent.postMessage("frameisle.gallery.ready", origin);
  }
  window.FrameIsle = { send: send, picker: picker, entry: entry, embedded: embedded, params: params, ready: ready };
})();
