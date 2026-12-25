package server

import (
	"io/fs"
	"net/http"
	"path"
	"strings"
)

// HTML and RSC routes retain their original URLs. Only build assets carry a
// locale prefix, so changing language does not lose task IDs or query strings.
func localizedWebUIHandler(root fs.FS) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if strings.HasPrefix(p, "en/_next/") || strings.HasPrefix(p, "el/_next/") {
			if !serveFileIfExists(w, r, root, p) {
				http.NotFound(w, r)
			}
			return
		}
		locale := "en"
		if c, err := r.Cookie("artex_locale"); err == nil && c.Value == "el" {
			locale = "el"
		}
		w.Header().Add("Vary", "Cookie")
		w.Header().Set("Cache-Control", "private, no-store")
		localized, err := fs.Sub(root, locale)
		if err != nil {
			http.NotFound(w, r)
			return
		}
		if p == "" {
			p = "index.html"
		}
		for _, candidate := range []string{p, p + "/index.html", p + ".html"} {
			if serveFileIfExists(w, r, localized, candidate) {
				return
			}
		}
		// Unknown routes must not return HTML in place of a missing JS/RSC resource.
		http.NotFound(w, r)
	})
}

func serveFileIfExists(w http.ResponseWriter, r *http.Request, fsys fs.FS, name string) bool {
	f, err := fsys.Open(name)
	if err != nil {
		return false
	}
	st, err := f.Stat()
	_ = f.Close()
	if err != nil || st.IsDir() {
		return false
	}
	http.ServeFileFS(w, r, fsys, name)
	return true
}
