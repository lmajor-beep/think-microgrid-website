import markdownIt from "markdown-it";

const md = markdownIt({ html: true, linkify: true, typographer: false });
const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Give every section heading an id so pages can link to it.
md.core.ruler.push("heading_ids", (state) => {
  state.tokens.forEach((t, i) => {
    if (t.type === "heading_open") t.attrSet("id", slug(state.tokens[i + 1].content));
  });
});

export default function (cfg) {
  cfg.setLibrary("md", md);
  cfg.addPassthroughCopy({ static: "/" });
  cfg.addPassthroughCopy({ "src/images": "images", "src/css": "css", "src/js": "js" });

  const time = (item) => (item.data.date ? new Date(item.data.date).getTime() : 0);
  const byOrder = (a, b) => (a.data.order ?? 999) - (b.data.order ?? 999);
  const byName = (a, b) => a.data.name.localeCompare(b.data.name);
  cfg.addCollection("press", (c) => c.getFilteredByGlob("src/content/press/*.md").sort((a, b) => time(b) - time(a)));
  cfg.addCollection("publications", (c) =>
    c.getFilteredByGlob("src/content/publications/*.md").sort((a, b) => (b.data.year || 0) - (a.data.year || 0) || byOrder(a, b)));
  cfg.addCollection("members", (c) => c.getFilteredByGlob("src/content/members/*.md").sort(byName));
  cfg.addCollection("team", (c) => c.getFilteredByGlob("src/content/team/*.md").sort(byOrder));

  // Keep hyphenated words such as "on-site" on one line in large headings.
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  cfg.addFilter("nobreak", (s) => esc(s).replace(/\w+-\w+/g, '<span class="nb">$&</span>'));
  cfg.addFilter("md", (s) => md.render(String(s || "")));
  cfg.addFilter("monthYear", (d) =>
    d ? new Date(d).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }) : "");
  cfg.addShortcode("year", () => String(new Date().getFullYear()));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: false, // editors can type anything without breaking the build
    htmlTemplateEngine: "njk",
  };
}
