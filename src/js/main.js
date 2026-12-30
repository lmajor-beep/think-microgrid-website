// Menu
const nav = document.getElementById("nav");
const menuBtn = document.querySelector(".menu-btn");
menuBtn.addEventListener("click", () => {
  menuBtn.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
});
const subs = [...document.querySelectorAll(".has-sub")];
const setSub = (li, open) => {
  li.classList.toggle("open", open);
  li.firstElementChild.setAttribute("aria-expanded", String(open));
};
subs.forEach((li) => li.firstElementChild.addEventListener("click", () => {
  const open = !li.classList.contains("open");
  subs.forEach((other) => setSub(other, other === li && open));
}));
document.addEventListener("click", (e) => {
  if (!e.target.closest(".has-sub")) subs.forEach((li) => setSub(li, false));
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") subs.forEach((li) => setSub(li, false));
});

// Newsletter signup. Mailchimp only answers other sites through a script tag,
// so the form is sent that way. Without JavaScript it opens Mailchimp's own page.
document.querySelectorAll(".news-form").forEach((form) => {
  const btn = form.querySelector("button");
  const msg = form.querySelector(".form-msg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    btn.disabled = true;
    msg.textContent = "Signing up…";
    const cb = "tmNews" + Date.now();
    const script = document.createElement("script");
    const finish = (text, ok) => {
      clearTimeout(timer);
      window[cb] = () => {};
      script.remove();
      btn.disabled = false;
      msg.textContent = text;
      if (ok) form.reset();
    };
    const timer = setTimeout(() => finish("That took too long. Please try again."), 15000);
    window[cb] = (r) => {
      const text = String(r?.msg || "").replace(/<[^>]*>/g, "").replace(/^\d+ - /, "");
      if (r?.result === "success" || /already subscribed/i.test(text)) {
        finish(/confirm/i.test(text) ? "Almost done. Check your inbox to confirm." : "You're on the list. Thank you!", true);
      } else finish(text || "Something went wrong. Please try again.");
    };
    script.onerror = () => finish("We couldn't reach the signup service. Please try again.");
    const q = new URLSearchParams(new FormData(form));
    q.set("c", cb);
    script.src = form.action.replace("/post?", "/post-json?") + "&" + q;
    document.body.append(script);
  });
});
