package server

import (
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestBootstrapSecretPersistsAndRejectsInvalidInput(t *testing.T) {
	dir := t.TempDir()
	token, err := loadOrCreateBootstrapToken(dir)
	if err != nil {
		t.Fatal(err)
	}
	again, err := loadOrCreateBootstrapToken(dir)
	if err != nil || token != again {
		t.Fatal("setup secret must survive restarts")
	}
	for _, candidate := range []string{"", strings.Repeat("0", 64), token[:63], token + "x"} {
		if validBootstrapToken(token, candidate) {
			t.Fatal("invalid setup secret accepted")
		}
	}
	if !validBootstrapToken(token, token) {
		t.Fatal("valid setup secret rejected")
	}
	if validBootstrapToken("", "") {
		t.Fatal("unconfigured setup must fail closed")
	}
	if err := os.WriteFile(filepath.Join(dir, bootstrapTokenFilename), []byte("corrupt"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := loadOrCreateBootstrapToken(dir); err == nil {
		t.Fatal("corrupt secret was silently replaced")
	}
}

func TestForkUpdateRoutesNeverUseManagerOrNetwork(t *testing.T) {
	s := &Server{}
	w := httptest.NewRecorder()
	s.forkUpdateCheck(w, httptest.NewRequest("GET", "/api/update/check", nil))
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"has_update":false`) {
		t.Fatal(w.Body.String())
	}
	for _, path := range []string{"/api/update/apply", "/api/update/rollback"} {
		w = httptest.NewRecorder()
		s.forkUpdateDisabled(w, httptest.NewRequest("POST", path, nil))
		if w.Code != 403 {
			t.Fatalf("%s: expected denial", path)
		}
	}
}
