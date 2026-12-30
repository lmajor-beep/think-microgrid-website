// Defaults for every page, so a page made in the editor works without extra settings.
export default {
  layout: "page.njk",
  permalink: (data) => `/${data.page.fileSlug}/`,
};
