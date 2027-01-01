// Dialogs only change the path. MapLibre writes the hash outside React, so
// read it when React Router follows the link, even if it rendered before a pan.
export const mapPath = (pathname: string) => ({
  pathname,
  search: window.location.search,
  get hash() {
    return window.location.hash;
  },
});
