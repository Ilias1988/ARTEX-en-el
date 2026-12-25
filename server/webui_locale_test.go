package server

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"testing/fstest"
)

func TestUILocalePreservesRoutesAndSeparatesAssets(t *testing.T) {
	files := fstest.MapFS{
		"en/login/index.html":         &fstest.MapFile{Data: []byte("Log in")},
		"el/login/index.html":         &fstest.MapFile{Data: []byte("Σύνδεση")},
		"en/_next/static/english.js":  &fstest.MapFile{Data: []byte("English JS")},
		"el/function/tasks/index.txt": &fstest.MapFile{Data: []byte("Greek RSC")},
	}
	handler := localizedWebUIHandler(files)
	cases := []struct {
		url, locale, body string
		status            int
	}{
		{"/login/", "", "Log in", 200},
		{"/login/?next=task", "el", "Σύνδεση", 200},
		{"/login/", "../../", "Log in", 200},
		{"/en/_next/static/english.js", "el", "English JS", 200},
		{"/el/_next/static/missing.js", "el", "", 404},
		{"/function/tasks/index.txt", "el", "Greek RSC", 200},
	}
	for _, tc := range cases {
		r := httptest.NewRequest("GET", tc.url, nil)
		if tc.locale != "" {
			r.AddCookie(&http.Cookie{Name: "artex_locale", Value: tc.locale})
		}
		w := httptest.NewRecorder()
		handler.ServeHTTP(w, r)
		if w.Code != tc.status || (tc.body != "" && w.Body.String() != tc.body) {
			t.Fatalf("%s %s: %d %q", tc.url, tc.locale, w.Code, w.Body.String())
		}
	}
}
