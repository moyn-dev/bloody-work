export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url);
    return Response.redirect("https://bloody.work" + pathname + search, 301);
  },
};
