package server

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
)

const bootstrapTokenFilename = ".artex-setup-token"

// The setup secret is deliberately outside the browsable workspace, and is
// never returned by an HTTP endpoint or printed in logs.
func loadOrCreateBootstrapToken(keyDir string) (string, error) {
	path := filepath.Join(keyDir, bootstrapTokenFilename)
	if data, err := os.ReadFile(path); err == nil {
		token := strings.TrimSpace(string(data))
		decoded, err := hex.DecodeString(token)
		if err != nil || len(decoded) != 32 {
			return "", fmt.Errorf("invalid setup token file %s", path)
		}
		return token, nil
	} else if !os.IsNotExist(err) {
		return "", err
	}
	var random [32]byte
	if _, err := rand.Read(random[:]); err != nil {
		return "", err
	}
	token := hex.EncodeToString(random[:])
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return "", err
	}
	_, writeErr := f.WriteString(token + "\n")
	closeErr := f.Close()
	if writeErr != nil {
		return "", writeErr
	}
	return token, closeErr
}

func validBootstrapToken(expected, supplied string) bool {
	return len(expected) == 64 && len(supplied) == 64 &&
		subtle.ConstantTimeCompare([]byte(expected), []byte(supplied)) == 1
}

// This community fork must never replace itself with another repository's
// binaries. Both update and rollback routes fail closed, without network I/O.
func (s *Server) forkUpdateCheck(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"current": BuildVersion, "has_update": false, "comparable": false,
		"mode": "source", "reason": "Updates are disabled in this fork. Review and rebuild source changes manually.",
	})
}

func (s *Server) forkUpdateDisabled(w http.ResponseWriter, _ *http.Request) {
	writeErr(w, http.StatusForbidden, "Binary updates and rollback are disabled in this fork.")
}
